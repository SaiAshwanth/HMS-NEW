import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { usePharmacyStore } from '../store/pharmacyStore';
import { PageHeader, Select, Button, Table, THead, Th, Tr, Td } from '../components/PharmacyUI';
import { downloadCsv } from '../utils/csv';
import { formatDateTime } from '../utils/date';
import { HorizontalBarList } from '../components/PharmacyCharts';
import { DispensingChart, ChartLegend } from '../components/DispensingChart';
import { getMedicineStatus, formatCurrency, getLatestPurchasePrice, getDispensedByDay, buildDailySeries, lastNDays } from '../utils/pharmacyHelpers';
import { cn } from '../../../utils/cn';

// Every figure on this page is calculated from the pharmacy store (prescriptions,
// dispensing history, purchase orders, stock movements). Nothing is a fixed
// sample number, so results follow real data once the store is API-backed.

const RANGES = ['Today', '7 Days', '30 Days', '3 Months', 'Custom'];
const RANGE_DAYS = { Today: 1, '7 Days': 7, '30 Days': 30, '3 Months': 90 };
const NAVY = 'text-[#0F2A44]';
const RECEIVED_TYPES = new Set(['Received', 'Stock Received']);
const WRITE_OFF_TYPES = new Set(['Expired', 'Damaged', 'Lost']);
const dateCls = 'px-3 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/40';

const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const endOfDay = (d) => { const x = new Date(d); x.setHours(23, 59, 59, 999); return x; };

const Panel = ({ title, subtitle, action, children, className }) => (
  <section className={cn('bg-white rounded-xl border border-slate-200 p-4 sm:p-5 min-w-0', className)}>
    <div className="flex items-start justify-between gap-3">
      <div>
        <h3 className={cn('text-sm font-semibold', NAVY)}>{title}</h3>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
    <div className="mt-4">{children}</div>
  </section>
);

