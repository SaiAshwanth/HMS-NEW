import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { useReduxPageState } from '../../../redux/moduleState.js';
import {
  STATIC_EMERGENCY_CASES,
  STATIC_OPERATION_THEATRE,
  STATIC_BLOOD_BANK,
  STATIC_INSURANCE_CLAIMS,
  STATIC_HR_EMPLOYEES,
  STATIC_AMBULANCE_TRIPS,
  STATIC_ASSETS,
  STATIC_HELPDESK_TICKETS,
  STATIC_HOUSEKEEPING,
  STATIC_DOCUMENTS,
  STATIC_NURSING_SHIFTS,
  STATIC_DISCHARGE_CASES,
  STATIC_MORTUARY_RECORDS,
  STATIC_PAYROLL_RECORDS,
} from '../data/adminStaticData.js';

// Static (dummy-data) Admin modules. No backend API exists for these yet —
// each list is held in Redux page state (useReduxPageState, the same pattern
// AdminDoctorsView/AdminSettingsView use) and seeded from adminStaticData.js.
// Replace the seed source with an adminService call when the API arrives.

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

function StaticTable({ title, subtitle, badgeText, badgeClass, dataKey, seed, columns, searchKeys, filterOptions, filterKey }) {
  const [rows] = useReduxPageState('admin', `AdminStatic.${dataKey}`, seed);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('All');

  const filtered = (rows || []).filter((row) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q || searchKeys.some((k) => String(row[k] || '').toLowerCase().includes(q));
    const matchesFilter = filter === 'All' || !filterKey || row[filterKey] === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 flex-wrap">
          <h1 className="text-xl font-bold text-slate-900">{title}</h1>
          <span className={`text-xs font-mono font-semibold px-2 py-0.5 rounded border ${badgeClass}`}>{badgeText}</span>
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">Static demo data — API pending</span>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
      </div>

      <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs flex flex-col md:flex-row gap-3 items-start md:items-center justify-between">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search ${title.toLowerCase()}...`}
            className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
          />
        </div>
        {filterOptions && (
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600">
            {filterOptions.map((o) => <option key={o} value={o}>{o === 'All' ? 'All' : o}</option>)}
          </select>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                {columns.map((c) => <th key={c.label} className="py-3 px-4">{c.label}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.length === 0 && (
                <tr><td colSpan={columns.length} className="py-10 text-center text-slate-400">No records found.</td></tr>
              )}
              {filtered.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/80 transition-colors">
                  {columns.map((c) => (
                    <td key={c.label} className="py-3.5 px-4 text-slate-700">
                      {c.render ? c.render(row) : row[c.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const idCell = (key, subKey) => (row) => (
  <div>
    <div className="font-mono font-semibold text-slate-900">{row[key]}</div>
    {subKey && row[subKey] && <div className="text-[10px] text-slate-400 mt-0.5">{row[subKey]}</div>}
  </div>
);
const nameCell = (nameKey, idKey) => (row) => (
  <div>
    <div className="font-semibold text-slate-800">{row[nameKey]}</div>
    {idKey && <div className="text-[10px] text-slate-400 font-mono mt-0.5">ID: #{row[idKey]}</div>}
  </div>
);

export const AdminEmergencyView = () => (
  <StaticTable
    title="Emergency / Casualty"
    subtitle="Triage queue, casualty arrivals and emergency case status board."
    badgeText={`${STATIC_EMERGENCY_CASES.length} Active Cases`}
    badgeClass="bg-rose-50 text-rose-800 border-rose-200"
    dataKey="emergencyCases"
    seed={STATIC_EMERGENCY_CASES}
    searchKeys={['caseId', 'patientName', 'complaint', 'doctor']}
    filterOptions={['All', 'Red', 'Yellow', 'Green']}
    filterKey="triage"
    columns={[
      { label: 'Case ID', render: idCell('caseId') },
      { label: 'Patient', render: nameCell('patientName', 'patientId') },
      { label: 'Chief Complaint', key: 'complaint' },
      { label: 'Triage', render: (r) => badge(r.triage, r.triage === 'Red' ? 'rose' : r.triage === 'Yellow' ? 'amber' : 'emerald') },
      { label: 'Department', key: 'department' },
      { label: 'Attending Doctor', key: 'doctor' },
      { label: 'Arrived', key: 'arrivedAt' },
      { label: 'Status', render: (r) => badge(r.status, 'teal') },
    ]}
  />
);

export const AdminOperationTheatreView = () => (
  <StaticTable
    title="Operation Theatre"
    subtitle="OT schedule, procedures, surgeon and anaesthetist assignments."
    badgeText={`${STATIC_OPERATION_THEATRE.length} Scheduled Surgeries`}
    badgeClass="bg-purple-50 text-purple-800 border-purple-200"
    dataKey="operationTheatre"
    seed={STATIC_OPERATION_THEATRE}
    searchKeys={['surgeryId', 'procedure', 'patientName', 'surgeon']}
    filterOptions={['All', 'Scheduled', 'In Progress', 'Completed']}
    filterKey="status"
    columns={[
      { label: 'Surgery ID', render: idCell('surgeryId') },
      { label: 'Procedure', key: 'procedure' },
      { label: 'Patient', render: nameCell('patientName', 'patientId') },
      { label: 'Surgeon', key: 'surgeon' },
      { label: 'Anaesthetist', key: 'anaesthetist' },
      { label: 'Theatre', key: 'theatre' },
      { label: 'Scheduled', key: 'scheduledAt' },
      { label: 'Status', render: (r) => badge(r.status, r.status === 'In Progress' ? 'sky' : 'slate') },
    ]}
  />
);

export const AdminBloodBankView = () => (
  <StaticTable
    title="Blood Bank"
    subtitle="Blood group inventory, reserved units and critical-level alerts."
    badgeText={`${STATIC_BLOOD_BANK.reduce((s, b) => s + b.unitsAvailable, 0)} Units Available`}
    badgeClass="bg-rose-50 text-rose-800 border-rose-200"
    dataKey="bloodBank"
    seed={STATIC_BLOOD_BANK}
    searchKeys={['bloodGroup']}
    columns={[
      { label: 'Blood Group', render: (r) => <span className="font-mono font-bold text-slate-900">{r.bloodGroup}</span> },
      { label: 'Units Available', render: (r) => <span className={`font-mono font-semibold ${r.unitsAvailable <= r.criticalLevel ? 'text-rose-700' : 'text-slate-800'}`}>{r.unitsAvailable}</span> },
      { label: 'Units Reserved', key: 'unitsReserved' },
      { label: 'Critical Level', key: 'criticalLevel' },
      { label: 'Status', render: (r) => badge(r.unitsAvailable <= r.criticalLevel ? 'Critical — Donors Needed' : 'Adequate', r.unitsAvailable <= r.criticalLevel ? 'rose' : 'emerald') },
    ]}
  />
);

export const AdminInsuranceView = () => (
  <StaticTable
    title="Insurance / TPA Claims"
    subtitle="Cashless approvals, claim submissions and TPA follow-ups."
    badgeText={`${STATIC_INSURANCE_CLAIMS.length} Claims`}
    badgeClass="bg-sky-50 text-sky-800 border-sky-200"
    dataKey="insuranceClaims"
    seed={STATIC_INSURANCE_CLAIMS}
    searchKeys={['claimId', 'patientName', 'insurer', 'policyNo']}
    filterOptions={['All', 'Submitted', 'Under Review', 'Approved', 'Rejected']}
    filterKey="status"
    columns={[
      { label: 'Claim ID', render: idCell('claimId') },
      { label: 'Patient', render: nameCell('patientName', 'patientId') },
      { label: 'Insurer / TPA', key: 'insurer' },
      { label: 'Policy No.', key: 'policyNo' },
      { label: 'Claimed Amount', render: (r) => <span className="font-mono font-semibold text-slate-900">₹{(r.amount || 0).toLocaleString('en-IN')}</span> },
      { label: 'Status', render: (r) => badge(r.status, r.status === 'Approved' ? 'emerald' : r.status === 'Rejected' ? 'rose' : 'amber') },
    ]}
  />
);

export const AdminHRView = () => (
  <StaticTable
    title="HR & Employee Management"
    subtitle="Employee roster, roles, departments and contact directory."
    badgeText={`${STATIC_HR_EMPLOYEES.length} Employees`}
    badgeClass="bg-teal-50 text-teal-800 border-teal-200"
    dataKey="hrEmployees"
    seed={STATIC_HR_EMPLOYEES}
    searchKeys={['empId', 'name', 'role', 'department']}
    filterOptions={['All', 'Active', 'On Leave']}
    filterKey="status"
    columns={[
      { label: 'Employee ID', render: idCell('empId') },
      { label: 'Employee', render: (r) => <span className="font-semibold text-slate-800">{r.name}</span> },
      { label: 'Role', key: 'role' },
      { label: 'Department', key: 'department' },
      { label: 'Phone', key: 'phone' },
      { label: 'Status', render: (r) => badge(r.status, r.status === 'On Leave' ? 'amber' : 'emerald') },
    ]}
  />
);

export const AdminAmbulanceView = () => (
  <StaticTable
    title="Ambulance Management"
    subtitle="Ambulance fleet, driver assignments and trip dispatch log."
    badgeText={`${STATIC_AMBULANCE_TRIPS.length} Trips / Vehicles`}
    badgeClass="bg-orange-50 text-orange-800 border-orange-200"
    dataKey="ambulanceTrips"
    seed={STATIC_AMBULANCE_TRIPS}
    searchKeys={['tripId', 'vehicle', 'driver', 'patientName']}
    filterOptions={['All', 'En Route', 'Completed', 'Available']}
    filterKey="status"
    columns={[
      { label: 'Trip ID', render: idCell('tripId', 'vehicle') },
      { label: 'Driver', key: 'driver' },
      { label: 'Assignment', key: 'patientName' },
      { label: 'Route', render: (r) => <span>{r.from} → {r.to}</span> },
      { label: 'Time', key: 'time' },
      { label: 'Status', render: (r) => badge(r.status, r.status === 'En Route' ? 'sky' : r.status === 'Available' ? 'emerald' : 'slate') },
    ]}
  />
);

export const AdminAssetsView = () => (
  <StaticTable
    title="Assets & Maintenance"
    subtitle="Hospital equipment register, condition and service schedule."
    badgeText={`${STATIC_ASSETS.length} Assets`}
    badgeClass="bg-slate-100 text-slate-800 border-slate-300"
    dataKey="assets"
    seed={STATIC_ASSETS}
    searchKeys={['assetId', 'name', 'category', 'location']}
    filterOptions={['All', 'Working', 'Under Maintenance']}
    filterKey="condition"
    columns={[
      { label: 'Asset ID', render: idCell('assetId') },
      { label: 'Equipment', key: 'name' },
      { label: 'Category', key: 'category' },
      { label: 'Location', key: 'location' },
      { label: 'Last Service', key: 'lastService' },
      { label: 'Condition', render: (r) => badge(r.condition, r.condition === 'Working' ? 'emerald' : 'amber') },
    ]}
  />
);

export const AdminHelpdeskView = () => (
  <StaticTable
    title="Helpdesk & Support"
    subtitle="IT, maintenance and admin support tickets raised by staff."
    badgeText={`${STATIC_HELPDESK_TICKETS.length} Tickets`}
    badgeClass="bg-amber-50 text-amber-800 border-amber-200"
    dataKey="helpdeskTickets"
    seed={STATIC_HELPDESK_TICKETS}
    searchKeys={['ticketId', 'subject', 'category', 'raisedBy']}
    filterOptions={['All', 'Open', 'In Progress', 'Resolved']}
    filterKey="status"
    columns={[
      { label: 'Ticket ID', render: idCell('ticketId') },
      { label: 'Subject', key: 'subject' },
      { label: 'Category', key: 'category' },
      { label: 'Raised By', key: 'raisedBy' },
      { label: 'Priority', render: (r) => badge(r.priority, r.priority === 'High' ? 'rose' : r.priority === 'Medium' ? 'amber' : 'slate') },
      { label: 'Status', render: (r) => badge(r.status, r.status === 'Resolved' ? 'emerald' : r.status === 'In Progress' ? 'sky' : 'amber') },
    ]}
  />
);

export const AdminHousekeepingView = () => (
  <StaticTable
    title="Housekeeping Management"
    subtitle="Cleaning rosters, waste collection and ward upkeep tasks."
    badgeText={`${STATIC_HOUSEKEEPING.length} Tasks`}
    badgeClass="bg-emerald-50 text-emerald-800 border-emerald-200"
    dataKey="housekeepingTasks"
    seed={STATIC_HOUSEKEEPING}
    searchKeys={['taskId', 'area', 'task', 'assignedTo']}
    filterOptions={['All', 'Pending', 'In Progress', 'Completed']}
    filterKey="status"
    columns={[
      { label: 'Task ID', render: idCell('taskId') },
      { label: 'Area', key: 'area' },
      { label: 'Task', key: 'task' },
      { label: 'Assigned To', key: 'assignedTo' },
      { label: 'Scheduled', key: 'scheduledAt' },
      { label: 'Status', render: (r) => badge(r.status, r.status === 'Completed' ? 'emerald' : r.status === 'In Progress' ? 'sky' : 'amber') },
    ]}
  />
);

export const AdminDocumentsView = () => (
  <StaticTable
    title="Document Management"
    subtitle="Discharge summaries, consents, insurance letters and hospital records."
    badgeText={`${STATIC_DOCUMENTS.length} Documents`}
    badgeClass="bg-indigo-50 text-indigo-800 border-indigo-200"
    dataKey="documentsList"
    seed={STATIC_DOCUMENTS}
    searchKeys={['docId', 'title', 'type', 'patientName']}
    filterOptions={['All', 'Discharge', 'Consent', 'Insurance']}
    filterKey="type"
    columns={[
      { label: 'Document ID', render: idCell('docId') },
      { label: 'Title', key: 'title' },
      { label: 'Type', render: (r) => badge(r.type, 'sky') },
      { label: 'Patient', render: nameCell('patientName') },
      { label: 'Uploaded By', key: 'uploadedBy' },
      { label: 'Uploaded', key: 'uploadedAt' },
      { label: 'Size', key: 'size' },
    ]}
  />
);

export const AdminNursingView = () => (
  <StaticTable
    title="Nursing Management"
    subtitle="Ward nursing rosters, shift assignments, patient ratios and pending care tasks."
    badgeText={`${STATIC_NURSING_SHIFTS.length} Shift Rosters`}
    badgeClass="bg-teal-50 text-teal-800 border-teal-200"
    dataKey="nursingShifts"
    seed={STATIC_NURSING_SHIFTS}
    searchKeys={['shiftId', 'nurseName', 'ward', 'shift']}
    filterOptions={['All', 'On Duty', 'Scheduled']}
    filterKey="status"
    columns={[
      { label: 'Shift ID', render: idCell('shiftId') },
      { label: 'Nurse', render: (r) => <span className="font-semibold text-slate-800">{r.nurseName}</span> },
      { label: 'Ward / Unit', key: 'ward' },
      { label: 'Shift Window', key: 'shift' },
      { label: 'Patients', key: 'assignedPatients' },
      { label: 'Pending Tasks', key: 'pendingTasks' },
      { label: 'Status', render: (r) => badge(r.status, r.status === 'On Duty' ? 'emerald' : 'sky') },
    ]}
  />
);

export const AdminDischargeView = () => (
  <StaticTable
    title="Discharge Management"
    subtitle="Inpatient discharge clearances, billing sign-offs, summaries and bed release tracking."
    badgeText={`${STATIC_DISCHARGE_CASES.length} Cases`}
    badgeClass="bg-emerald-50 text-emerald-800 border-emerald-200"
    dataKey="dischargeCases"
    seed={STATIC_DISCHARGE_CASES}
    searchKeys={['dischargeId', 'patientName', 'wardBed', 'doctor']}
    filterOptions={['All', 'Ready for Discharge', 'Pending Clearance', 'Discharged']}
    filterKey="status"
    columns={[
      { label: 'Discharge ID', render: idCell('dischargeId') },
      { label: 'Patient', render: nameCell('patientName', 'patientId') },
      { label: 'Ward / Bed', key: 'wardBed' },
      { label: 'Attending Doctor', key: 'doctor' },
      { label: 'Billing', render: (r) => badge(r.billingStatus, r.billingStatus === 'Cleared' ? 'emerald' : 'amber') },
      { label: 'Summary', render: (r) => badge(r.summaryStatus, r.summaryStatus === 'Signed' ? 'teal' : 'slate') },
      { label: 'Status', render: (r) => badge(r.status, r.status === 'Discharged' ? 'slate' : r.status === 'Ready for Discharge' ? 'emerald' : 'amber') },
    ]}
  />
);

export const AdminMortuaryView = () => (
  <StaticTable
    title="Mortuary Management"
    subtitle="Cold chamber occupancy, certification logs, NOC clearances and family release records."
    badgeText={`${STATIC_MORTUARY_RECORDS.length} Records`}
    badgeClass="bg-slate-100 text-slate-800 border-slate-300"
    dataKey="mortuaryRecords"
    seed={STATIC_MORTUARY_RECORDS}
    searchKeys={['recordId', 'deceasedName', 'chamber', 'certifyingDoctor']}
    filterOptions={['All', 'In Custody', 'Released to Family']}
    filterKey="status"
    columns={[
      { label: 'Record ID', render: idCell('recordId') },
      { label: 'Case / Name', render: (r) => <span className="font-semibold text-slate-800">{r.deceasedName}</span> },
      { label: 'Chamber', key: 'chamber' },
      { label: 'Recorded At', key: 'dateTime' },
      { label: 'Certifying Doctor', key: 'certifyingDoctor' },
      { label: 'NOC Clearance', key: 'nocStatus' },
      { label: 'Status', render: (r) => badge(r.status, r.status === 'Released to Family' ? 'emerald' : 'amber') },
    ]}
  />
);

export const AdminPayrollView = () => (
  <StaticTable
    title="Payroll Management"
    subtitle="Monthly staff salary cycles, deductions, net disbursements and approval status."
    badgeText={`${STATIC_PAYROLL_RECORDS.length} Payroll Runs`}
    badgeClass="bg-indigo-50 text-indigo-800 border-indigo-200"
    dataKey="payrollRecords"
    seed={STATIC_PAYROLL_RECORDS}
    searchKeys={['payrollId', 'empId', 'name', 'department']}
    filterOptions={['All', 'Paid', 'Processed', 'Pending Approval']}
    filterKey="status"
    columns={[
      { label: 'Payroll ID', render: idCell('payrollId', 'empId') },
      { label: 'Employee', render: (r) => <span className="font-semibold text-slate-800">{r.name}</span> },
      { label: 'Department', key: 'department' },
      { label: 'Period', key: 'payPeriod' },
      { label: 'Gross', render: (r) => <span className="font-mono">₹{(r.grossPay || 0).toLocaleString('en-IN')}</span> },
      { label: 'Deductions', render: (r) => <span className="font-mono text-slate-500">₹{(r.deductions || 0).toLocaleString('en-IN')}</span> },
      { label: 'Net Pay', render: (r) => <span className="font-mono font-semibold text-slate-900">₹{(r.netPay || 0).toLocaleString('en-IN')}</span> },
      { label: 'Status', render: (r) => badge(r.status, r.status === 'Paid' ? 'emerald' : r.status === 'Processed' ? 'sky' : 'amber') },
    ]}
  />
);
