import React, { useMemo, useState } from 'react';
import { PackageCheck, Truck, CheckCircle2, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { usePharmacyStore } from '../store/pharmacyStore';
import { useToast } from '../components/Toast';
import { Drawer } from '../components/Overlay';
import { PageHeader, Card, Button, StatusBadge, Table, THead, Th, Tr, Td, EmptyState } from '../components/PharmacyUI';
import { formatDate } from '../utils/date';
import { formatCurrency } from '../utils/pharmacyHelpers';
import { unitPlural } from './Inventory';
import { cn } from '../../../utils/cn';

const recvInput = 'w-full px-2.5 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-500';
const recvBad = 'border-rose-400 focus:ring-rose-500/30 focus:border-rose-500';
const normBatch = (v) => String(v || '').trim().toLowerCase();

const ReceiveDrawer = ({ po, medicines, onClose }) => {
  const receiveGoods = usePharmacyStore((s) => s.receiveGoods);
  const toast = useToast();
  const [lines, setLines] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [attempted, setAttempted] = useState(false);

  // Start from what is still due, at the price agreed on the order. Batch and expiry are
  // left blank on purpose: they must be copied from the box, never guessed.
  React.useEffect(() => {
    if (!po) return;
    const initial = {};
    po.items.forEach((item) => {
      const remaining = item.quantity - (item.receivedQty || 0);
      if (remaining <= 0) return;
      initial[item.medicineName] = { quantity: String(remaining), batchNumber: '', expiryDate: '', purchasePrice: String(item.unitCost ?? '') };
    });
    setLines(initial);
    setSubmitting(false);
    setAttempted(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [po]);

  if (!po) return null;

  const pendingItems = po.items.filter((item) => item.quantity - (item.receivedQty || 0) > 0);
  const updateLine = (medicineName, patch) => setLines((prev) => ({ ...prev, [medicineName]: { ...prev[medicineName], ...patch } }));
  const existingBatches = new Set(medicines.flatMap((m) => m.batches.map((b) => normBatch(b.batchNumber))));
  const today = new Date().toISOString().slice(0, 10);

  // Per-line problems. A line received as 0 needs nothing else (it simply hasn't arrived).
  const problems = {};
  pendingItems.forEach((item) => {
    const l = lines[item.medicineName] || {};
    const remaining = item.quantity - (item.receivedQty || 0);
    const p = {};
    const q = String(l.quantity ?? '').trim();
    if (!/^\d+$/.test(q) || Number(q) > remaining) p.quantity = `Enter 0 to ${remaining}.`;
    else if (Number(q) > 0) {
      const b = normBatch(l.batchNumber);
      const dupInForm = pendingItems.some((o) => o !== item && normBatch(lines[o.medicineName]?.batchNumber) === b && Number(lines[o.medicineName]?.quantity) > 0);
      if (!b) p.batchNumber = 'Enter the batch number from the box.';
      else if (existingBatches.has(b) || dupInForm) p.batchNumber = 'This batch number already exists.';
      if (!l.expiryDate) p.expiryDate = 'Enter the expiry date from the box.';
      else if (l.expiryDate <= today) p.expiryDate = 'Expired or expiring today — do not accept.';
      if (!/^\d+(\.\d{1,2})?$/.test(String(l.purchasePrice ?? '').trim()) || Number(l.purchasePrice) <= 0) p.purchasePrice = 'Enter the price paid.';
    }
    if (Object.keys(p).length) problems[item.medicineName] = p;
  });
  const receivingAny = pendingItems.some((item) => Number(lines[item.medicineName]?.quantity) > 0);
  const valid = receivingAny && Object.keys(problems).length === 0;

  const submit = () => {
    if (submitting) return;
    if (!valid) { setAttempted(true); return; }
    setSubmitting(true);
    const receiveLines = pendingItems.map((item) => {
      const medicine = medicines.find((m) => m.name === item.medicineName);
      const l = lines[item.medicineName];
      return { medicineId: medicine?.id, medicineName: item.medicineName, quantity: Number(l.quantity), batchNumber: l.batchNumber.trim(), expiryDate: l.expiryDate, purchasePrice: Number(l.purchasePrice) };
    });
    const result = receiveGoods({ poId: po.id, lines: receiveLines });
    toast(result.message, result.ok ? 'success' : 'error');
    if (result.ok) onClose();
    else setSubmitting(false);
  };

  return (
    <Drawer
      open={!!po}
      onClose={onClose}
      title={`Receive Goods — ${po.id}`}
      subtitle={`Supplier: ${po.supplierName}`}
      width="max-w-2xl"
      footer={<>
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button icon={PackageCheck} onClick={submit} loading={submitting} disabled={pendingItems.length === 0}>Confirm Receipt</Button>
      </>}
    >
      <div className="space-y-4">
        <div className="flex items-start gap-2 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5">
          <Truck className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>Check each box: enter the quantity that arrived, and copy the batch number and expiry date from the pack. Put <b>0</b> for anything that hasn't arrived — the order stays open for the rest.</span>
        </div>
        {pendingItems.map((item) => {
          const l = lines[item.medicineName] || {};
          const remaining = item.quantity - (item.receivedQty || 0);
          const medicine = medicines.find((m) => m.name === item.medicineName);
          const units = unitPlural(medicine?.unit || 'unit');
          const p = attempted ? problems[item.medicineName] || {} : {};
          const skipped = String(l.quantity).trim() === '0';
          return (
            <div key={item.medicineName} className={cn('border rounded-xl p-3.5', skipped ? 'border-slate-200 bg-slate-50/60' : 'border-slate-200')}>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <span className="font-semibold text-sm text-slate-900">{item.medicineName}</span>
                <span className="text-xs text-slate-500 tabular-nums">Ordered {item.quantity} {units}{item.receivedQty ? ` · Already received ${item.receivedQty}` : ''} · Due {remaining}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div>
                  <label htmlFor={`rq-${item.medicineName}`} className="block text-[11px] font-semibold text-slate-600 mb-1">Received <span className="font-normal text-slate-500">({units})</span></label>
                  <input id={`rq-${item.medicineName}`} type="number" inputMode="numeric" min={0} max={remaining} step={1} value={l.quantity ?? ''} onChange={(e) => updateLine(item.medicineName, { quantity: e.target.value })} aria-invalid={!!p.quantity} className={cn(recvInput, p.quantity && recvBad)} />
                  {p.quantity && <p className="mt-1 text-[11px] font-medium text-rose-700">{p.quantity}</p>}
                </div>
                <div>
                  <label htmlFor={`rb-${item.medicineName}`} className="block text-[11px] font-semibold text-slate-600 mb-1">Batch number</label>
                  <input id={`rb-${item.medicineName}`} value={l.batchNumber || ''} onChange={(e) => updateLine(item.medicineName, { batchNumber: e.target.value })} disabled={skipped} placeholder="e.g. BATCH-2501" aria-invalid={!!p.batchNumber} className={cn(recvInput, 'disabled:bg-slate-100 disabled:text-slate-400', p.batchNumber && recvBad)} />
                  {p.batchNumber && <p className="mt-1 text-[11px] font-medium text-rose-700">{p.batchNumber}</p>}
                </div>
                <div>
                  <label htmlFor={`re-${item.medicineName}`} className="block text-[11px] font-semibold text-slate-600 mb-1">Expiry date</label>
                  <input id={`re-${item.medicineName}`} type="date" min={today} max="9999-12-31" value={l.expiryDate || ''} onChange={(e) => updateLine(item.medicineName, { expiryDate: e.target.value })} disabled={skipped} aria-invalid={!!p.expiryDate} className={cn(recvInput, 'disabled:bg-slate-100 disabled:text-slate-400', p.expiryDate && recvBad)} />
                  {p.expiryDate && <p className="mt-1 text-[11px] font-medium text-rose-700">{p.expiryDate}</p>}
                </div>
                <div>
                  <label htmlFor={`rp-${item.medicineName}`} className="block text-[11px] font-semibold text-slate-600 mb-1">Price each <span className="font-normal text-slate-500">(₹)</span></label>
                  <input id={`rp-${item.medicineName}`} type="number" inputMode="decimal" min={0} step="0.01" value={l.purchasePrice ?? ''} onChange={(e) => updateLine(item.medicineName, { purchasePrice: e.target.value })} disabled={skipped} aria-invalid={!!p.purchasePrice} className={cn(recvInput, 'disabled:bg-slate-100 disabled:text-slate-400', p.purchasePrice && recvBad)} />
                  {p.purchasePrice ? <p className="mt-1 text-[11px] font-medium text-rose-700">{p.purchasePrice}</p>
                    : Number(l.purchasePrice) !== Number(item.unitCost) && !skipped && <p className="mt-1 text-[11px] text-amber-700">Order price was {formatCurrency(item.unitCost)}</p>}
                </div>
              </div>
            </div>
          );
        })}
        {attempted && !receivingAny && <p className="text-xs font-medium text-rose-700" role="alert">Enter a received quantity for at least one medicine.</p>}
        {attempted && receivingAny && !valid && <p className="text-xs font-medium text-rose-700" role="alert">Fix the fields marked in red to confirm the receipt.</p>}
      </div>
    </Drawer>
  );
};

export const GoodsReceived = () => {
  const navigate = useNavigate();
  const purchaseOrders = usePharmacyStore((s) => s.purchaseOrders);
  const medicines = usePharmacyStore((s) => s.medicines);
  const activity = usePharmacyStore((s) => s.activity);
  const [receivingId, setReceivingId] = useState(null);

  const eligible = useMemo(() => purchaseOrders.filter((po) => ['Ordered', 'Partially Received'].includes(po.status)), [purchaseOrders]);
  const receivingPo = purchaseOrders.find((po) => po.id === receivingId) || null;
  const recentReceipts = useMemo(() => activity.filter((a) => a.type === 'received').sort((x, y) => new Date(y.timestamp) - new Date(x.timestamp)).slice(0, 8), [activity]);

  return (
    <div>
      <PageHeader title="Goods Received" subtitle="Receive incoming stock against open purchase orders." actions={<Button variant="secondary" icon={ArrowLeft} onClick={() => navigate('/portal/pharmacist/purchase-orders')}>Back to Purchase Orders</Button>} />

      {eligible.length === 0 ? (
        <EmptyState icon={PackageCheck} title="Nothing awaiting receipt" subtitle="Purchase orders will appear here once they're marked Ordered." />
      ) : (
        <Table>
          <THead>
            <Th>PO Number</Th>
            <Th>Supplier</Th>
            <Th>Expected Delivery</Th>
            <Th>Items</Th>
            <Th>Total</Th>
            <Th>Status</Th>
            <Th className="text-right">Action</Th>
          </THead>
          <tbody>
            {eligible.map((po) => (
              <Tr key={po.id}>
                <Td className="font-semibold text-slate-900">{po.id}</Td>
                <Td>{po.supplierName}</Td>
                <Td>{formatDate(po.expectedDelivery)}</Td>
                <Td>{po.items.length}</Td>
                <Td className="font-medium">{formatCurrency(po.totalAmount)}</Td>
                <Td><StatusBadge status={po.status} /></Td>
                <Td className="text-right"><Button size="sm" icon={PackageCheck} onClick={() => setReceivingId(po.id)}>Receive</Button></Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      )}

      <Card className="p-4 sm:p-5 mt-6 shadow-none rounded-xl">
        <div className="flex items-center gap-2 mb-3">
          <CheckCircle2 className="w-4 h-4 text-teal-700" />
          <h3 className="text-[15px] font-semibold text-slate-800">Recent Receipts</h3>
        </div>
        {recentReceipts.length === 0 ? (
          <p className="text-[13px] text-slate-400">No stock has been received yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentReceipts.map((a) => (
              <div key={a.id} className="flex items-center justify-between py-2.5 text-[13px]">
                <span className="text-slate-700">{a.message}</span>
                <span className="text-slate-400 text-xs whitespace-nowrap">{formatDate(a.timestamp)}</span>
              </div>
            ))}
          </div>
        )}
      </Card>

      <ReceiveDrawer po={receivingPo} medicines={medicines} onClose={() => setReceivingId(null)} />
    </div>
  );
};