export const Reports = () => {
  const medicines = usePharmacyStore((s) => s.medicines);
  const prescriptions = usePharmacyStore((s) => s.prescriptions);
  const patients = usePharmacyStore((s) => s.patients);

  const [range, setRange] = useState('7 Days');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');

  // Resolve the selected range to [from, to] (inclusive calendar days).
  const { from, to, rangeError } = useMemo(() => {
    if (range !== 'Custom') {
      const [f, t] = lastNDays(RANGE_DAYS[range]);
      return { from: startOfDay(f), to: endOfDay(t) };
    }
    if (!customFrom || !customTo) return { rangeError: 'Choose a start and end date.' };
    if (customFrom > customTo) return { rangeError: 'Start date must be on or before the end date.' };
    if ((new Date(customTo) - new Date(customFrom)) / 86400000 > 366) return { rangeError: 'Choose a range of one year or less.' };
    return { from: startOfDay(customFrom), to: endOfDay(customTo) };
  }, [range, customFrom, customTo]);

  const inRange = (d) => { const t = new Date(d).getTime(); return from && t >= from.getTime() && t <= to.getTime(); };
  const dispensedByDay = useMemo(() => getDispensedByDay(patients), [patients]);
  // Every stock movement, priced at the batch it touched — or, when the
  // movement doesn't name a batch, the medicine's most recent purchase price.
  const allMovements = useMemo(
    () => medicines.flatMap((m) => {
      const latest = getLatestPurchasePrice(m);
      return m.movements.map((mv) => ({ ...mv, medicine: m.name, schedule: m.schedule, unit: m.unit, rxId: mv.rxId || /^(RX-\d+)/.exec(mv.note || '')?.[1], cost: m.batches.find((b) => b.batchNumber === mv.batch)?.purchasePrice ?? latest }));
    }),
    [medicines]
  );

  const report = useMemo(() => {
    if (rangeError) return null;
    const series = buildDailySeries(from, to, prescriptions, dispensedByDay);
    const received = series.reduce((s, d) => s + d.received, 0);
    const dispensed = series.reduce((s, d) => s + d.dispensed, 0);

    const movements = allMovements.filter((mv) => inRange(mv.date));
    // Purchase spending = goods received in range × that batch's purchase price
    // (same receipts as "Received from suppliers" below).
    const spending = movements.filter((mv) => RECEIVED_TYPES.has(mv.type)).reduce((s, mv) => s + Math.abs(mv.qty) * mv.cost, 0);
    const units = (pred) => movements.filter(pred).reduce((s, mv) => s + Math.abs(mv.qty), 0);
    const stock = {
      received: units((mv) => RECEIVED_TYPES.has(mv.type)),
      dispensed: units((mv) => mv.type === 'Dispensed'),
      writtenOff: units((mv) => WRITE_OFF_TYPES.has(mv.type)),
      returned: units((mv) => mv.type === 'Returned'),
      toSupplier: units((mv) => mv.type === 'Supplier Return'),
    };
    const topMap = {};
    movements.filter((mv) => mv.type === 'Dispensed').forEach((mv) => { topMap[mv.medicine] = (topMap[mv.medicine] || 0) + Math.abs(mv.qty); });
    const top = Object.entries(topMap).map(([name, qty]) => ({ name, qty })).sort((a, b) => b.qty - a.qty).slice(0, 6);
    // Schedule H1 / X register: every dispensing of a restricted medicine, with patient and prescriber.
    const register = movements
      .filter((mv) => mv.type === 'Dispensed' && ['H1', 'X'].includes(mv.schedule))
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .map((mv) => {
        const rx = prescriptions.find((p) => p.id === mv.rxId);
        return { date: mv.date, schedule: mv.schedule, medicine: mv.medicine, batch: mv.batch || '—', qty: Math.abs(mv.qty), unit: mv.unit, rxId: mv.rxId || '—', patient: rx ? `${rx.patientName} (${rx.patientId})` : '—', doctor: rx?.doctorName || '—' };
      });
    return { series, received, dispensed, spending, stock, top, register };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rangeError, from, to, prescriptions, dispensedByDay, allMovements]);

  // Purchase spending by month of receipt (last 6 months) — same rule as above.
  const monthly = useMemo(() => {
    const out = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setDate(1);
      d.setMonth(d.getMonth() - i);
      out.push({ key: `${d.getFullYear()}-${d.getMonth()}`, label: d.toLocaleDateString('en-IN', { month: 'short' }), amount: 0 });
    }
    allMovements.filter((mv) => RECEIVED_TYPES.has(mv.type)).forEach((mv) => {
      const d = new Date(mv.date);
      const m = out.find((x) => x.key === `${d.getFullYear()}-${d.getMonth()}`);
      if (m) m.amount += Math.abs(mv.qty) * mv.cost;
    });
    return out;
  }, [allMovements]);
  const monthlyMax = Math.max(0, ...monthly.map((m) => m.amount));

  // Same rule as the Dashboard's "Expiring" count, so both pages agree.
  const expiringSoon = useMemo(() => medicines.filter((m) => getMedicineStatus(m) === 'Expiring Soon').length, [medicines]);
  const rangeLabel = range === 'Custom' ? (rangeError ? '' : `${from.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })} – ${to.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`) : range === 'Today' ? 'today' : `last ${range.toLowerCase()}`;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Reports & Analytics"
        subtitle="Dispensing, inventory and procurement for the selected period."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Select value={range} onChange={setRange} className="w-36" label="Date range" options={RANGES.map((r) => ({ value: r, label: r }))} />
            {range === 'Custom' && (
              <>
                <input type="date" aria-label="From date" value={customFrom} max={customTo || undefined} onChange={(e) => setCustomFrom(e.target.value)} className={dateCls} />
                <span className="text-sm text-slate-500">to</span>
                <input type="date" aria-label="To date" value={customTo} min={customFrom || undefined} onChange={(e) => setCustomTo(e.target.value)} className={dateCls} />
              </>
            )}
          </div>
        }
      />

      {rangeError ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
          <p className={cn('text-sm font-semibold', NAVY)}>Select a date range</p>
          <p className="text-xs text-slate-600 mt-1" role="alert">{rangeError}</p>
        </div>
      ) : (
        <>
          {/* Summary strip */}
          <section className="bg-white rounded-xl border border-slate-200 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 xl:divide-x divide-slate-200">
            {[
              { label: 'Prescriptions received', value: report.received, sub: rangeLabel },
              { label: 'Prescriptions dispensed', value: report.dispensed, sub: rangeLabel },
              { label: 'Purchase spending', value: formatCurrency(report.spending), sub: `Goods received, ${rangeLabel}` },
              { label: 'Stock written off', value: `${report.stock.writtenOff} units`, sub: 'Expired, damaged, lost' },
              { label: 'Expiring within 30 days', value: `${expiringSoon} medicine${expiringSoon === 1 ? '' : 's'}`, sub: 'Dispense first or return to supplier' },
            ].map((m) => (
              <div key={m.label} className="px-4 py-3.5">
                <div className="text-xs font-medium text-slate-600">{m.label}</div>
                <div className={cn('text-[22px] font-semibold tabular-nums leading-tight mt-1', NAVY)}>{m.value}</div>
                <div className="text-xs text-slate-500 mt-0.5">{m.sub}</div>
              </div>
            ))}
          </section>

          <div className="grid lg:grid-cols-2 gap-4">
            <Panel title="Prescription & dispensing" subtitle={`Prescriptions per day, ${rangeLabel}`}>
              <ChartLegend className="mb-1" />
              <DispensingChart data={report.series} />
            </Panel>

            <Panel title="Purchase spending" subtitle="Value of goods received, by month of receipt (last 6 months)">
              {monthlyMax === 0 ? (
                <p className="text-sm text-slate-500 py-8 text-center">No goods received in the last 6 months.</p>
              ) : (
                <div className="flex items-end gap-3 h-40">
                  {monthly.map((m) => (
                    <div key={m.key} className="flex-1 h-full flex flex-col items-center justify-end gap-1.5 min-w-0">
                      <span className="text-[11px] font-medium text-slate-700 tabular-nums whitespace-nowrap">{m.amount ? formatCurrency(m.amount) : '—'}</span>
                      <div className="w-full max-w-[34px] rounded-t bg-[#1E3A5F]" style={{ height: `${(m.amount / monthlyMax) * 75}%`, minHeight: m.amount ? 2 : 0 }} />
                      <span className="text-xs text-slate-600">{m.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </Panel>
          </div>

          <div className="grid lg:grid-cols-2 gap-4">
            <Panel title="Top dispensed medicines" subtitle={`Units dispensed, ${rangeLabel}`} action={report.top.length > 0 && <Button size="sm" variant="ghost" icon={Download} onClick={() => downloadCsv(`top-dispensed-${new Date().toISOString().slice(0, 10)}.csv`, report.top.map((t) => ({ Medicine: t.name, 'Units dispensed': t.qty })))}>CSV</Button>}>
              {report.top.length ? <HorizontalBarList items={report.top} /> : <p className="text-sm text-slate-500 py-6 text-center">No medicines dispensed in this period.</p>}
            </Panel>

            <Panel title="Stock movement" subtitle={`Units, ${rangeLabel}`}>
              <dl className="divide-y divide-slate-100">
                {[
                  ['Received from suppliers', report.stock.received, 'text-emerald-700', '+'],
                  ['Dispensed to patients', report.stock.dispensed, 'text-slate-900', '−'],
                  ['Written off (expired, damaged, lost)', report.stock.writtenOff, 'text-rose-700', '−'],
                  ['Returned to stock', report.stock.returned, 'text-emerald-700', '+'],
                  ['Returned to suppliers', report.stock.toSupplier, 'text-slate-900', '−'],
                ].map(([label, value, tone, sign]) => (
                  <div key={label} className="flex items-center justify-between py-2.5 text-sm">
                    <dt className="text-slate-700">{label}</dt>
                    <dd className={cn('font-semibold tabular-nums', value ? tone : 'text-slate-500')}>{value ? `${sign}${value}` : '0'}</dd>
                  </div>
                ))}
              </dl>
            </Panel>
          </div>

          <Panel
            className="mt-4"
            title="Schedule H1 / X register"
            subtitle={`Dispensing of restricted medicines, ${rangeLabel}. Keep this record for inspection.`}
            action={report.register.length > 0 && <Button size="sm" variant="ghost" icon={Download} onClick={() => downloadCsv(`schedule-h1-register-${new Date().toISOString().slice(0, 10)}.csv`, report.register.map((r) => ({ Date: r.date, Schedule: r.schedule, Medicine: r.medicine, Batch: r.batch, Quantity: r.qty, Unit: r.unit, Prescription: r.rxId, Patient: r.patient, Prescriber: r.doctor })))}>CSV</Button>}
          >
            {report.register.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">No Schedule H1 or X medicines dispensed in this period.</p>
            ) : (
              <Table>
                <THead><Th>Date</Th><Th>Medicine</Th><Th>Batch</Th><Th>Qty</Th><Th>Patient</Th><Th>Prescriber / Rx</Th></THead>
                <tbody>
                  {report.register.map((r, i) => (
                    <Tr key={i}>
                      <Td className="whitespace-nowrap">{formatDateTime(r.date)}</Td>
                      <Td><span className="font-medium text-slate-800">{r.medicine}</span> <span className="text-[10px] font-bold text-amber-800">Sch {r.schedule}</span></Td>
                      <Td>{r.batch}</Td>
                      <Td className="tabular-nums">{r.qty}</Td>
                      <Td>{r.patient}</Td>
                      <Td><div>{r.doctor}</div><div className="text-[11px] text-slate-400">{r.rxId}</div></Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Panel>
        </>
      )}
    </div>
  );
};
