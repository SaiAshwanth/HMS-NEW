import React, { useMemo, useState } from 'react';
import { Download, ShieldCheck, FileText, PackageCheck, Boxes, ClipboardList, Undo2, CalendarClock, Repeat } from 'lucide-react';
import { usePharmacyStore } from '../store/pharmacyStore';
import { PageHeader, Select, SearchInput, Table, THead, Th, Tr, Td, EmptyState, Button } from '../components/PharmacyUI';
import { downloadCsv } from '../utils/csv';
import { formatDateTime, daysUntil } from '../utils/date';

// Audit & Compliance reads the same activity log the dashboard and other
// modules already write to via logActivity() — every dispense, stock
// adjustment, purchase order, receipt, return and transfer already lands
// here with a timestamp, so this page is a filtered, attributed view of
// real state rather than a second parallel data source.
const CATEGORY_META = {
  prescription_received: { category: 'Prescription', icon: FileText, tone: 'bg-sky-50 text-sky-700' },
  prescription_status: { category: 'Prescription', icon: FileText, tone: 'bg-sky-50 text-sky-700' },
  dispensed: { category: 'Dispensing', icon: PackageCheck, tone: 'bg-emerald-50 text-emerald-700' },
  stock_adjusted: { category: 'Inventory', icon: Boxes, tone: 'bg-amber-50 text-amber-700' },
  received: { category: 'Purchase', icon: PackageCheck, tone: 'bg-teal-50 text-teal-700' },
  po_created: { category: 'Purchase', icon: ClipboardList, tone: 'bg-teal-50 text-teal-700' },
  returned: { category: 'Inventory', icon: Undo2, tone: 'bg-amber-50 text-amber-700' },
  expiry_alert: { category: 'Compliance', icon: CalendarClock, tone: 'bg-rose-50 text-rose-700' },
  transfer: { category: 'Transfer', icon: Repeat, tone: 'bg-sky-50 text-sky-700' },
};
const CATEGORIES = ['Prescription', 'Dispensing', 'Inventory', 'Purchase', 'Compliance'];
const DATE_RANGES = ['Today', '7 Days', '30 Days', 'All'];
const RANGE_DAYS = { Today: 0, '7 Days': 7, '30 Days': 30 };

export const Audit = () => {
  const activity = usePharmacyStore((s) => s.activity);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [range, setRange] = useState('30 Days');

  const rows = useMemo(() => {
    return activity
      .map((a) => ({ ...a, meta: CATEGORY_META[a.type] || { category: 'Compliance', icon: ShieldCheck, tone: 'bg-slate-100 text-slate-600' } }))
      .filter((a) => {
        const q = search.toLowerCase();
        if (q && !a.message.toLowerCase().includes(q)) return false;
        if (category !== 'All' && a.meta.category !== category) return false;
        // Calendar days, so "Today" means today's date.
        if (range !== 'All' && -daysUntil(a.timestamp) > RANGE_DAYS[range]) return false;
        return true;
      })
      .sort((x, y) => new Date(y.timestamp) - new Date(x.timestamp));
  }, [activity, search, category, range]);

  return (
    <div>
      <PageHeader
        title="Audit & Compliance"
        subtitle={`${rows.length} of ${activity.length} recorded actions`}
        actions={<Button variant="secondary" icon={Download} disabled={rows.length === 0} onClick={() => downloadCsv(`audit-${new Date().toISOString().slice(0, 10)}.csv`, rows.map((a) => ({ Timestamp: a.timestamp, Category: a.meta.category, Description: a.message, 'Performed by': a.by || '' })))}>Export CSV</Button>}
      />

      <div className="flex flex-wrap items-center gap-2.5 mb-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search activity..." className="w-full sm:w-72" />
        <Select value={category} onChange={setCategory} className="w-44" label="Category" options={[{ value: 'All', label: 'All Categories' }, ...CATEGORIES.map((c) => ({ value: c, label: c }))]} />
        <Select value={range} onChange={setRange} className="w-36" label="Date range" options={DATE_RANGES.map((r) => ({ value: r, label: r }))} />
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={ShieldCheck} title="No audit records found" subtitle="Try adjusting search or filter criteria." />
      ) : (
        <Table>
          <THead>
            <Th>Timestamp</Th>
            <Th>Category</Th>
            <Th>Description</Th>
            <Th>Performed By</Th>
          </THead>
          <tbody>
            {rows.map((a) => (
              <Tr key={a.id}>
                <Td className="whitespace-nowrap text-slate-500">{formatDateTime(a.timestamp)}</Td>
                <Td>
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${a.meta.tone}`}>
                    <a.meta.icon className="w-3 h-3" /> {a.meta.category}
                  </span>
                </Td>
                <Td className="text-slate-700">{a.message}</Td>
                <Td className="whitespace-nowrap text-slate-500">{a.by || '—'}</Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
};
