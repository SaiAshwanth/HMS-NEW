import React from 'react';
import { Siren, FlaskConical, ScanLine, Droplets, Headset, HeartPulse, ClipboardCheck } from 'lucide-react';
import { Card, PageHeader, StatusBadge } from '../components/ui';
import { useReduxPageState } from '../../../redux/moduleState.js';

// Static (dummy-data) Staff modules from the requirements flowchart:
// Emergency/Casualty, Laboratory, Radiology, Blood Bank, Helpdesk.
// Lists live in Redux page state (staff slice) seeded from the rows below —
// no backend API exists yet. Replace seeds with API calls when available.

const EMERGENCY_ROWS = [
  { id: 'emg-1', caseId: 'EMG-501', patient: 'Ramesh Kumar', complaint: 'Chest pain — suspected ACS', triage: 'Red', doctor: 'Dr. Vikram Mehta', status: 'In Treatment' },
  { id: 'emg-2', caseId: 'EMG-502', patient: 'Kavya Reddy', complaint: 'High fever 103°F', triage: 'Yellow', doctor: 'Dr. Ananya Rao', status: 'Waiting' },
  { id: 'emg-3', caseId: 'EMG-503', patient: 'Arjun Singh', complaint: 'Forearm fracture (RTA)', triage: 'Yellow', doctor: 'Dr. Kavitha Nair', status: 'Admitted' },
];

const LAB_ROWS = [
  { id: 'lab-1', orderId: 'LAB-2401', test: 'Complete Blood Count (CBC)', patient: 'Priya Sharma', priority: 'Routine', status: 'Completed' },
  { id: 'lab-2', orderId: 'LAB-2405', test: 'Dengue NS1 Antigen', patient: 'Kavya Reddy', priority: 'STAT', status: 'Waiting' },
  { id: 'lab-3', orderId: 'LAB-2403', test: 'Serum Creatinine & Urea', patient: 'Sunita Patel', priority: 'Urgent', status: 'In Progress' },
];

const RAD_ROWS = [
  { id: 'rad-1', orderId: 'RAD-3101', test: 'Chest X-Ray AP', patient: 'Priya Sharma', room: 'X-Ray Room 1', status: 'Completed' },
  { id: 'rad-2', orderId: 'RAD-3102', test: 'CT Abdomen with Contrast', patient: 'Ramesh Kumar', room: 'CT Suite A', status: 'Waiting' },
  { id: 'rad-3', orderId: 'RAD-3104', test: 'USG Whole Abdomen', patient: 'Arjun Singh', room: 'USG Room 2', status: 'Completed' },
];

const BLOOD_ROWS = [
  { id: 'bb-1', group: 'A+', available: 24, reserved: 3 },
  { id: 'bb-2', group: 'B−', available: 5, reserved: 2 },
  { id: 'bb-3', group: 'O+', available: 42, reserved: 7 },
  { id: 'bb-4', group: 'O−', available: 11, reserved: 0 },
  { id: 'bb-5', group: 'AB−', available: 3, reserved: 0 },
];

const HELPDESK_ROWS = [
  { id: 'hd-1', ticketId: 'HD-301', subject: 'Printer not responding at OPD desk 2', category: 'IT Support', priority: 'Medium', status: 'Pending' },
  { id: 'hd-2', ticketId: 'HD-302', subject: 'AC not cooling in Ward B-3', category: 'Maintenance', priority: 'High', status: 'In Progress' },
  { id: 'hd-3', ticketId: 'HD-303', subject: 'New staff ID card request', category: 'Admin', priority: 'Low', status: 'Completed' },
];

const NURSING_ROWS = [
  { id: 'nur-1', ward: 'ICU — Beds 1–6', nurse: 'Sister Divya Thomas', shift: 'Morning (07:00–15:00)', patients: '4 assigned', status: 'On Duty' },
  { id: 'nur-2', ward: 'General Ward A', nurse: 'Sister Meenakshi Nair', shift: 'Morning (07:00–15:00)', patients: '8 assigned', status: 'On Duty' },
  { id: 'nur-3', ward: 'Emergency / Casualty', nurse: 'Brother Karthik Rao', shift: 'Evening (15:00–23:00)', patients: '5 assigned', status: 'Waiting' },
];

const DISCHARGE_ROWS = [
  { id: 'dis-1', caseId: 'DIS-801', patient: 'Arjun Singh', wardBed: 'Ward B — Bed 12', doctor: 'Dr. Kavitha Nair', billing: 'Cleared', status: 'Normal' },
  { id: 'dis-2', caseId: 'DIS-802', patient: 'Priya Sharma', wardBed: 'Ward A — Bed 04', doctor: 'Dr. Ananya Rao', billing: 'Pending TPA', status: 'Waiting' },
  { id: 'dis-3', caseId: 'DIS-803', patient: 'Mohammed Faizan', wardBed: 'Ward A — Bed 09', doctor: 'Dr. Vikram Mehta', billing: 'Cleared', status: 'Completed' },
];

function StaticCard({ title, subtitle, icon: Icon, badgeText, headers, children }) {
  return (
    <div>
      <PageHeader
        title={title}
        subtitle={subtitle}
        actions={(
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
            Static demo data — API pending
          </span>
        )}
      />
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                {headers.map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}
              </tr>
            </thead>
            <tbody>{children}</tbody>
          </table>
        </div>
      </Card>
      <p className="mt-3 text-xs text-slate-400 flex items-center gap-1.5">
        <Icon className="w-3.5 h-3.5" /> {badgeText}
      </p>
    </div>
  );
}

const Row = ({ cells }) => (
  <tr className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
    {cells.map((c, i) => <td key={i} className="px-4 py-3 align-middle">{c}</td>)}
  </tr>
);

