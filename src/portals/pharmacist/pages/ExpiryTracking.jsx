import React, { useMemo, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CalendarClock, Eye, Trash2, Undo2, Truck, CheckCircle2 } from 'lucide-react';
import { usePharmacyStore } from '../store/pharmacyStore';
import { useToast } from '../components/Toast';
import { ConfirmDialog } from '../components/Overlay';
import { PageHeader, StatusBadge, Table, THead, Th, Tr, Td, EmptyState, IconButton, Button } from '../components/PharmacyUI';
import { getBatchStatus } from '../utils/pharmacyHelpers';
import { daysUntil, formatDate } from '../utils/date';
import { cn } from '../../../utils/cn';

const GROUPS = [
  { key: 'expired', label: 'Expired', tone: 'text-rose-700 bg-rose-50 border-rose-200', test: (d) => d < 0 },
  { key: '7', label: 'Within 7 Days', tone: 'text-rose-700 bg-rose-50/70 border-rose-100', test: (d) => d >= 0 && d <= 7 },
  { key: '30', label: 'Within 30 Days', tone: 'text-amber-700 bg-amber-50 border-amber-200', test: (d) => d > 7 && d <= 30 },
  { key: '90', label: 'Within 90 Days', tone: 'text-sky-700 bg-sky-50 border-sky-200', test: (d) => d > 30 && d <= 90 },
  { key: '90plus', label: '90+ Days', tone: 'text-slate-600 bg-slate-50 border-slate-200', test: (d) => d > 90 },
];

