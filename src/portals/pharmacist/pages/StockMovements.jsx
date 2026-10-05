import React, { useMemo, useState } from 'react';
import { ArrowDownToLine, ArrowUpFromLine, Repeat2 } from 'lucide-react';
import { usePharmacyStore } from '../store/pharmacyStore';
import { PageHeader, Select, SearchInput, Table, THead, Th, Tr, Td, StatusBadge, EmptyState } from '../components/PharmacyUI';
import { formatDateTime } from '../utils/date';
import { cn } from '../../../utils/cn';

// A single ledger flattened from every medicine's movements[] — the same
// records already shown per-medicine in the Inventory drawer, here pooled
// across all medicines so movement types can be tracked/filtered at once.
const MOVEMENT_TYPES = ['Stock Received', 'Received', 'Dispensed', 'Returned', 'Damaged', 'Expired', 'Lost', 'Adjusted', 'Manual Addition', 'Transfer'];

export const StockMovements = () => {
  const medicines = usePharmacyStore((s) => s.medicines);

  const [search, setSearch] = useState('');
  const [type, setType] = useState('All');
  const [range, setRange] = useState('30 Days');

  const rows = useMemo(() => {
    const all = medicines.flatMap((m) => m.movements.map((mv) => ({ ...mv, medicineId: m.id, medicineName: m.name, unit: m.unit })));
    return all.sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [medicines]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return rows.filter((r) => {
      if (q && !`${r.medicineName} ${r.note}`.toLowerCase().includes(q)) return false;
      if (type !== 'All' && r.type !== type) return false;
      if (range !== 'All') {
        const days = { Today: 0, '7 Days': 7, '30 Days': 30 }[range];
        const diff = (Date.now() - new Date(r.date).getTime()) / 86400000;
        if (diff > days) return false;
      }
      return true;
    });
  }, [rows, search, type, range]);

  const summary = useMemo(() => {
    const inQty = filtered.filter((r) => r.qty > 0).reduce((sum, r) => sum + r.qty, 0);
    const outQty = filtered.filter((r) => r.qty < 0).reduce((sum, r) => sum + Math.abs(r.qty), 0);
    return { inQty, outQty, net: inQty - outQty };
  }, [filtered]);

  return (
    <div>
      <PageHeader title="Stock Movements" subtitle={`${filtered.length} movement records`} />

      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="rounded-xl border border-slate-200 p-4 flex items-center gap-3">
          <span className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0"><ArrowDownToLine className="w-4 h-4" /></span>
          <div><div className="text-lg font-bold text-slate-900 leading-none">{summary.inQty}</div><div className="text-[11px] text-slate-500 mt-1">Stock In</div></div>
        </div>
        <div className="rounded-xl border border-slate-200 p-4 flex items-center gap-3">
          <span className="w-9 h-9 rounded-lg bg-rose-50 text-rose-700 flex items-center justify-center shrink-0"><ArrowUpFromLine className="w-4 h-4" /></span>
          <div><div className="text-lg font-bold text-slate-900 leading-none">{summary.outQty}</div><div className="text-[11px] text-slate-500 mt-1">Stock Out</div></div>
        </div>
        <div className="rounded-xl border border-slate-200 p-4 flex items-center gap-3">
          <span className="w-9 h-9 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center shrink-0"><Repeat2 className="w-4 h-4" /></span>
          <div><div className={cn('text-lg font-bold leading-none', summary.net >= 0 ? 'text-emerald-600' : 'text-rose-600')}>{summary.net >= 0 ? '+' : ''}{summary.net}</div><div className="text-[11px] text-slate-500 mt-1">Net Change</div></div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 mb-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search medicine or reference..." className="w-full sm:w-72" />
        <Select value={type} onChange={setType} className="w-44" label="Movement type" options={[{ value: 'All', label: 'All Types' }, ...MOVEMENT_TYPES.map((t) => ({ value: t, label: t }))]} />
        <Select value={range} onChange={setRange} className="w-36" label="Date range" options={['Today', '7 Days', '30 Days', 'All'].map((r) => ({ value: r, label: r }))} />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Repeat2} title="No stock movements found" subtitle="Try adjusting search or filter criteria." />
      ) : (
        <Table>
          <THead>
            <Th>Medicine</Th>
            <Th>Batch</Th>
            <Th>Movement</Th>
            <Th>Quantity</Th>
            <Th>Reference</Th>
            <Th>User</Th>
            <Th>Date/Time</Th>
          </THead>
          <tbody>
            {filtered.map((r, i) => (
              <Tr key={`${r.medicineId}-${i}`}>
                <Td className="font-medium text-slate-800">{r.medicineName}</Td>
                <Td>{r.batch || '—'}</Td>
                <Td><StatusBadge status={r.type} /></Td>
                <Td className={cn('font-semibold', r.qty > 0 ? 'text-emerald-600' : 'text-rose-600')}>{r.qty > 0 ? '+' : ''}{r.qty} {r.unit}</Td>
                <Td className="max-w-[220px] truncate text-slate-500">{r.note}</Td>
                <Td className="whitespace-nowrap text-slate-500">Koushik Maddi</Td>
                <Td className="whitespace-nowrap text-slate-500">{formatDateTime(r.date)}</Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
};