export function EmergencyView() {
  const [rows] = useReduxPageState('staff', 'StaffStatic.emergency', EMERGENCY_ROWS);
  return (
    <StaticCard title="Emergency / Casualty" subtitle="Triage queue arriving at casualty." icon={Siren} badgeText={`${rows.length} active emergency cases (static data)`} headers={['Case ID','Patient','Complaint','Triage','Doctor','Status']}>
      {(rows || []).map((r) => (
        <Row key={r.id} cells={[
          <span className="font-mono font-semibold">{r.caseId}</span>,
          <span className="font-medium text-slate-800">{r.patient}</span>,
          r.complaint,
          <StatusBadge status={r.triage === 'Red' ? 'Critical' : r.triage === 'Yellow' ? 'Busy' : 'Normal'} />,
          r.doctor,
          <StatusBadge status={r.status} />,
        ]} />
      ))}
    </StaticCard>
  );
}

export function LabView() {
  const [rows] = useReduxPageState('staff', 'StaffStatic.lab', LAB_ROWS);
  return (
    <StaticCard title="Laboratory" subtitle="Sample collection and test status board." icon={FlaskConical} badgeText={`${rows.length} lab orders today (static data)`} headers={['Order ID','Test','Patient','Priority','Status']}>
      {(rows || []).map((r) => (
        <Row key={r.id} cells={[
          <span className="font-mono font-semibold">{r.orderId}</span>,
          <span className="font-medium text-slate-800">{r.test}</span>,
          r.patient,
          <StatusBadge status={r.priority === 'STAT' ? 'Critical' : r.priority === 'Urgent' ? 'Busy' : 'Normal'} />,
          <StatusBadge status={r.status} />,
        ]} />
      ))}
    </StaticCard>
  );
}

export function RadiologyView() {
  const [rows] = useReduxPageState('staff', 'StaffStatic.radiology', RAD_ROWS);
  return (
    <StaticCard title="Radiology / Imaging" subtitle="Imaging schedule and suite assignments." icon={ScanLine} badgeText={`${rows.length} imaging orders today (static data)`} headers={['Order ID','Scan','Patient','Suite','Status']}>
      {(rows || []).map((r) => (
        <Row key={r.id} cells={[
          <span className="font-mono font-semibold">{r.orderId}</span>,
          <span className="font-medium text-slate-800">{r.test}</span>,
          r.patient,
          r.room,
          <StatusBadge status={r.status} />,
        ]} />
      ))}
    </StaticCard>
  );
}

export function BloodBankView() {
  const [rows] = useReduxPageState('staff', 'StaffStatic.bloodBank', BLOOD_ROWS);
  return (
    <StaticCard title="Blood Bank" subtitle="Blood group stock for emergency requests." icon={Droplets} badgeText={`${rows.length} blood groups tracked (static data)`} headers={['Blood Group','Available','Reserved','Stock Level']}>
      {(rows || []).map((r) => (
        <Row key={r.id} cells={[
          <span className="font-mono font-bold">{r.group}</span>,
          <span className={r.available <= 5 ? 'text-rose-600 font-semibold' : ''}>{r.available} units</span>,
          `${r.reserved} units`,
          <StatusBadge status={r.available <= 5 ? 'Critical' : 'Normal'} />,
        ]} />
      ))}
    </StaticCard>
  );
}

export function HelpdeskView() {
  const [rows] = useReduxPageState('staff', 'StaffStatic.helpdesk', HELPDESK_ROWS);
  return (
    <StaticCard title="Helpdesk & Support" subtitle="Support tickets raised by departments." icon={Headset} badgeText={`${rows.length} tickets in view (static data)`} headers={['Ticket ID','Subject','Category','Priority','Status']}>
      {(rows || []).map((r) => (
        <Row key={r.id} cells={[
          <span className="font-mono font-semibold">{r.ticketId}</span>,
          <span className="font-medium text-slate-800">{r.subject}</span>,
          r.category,
          <StatusBadge status={r.priority === 'High' ? 'Busy' : r.priority === 'Medium' ? 'Waiting' : 'Normal'} />,
          <StatusBadge status={r.status} />,
        ]} />
      ))}
    </StaticCard>
  );
}

export function NursingView() {
  const [rows] = useReduxPageState('staff', 'StaffStatic.nursing', NURSING_ROWS);
  return (
    <StaticCard title="Nursing Management" subtitle="Active ward nursing rosters and shift allocations." icon={HeartPulse} badgeText={`${rows.length} nursing shifts in view (static data)`} headers={['Ward / Unit','Assigned Nurse','Shift Window','Workload','Status']}>
      {(rows || []).map((r) => (
        <Row key={r.id} cells={[
          <span className="font-semibold text-slate-800">{r.ward}</span>,
          r.nurse,
          r.shift,
          r.patients,
          <StatusBadge status={r.status === 'On Duty' ? 'Normal' : 'Waiting'} />,
        ]} />
      ))}
    </StaticCard>
  );
}

export function DischargeView() {
  const [rows] = useReduxPageState('staff', 'StaffStatic.discharge', DISCHARGE_ROWS);
  return (
    <StaticCard title="Discharge Management" subtitle="Discharge clearances, billing sign-off and bed handover queue." icon={ClipboardCheck} badgeText={`${rows.length} discharge cases (static data)`} headers={['Discharge ID','Patient','Ward / Bed','Doctor','Billing','Readiness']}>
      {(rows || []).map((r) => (
        <Row key={r.id} cells={[
          <span className="font-mono font-semibold">{r.caseId}</span>,
          <span className="font-medium text-slate-800">{r.patient}</span>,
          r.wardBed,
          r.doctor,
          r.billing,
          <StatusBadge status={r.status} />,
        ]} />
      ))}
    </StaticCard>
  );
}