export const ExpiryTracking = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const medicines = usePharmacyStore((s) => s.medicines);
  const adjustStock = usePharmacyStore((s) => s.adjustStock);
  const createReturn = usePharmacyStore((s) => s.createReturn);
  const returns = usePharmacyStore((s) => s.returns);
  const setReturnStatus = usePharmacyStore((s) => s.setReturnStatus);
  const [active, setActive] = useState(location.state?.bucket || 'expired');
  const [disposeRow, setDisposeRow] = useState(null);
  const [returnRow, setReturnRow] = useState(null);

  const rows = useMemo(() => {
    const all = [];
    medicines.forEach((m) => {
      m.batches.filter((b) => b.quantity > 0).forEach((b) => {
        const d = daysUntil(b.expiryDate);
        const group = GROUPS.find((g) => g.test(d));
        all.push({ medicineId: m.id, medicineName: m.name, batchNumber: b.batchNumber, expiryDate: b.expiryDate, quantity: b.quantity, unit: m.unit, supplier: m.supplier, location: m.location, days: d, group: group?.key, batchStatus: getBatchStatus(b) });
      });
    });
    return all.sort((a, b) => a.days - b.days);
  }, [medicines]);

  const counts = Object.fromEntries(GROUPS.map((g) => [g.key, rows.filter((r) => r.group === g.key).length]));
  const activeRows = rows.filter((r) => r.group === active);

  // Sending a batch back takes it out of stock, so it asks for confirmation first.
  const confirmReturn = () => {
    const r = returnRow;
    const result = createReturn({ type: 'Supplier Return', medicineId: r.medicineId, medicineName: r.medicineName, batchNumber: r.batchNumber, source: r.supplier || 'Supplier', quantity: r.quantity, reason: r.days < 0 ? 'Batch expired' : `Batch expiring in ${r.days} days` });
    toast(result.message, result.ok ? 'success' : 'error');
    setReturnRow(null);
  };
  const NEXT_RETURN = { Pending: ['Dispatched', 'Mark sent', Truck], Dispatched: ['Accepted', 'Supplier accepted', CheckCircle2] };

  const confirmDispose = () => {
    if (!disposeRow) return;
    const result = adjustStock({ medicineId: disposeRow.medicineId, batchNumber: disposeRow.batchNumber, type: 'Expired', quantity: disposeRow.quantity, reason: 'Marked for disposal from Expiry Tracking' });
    toast(result.message, result.ok ? 'success' : 'error');
    setDisposeRow(null);
  };

  return (
    <div>
      <PageHeader title="Expiry Tracking" subtitle="Batches grouped by time remaining until expiry." />

      <div className="flex flex-wrap gap-2 mb-5">
        {GROUPS.map((g) => (
          <button
            key={g.key}
            onClick={() => setActive(g.key)}
            className={cn('px-4 py-2 rounded-lg text-xs font-semibold border transition-colors', active === g.key ? 'bg-teal-800 text-white border-teal-800' : cn('hover:brightness-95', g.tone))}
          >
            {g.label} <span className="opacity-70">({counts[g.key] || 0})</span>
          </button>
        ))}
      </div>

      {activeRows.length === 0 ? (
        <EmptyState icon={CalendarClock} title="Nothing in this window" subtitle="No batches fall into this expiry range." />
      ) : (
        <Table>
          <THead>
            <Th>Medicine</Th>
            <Th>Batch</Th>
            <Th>Expiry Date</Th>
            <Th>Days Left</Th>
            <Th>Quantity</Th>
            <Th>Supplier</Th>
            <Th>Status</Th>
            <Th className="text-right">Actions</Th>
          </THead>
          <tbody>
            {activeRows.map((r) => (
              <Tr key={`${r.medicineId}-${r.batchNumber}`}>
                <Td className="font-medium text-slate-800">{r.medicineName}</Td>
                <Td>{r.batchNumber}</Td>
                <Td>{formatDate(r.expiryDate)}</Td>
                <Td className={cn('font-semibold', r.days < 0 ? 'text-rose-600' : r.days <= 7 ? 'text-rose-600' : r.days <= 30 ? 'text-amber-600' : 'text-slate-500')}>{r.days < 0 ? `${Math.abs(r.days)}d overdue` : `${r.days}d`}</Td>
                <Td>{r.quantity} {r.unit}</Td>
                <Td className="max-w-[160px] truncate">{r.supplier}</Td>
                <Td><StatusBadge status={r.batchStatus} /></Td>
                <Td className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <IconButton icon={Eye} label="View batch" onClick={() => navigate('/portal/pharmacist/inventory', { state: { focusId: r.medicineId } })} />
                    <IconButton icon={Undo2} label="Return to supplier" onClick={() => setReturnRow(r)} />
                    <IconButton icon={Trash2} label="Mark for disposal" onClick={() => setDisposeRow(r)} />
                  </div>
                </Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      )}

      <section className="mt-8">
        <h2 className="text-sm font-bold text-slate-800 mb-1">Returns log</h2>
        <p className="text-xs text-slate-500 mb-3">Supplier returns are removed from stock when logged. Track them until the supplier accepts the return.</p>
        {returns.length === 0 ? (
          <EmptyState icon={Undo2} title="No returns yet" subtitle="Use “Return to supplier” on a batch above." />
        ) : (
          <Table>
            <THead>
              <Th>Return</Th>
              <Th>Medicine / Batch</Th>
              <Th>Type</Th>
              <Th>Qty</Th>
              <Th>Supplier / Source</Th>
              <Th>Status</Th>
              <Th className="text-right">Action</Th>
            </THead>
            <tbody>
              {returns.map((r) => {
                const next = r.type === 'Supplier Return' && NEXT_RETURN[r.status];
                return (
                  <Tr key={r.id}>
                    <Td className="whitespace-nowrap"><div className="font-medium text-slate-800">{r.id}</div><div className="text-[11px] text-slate-400">{formatDate(r.date)}</div></Td>
                    <Td><div className="text-slate-800">{r.medicineName}</div><div className="text-[11px] text-slate-400">{r.batchNumber}</div></Td>
                    <Td className="whitespace-nowrap">{r.type}</Td>
                    <Td>{r.quantity}</Td>
                    <Td className="max-w-[180px]"><div className="truncate" title={r.source}>{r.source}</div><div className="text-[11px] text-slate-400 truncate" title={r.reason}>{r.reason}</div></Td>
                    <Td><StatusBadge status={r.status} /></Td>
                    <Td className="text-right">
                      {next ? <Button size="sm" variant="secondary" icon={next[2]} onClick={() => { setReturnStatus(r.id, next[0]); toast(`${r.id} marked as ${next[0]}.`, 'info'); }}>{next[1]}</Button> : <span className="text-xs text-slate-400">—</span>}
                    </Td>
                  </Tr>
                );
              })}
            </tbody>
          </Table>
        )}
      </section>

      <ConfirmDialog
        open={!!returnRow}
        onClose={() => setReturnRow(null)}
        onConfirm={confirmReturn}
        title="Return batch to supplier?"
        description={returnRow ? `All ${returnRow.quantity} ${returnRow.unit} of batch ${returnRow.batchNumber} (${returnRow.medicineName}) will be removed from stock and logged as a return to ${returnRow.supplier || 'the supplier'}.` : ''}
        confirmLabel="Return to supplier"
      />

      <ConfirmDialog
        open={!!disposeRow}
        onClose={() => setDisposeRow(null)}
        onConfirm={confirmDispose}
        title="Mark batch for disposal?"
        description={disposeRow ? `This will remove all ${disposeRow.quantity} ${disposeRow.unit} of batch ${disposeRow.batchNumber} (${disposeRow.medicineName}) from stock as disposed/expired.` : ''}
        confirmLabel="Mark for Disposal"
        tone="danger"
      />
    </div>
  );
};
