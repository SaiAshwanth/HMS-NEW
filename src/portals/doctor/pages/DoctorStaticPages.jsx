import React from 'react';
import { FlaskConical, ScanLine } from 'lucide-react';
import { useReduxPageState } from '../../../redux/moduleState.js';

// Static (dummy-data) Doctor modules: Laboratory Orders and Radiology
// Orders. Doctor-launched orders have no backend API yet (the consultation
// LabOrderModal is UI-only), so lists are Redux page state (doctor slice)
// seeded below. Replace seeds with doctorService calls when APIs arrive.

export const LAB_ORDERS = [
  { id: 'lab-1', orderId: 'LAB-2401', test: 'Complete Blood Count (CBC)', patient: 'Priya Sharma', orderedAt: 'Today, 09:15 AM', priority: 'Routine', status: 'Completed', result: 'Hb 12.4 g/dL, WBC 6,800 — normal' },
  { id: 'lab-2', orderId: 'LAB-2405', test: 'Dengue NS1 Antigen', patient: 'Kavya Reddy', orderedAt: 'Today, 10:02 AM', priority: 'STAT', status: 'Completed', result: 'NS1 Positive — dengue confirmed' },
  { id: 'lab-3', orderId: 'LAB-2403', test: 'Serum Creatinine & Urea', patient: 'Sunita Patel', orderedAt: 'Today, 10:40 AM', priority: 'Urgent', status: 'In Progress', result: 'Analysis in progress' },
  { id: 'lab-4', orderId: 'LAB-2407', test: 'HbA1c', patient: 'Ramesh Kumar', orderedAt: 'Today, 11:05 AM', priority: 'Routine', status: 'Ordered', result: 'Sample collection pending' },
];

const RAD_ORDERS = [
  { id: 'rad-1', orderId: 'RAD-3101', test: 'Chest X-Ray AP', patient: 'Priya Sharma', scheduledAt: 'Today, 10:30 AM', priority: 'Routine', status: 'Report Ready', findings: 'No acute abnormality seen' },
  { id: 'rad-2', orderId: 'RAD-3102', test: 'CT Abdomen with Contrast', patient: 'Ramesh Kumar', scheduledAt: 'Today, 01:00 PM', priority: 'Urgent', status: 'Scheduled', findings: 'Awaiting scan and report' },
  { id: 'rad-3', orderId: 'RAD-3105', test: 'ECG — 12 Lead', patient: 'Kavya Reddy', scheduledAt: 'Immediate', priority: 'STAT', status: 'Scheduled', findings: 'Awaiting tracing review' },
];

const badge = (text, kind = 'slate') => {
  const styles = {
    slate: 'bg-slate-100 text-slate-700',
    emerald: 'bg-emerald-100 text-emerald-800',
    amber: 'bg-amber-100 text-amber-800',
    rose: 'bg-rose-100 text-rose-800',
    teal: 'bg-teal-100 text-teal-800',
    sky: 'bg-sky-100 text-sky-800',
  };
  return <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full inline-block ${styles[kind] || styles.slate}`}>{text}</span>;
};

function OrdersShell({ title, subtitle, icon: Icon, headers, rows, renderRow }) {
  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Icon className="w-5 h-5 text-teal-700" /> {title}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
        </div>
        <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
          Static demo data — API pending
        </span>
      </div>
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[720px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                {headers.map((h) => <th key={h} className="py-3 px-4">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {rows.length === 0 && <tr><td colSpan={headers.length} className="py-10 text-center text-slate-400">No orders yet.</td></tr>}
              {rows.map(renderRow)}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const priorityBadge = (p) => badge(p, p === 'STAT' ? 'rose' : p === 'Urgent' ? 'amber' : 'slate');
const statusBadge = (s) => badge(s, s === 'Completed' || s === 'Report Ready' ? 'emerald' : s === 'In Progress' ? 'sky' : 'teal');

export const LabOrdersPage = () => {
  const [rows] = useReduxPageState('doctor', 'DoctorStatic.labOrders', LAB_ORDERS);
  return (
    <OrdersShell
      title="Laboratory Orders"
      subtitle="Tests ordered from consultations and their result status."
      icon={FlaskConical}
      headers={['Order ID', 'Test', 'Patient', 'Ordered At', 'Priority', 'Status', 'Result']}
      rows={rows || []}
      renderRow={(r) => (
        <tr key={r.id} className="hover:bg-slate-50/80 transition-colors">
          <td className="py-3.5 px-4 font-mono font-semibold text-slate-900">{r.orderId}</td>
          <td className="py-3.5 px-4 font-semibold text-slate-800">{r.test}</td>
          <td className="py-3.5 px-4">{r.patient}</td>
          <td className="py-3.5 px-4 text-slate-500">{r.orderedAt}</td>
          <td className="py-3.5 px-4">{priorityBadge(r.priority)}</td>
          <td className="py-3.5 px-4">{statusBadge(r.status)}</td>
          <td className="py-3.5 px-4 text-slate-600 max-w-[240px] truncate">{r.result}</td>
        </tr>
      )}
    />
  );
};

export const RadiologyOrdersPage = () => {
  const [rows] = useReduxPageState('doctor', 'DoctorStatic.radiologyOrders', RAD_ORDERS);
  return (
    <OrdersShell
      title="Radiology Orders"
      subtitle="Imaging ordered from consultations, suites and radiologist findings."
      icon={ScanLine}
      headers={['Order ID', 'Scan', 'Patient', 'Scheduled', 'Priority', 'Status', 'Findings']}
      rows={rows || []}
      renderRow={(r) => (
        <tr key={r.id} className="hover:bg-slate-50/80 transition-colors">
          <td className="py-3.5 px-4 font-mono font-semibold text-slate-900">{r.orderId}</td>
          <td className="py-3.5 px-4 font-semibold text-slate-800">{r.test}</td>
          <td className="py-3.5 px-4">{r.patient}</td>
          <td className="py-3.5 px-4 text-slate-500">{r.scheduledAt}</td>
          <td className="py-3.5 px-4">{priorityBadge(r.priority)}</td>
          <td className="py-3.5 px-4">{statusBadge(r.status)}</td>
          <td className="py-3.5 px-4 text-slate-600 max-w-[240px] truncate">{r.findings}</td>
        </tr>
      )}
    />
  );
};
