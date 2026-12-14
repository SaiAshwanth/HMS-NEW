import React from 'react';
import { usePatient } from '../context/PatientContext';
import { useReduxPageState } from '../../../redux/moduleState.js';
import { FlaskConical, ScanLine, ShieldCheck, UtensilsCrossed, Ambulance } from 'lucide-react';

// Static (dummy-data) Patient modules from the requirements flowchart:
// Lab & Radiology Reports, Insurance/TPA, Diet & Nutrition, Ambulance.
// Appointment / prescription / billing / profile data stays API-driven in
// PatientContext — these lists are Redux page state (patient slice) seeded
// below until the backend provides patient-scoped endpoints.

const PRIMARY = '#0D9488';
const ff = "'Plus Jakarta Sans', system-ui, sans-serif";

const LAB_REPORTS = [
  { id: 'rep-1', title: 'Complete Blood Count (CBC)', date: '08 Dec 2025', doctor: 'Dr. Ananya Rao', status: 'Ready', highlights: 'All parameters within normal range' },
  { id: 'rep-2', title: 'HbA1c — Diabetes Screening', date: '05 Dec 2025', doctor: 'Dr. Vikram Mehta', status: 'Ready', highlights: '6.8% — follow-up advised' },
  { id: 'rep-3', title: 'Lipid Profile', date: 'Pending', doctor: 'Dr. Ananya Rao', status: 'Processing', highlights: 'Fasting sample received, analysis in progress' },
];

const RAD_REPORTS = [
  { id: 'rad-1', title: 'Chest X-Ray AP', date: '08 Dec 2025', doctor: 'Dr. Ananya Rao', status: 'Ready', highlights: 'No acute abnormality seen' },
  { id: 'rad-2', title: 'USG Whole Abdomen', date: '07 Dec 2025', doctor: 'Dr. Kavitha Nair', status: 'Ready', highlights: 'Mild fatty liver (Grade I)' },
  { id: 'rad-3', title: 'MRI Brain (Plain)', date: 'Scheduled — Tomorrow 09:00 AM', doctor: 'Dr. Kavitha Nair', status: 'Scheduled', highlights: 'Report will appear after the scan' },
];

const INSURANCE_ROWS = [
  { id: 'ins-1', insurer: 'Star Health', policyNo: 'P-884210', claimId: 'CLM-901', amount: 45600, status: 'Submitted' },
  { id: 'ins-2', insurer: 'ICICI Lombard', policyNo: 'P-772310', claimId: 'CLM-902', amount: 12800, status: 'Approved' },
];

const DIET_ROWS = [
  { id: 'diet-1', meal: 'Breakfast', plan: 'Oats porridge, boiled egg, skimmed milk', calories: '420 kcal', note: 'Low GI — good for blood sugar control' },
  { id: 'diet-2', meal: 'Lunch', plan: 'Brown rice, dal, mixed vegetables, curd', calories: '650 kcal', note: 'High fibre, balanced protein' },
  { id: 'diet-3', meal: 'Evening Snack', plan: 'Roasted makhana + green tea', calories: '150 kcal', note: 'Avoid packaged snacks' },
  { id: 'diet-4', meal: 'Dinner', plan: 'Vegetable khichdi, grilled paneer salad', calories: '540 kcal', note: 'Light dinner aids digestion' },
];

const AMBULANCE_ROWS = [
  { id: 'amb-1', service: 'Emergency Ambulance — 108 style dispatch', coverage: 'Within city limits', eta: '8–12 mins', contact: 'Hospital Ambulance Desk: 040-4567 8900', status: 'Available 24×7' },
  { id: 'amb-2', service: 'Patient Pickup & Drop', coverage: 'Scheduled appointments', eta: 'Book 2 hours ahead', contact: 'Via Staff Desk / Helpdesk', status: 'Available' },
];

function ModuleShell({ title, subtitle, icon: Icon, children }) {
  return (
    <div style={{ fontFamily: ff }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 800, color: '#0F172A', margin: 0 }}>{title}</h1>
          <p style={{ fontSize: 12, color: '#64748B', marginTop: 4 }}>{subtitle}</p>
        </div>
        <span style={{ fontSize: 10, fontWeight: 700, padding: '4px 10px', borderRadius: 999, background: '#FFFBEB', color: '#B45309', border: '1px solid #FDE68A' }}>
          Static demo data — API pending
        </span>
      </div>
      {children}
    </div>
  );
}

const cardStyle = {
  background: '#fff', border: '1px solid #E2E8F0', borderRadius: 14, padding: 16,
  boxShadow: '0 1px 2px rgba(15,23,42,0.04)',
};

const statusPill = (status) => {
  const ready = status === 'Ready' || status === 'Approved' || status === 'Available 24×7' || status === 'Available';
  const pending = status === 'Processing' || status === 'Scheduled' || status === 'Submitted';
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      width: 'max-content', minWidth: 82, height: 28, padding: '0 10px',
      borderRadius: 999, whiteSpace: 'nowrap', boxSizing: 'border-box', flexShrink: 0,
      fontSize: 11, lineHeight: 1, fontWeight: 700,
      background: ready ? '#ECFDF5' : pending ? '#FFFBEB' : '#F1F5F9',
      color: ready ? '#047857' : pending ? '#B45309' : '#475569',
      border: `1px solid ${ready ? '#A7F3D0' : pending ? '#FDE68A' : '#E2E8F0'}`,
    }}>{status}</span>
  );
};

function ReportList({ rows }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {rows.map((r) => (
        <div key={r.id} style={{ ...cardStyle, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>{r.title}</div>
            <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>{r.date} · {r.doctor}</div>
            <div style={{ fontSize: 12, color: '#475569', marginTop: 6 }}>{r.highlights}</div>
          </div>
          {statusPill(r.status)}
        </div>
      ))}
    </div>
  );
}

export const PatientLabReports = () => {
  const [rows] = useReduxPageState('patient', 'PatientStatic.labReports', LAB_REPORTS);
  return (
    <ModuleShell title="Laboratory Reports" subtitle="Blood tests, pathology and clinical chemistry reports." icon={FlaskConical}>
      <ReportList rows={rows || []} />
    </ModuleShell>
  );
};

export const PatientRadiologyReports = () => {
  const [rows] = useReduxPageState('patient', 'PatientStatic.radiologyReports', RAD_REPORTS);
  return (
    <ModuleShell title="Radiology & Imaging Reports" subtitle="X-Ray, CT, MRI and ultrasound findings." icon={ScanLine}>
      <ReportList rows={rows || []} />
    </ModuleShell>
  );
};

export const PatientInsurance = () => {
  const [rows] = useReduxPageState('patient', 'PatientStatic.insurance', INSURANCE_ROWS);
  return (
    <ModuleShell title="Insurance / TPA" subtitle="Your policies and claim status with insurers." icon={ShieldCheck}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {(rows || []).map((r) => (
          <div key={r.id} style={{ ...cardStyle, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>{r.insurer}</div>
              <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>Policy {r.policyNo} · Claim {r.claimId}</div>
              <div style={{ fontSize: 12, color: '#475569', marginTop: 6 }}>Claimed ₹{r.amount.toLocaleString('en-IN')}</div>
            </div>
            {statusPill(r.status)}
          </div>
        ))}
      </div>
    </ModuleShell>
  );
};

export const PatientDiet = () => {
  const [rows] = useReduxPageState('patient', 'PatientStatic.diet', DIET_ROWS);
  return (
    <ModuleShell title="Diet & Nutrition Plan" subtitle="Doctor-suggested daily meal plan for your condition." icon={UtensilsCrossed}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
        {(rows || []).map((r) => (
          <div key={r.id} style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 13, fontWeight: 800, color: PRIMARY }}>{r.meal}</span>
              <span style={{ fontSize: 11, fontWeight: 700, color: '#64748B', background: '#F1F5F9', padding: '2px 8px', borderRadius: 999 }}>{r.calories}</span>
            </div>
            <p style={{ fontSize: 13, color: '#0F172A', marginTop: 8, lineHeight: 1.5 }}>{r.plan}</p>
            <p style={{ fontSize: 11, color: '#94A3B8', marginTop: 6 }}>{r.note}</p>
          </div>
        ))}
      </div>
    </ModuleShell>
  );
};

export const PatientAmbulance = () => {
  const [rows] = useReduxPageState('patient', 'PatientStatic.ambulance', AMBULANCE_ROWS);
  const { setActiveTab } = usePatient();
  return (
    <ModuleShell title="Ambulance Services" subtitle="Emergency transport and appointment pickup options." icon={Ambulance}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {(rows || []).map((r) => (
          <div key={r.id} style={{ ...cardStyle, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>{r.service}</div>
              <div style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>{r.coverage} · ETA {r.eta}</div>
              <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>{r.contact}</div>
            </div>
            {statusPill(r.status)}
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setActiveTab('book')}
        style={{
          marginTop: 16, padding: '10px 18px', borderRadius: 10, border: 'none', cursor: 'pointer',
          background: PRIMARY, color: '#fff', fontSize: 13, fontWeight: 700, fontFamily: ff,
        }}
      >
        Book Appointment with Pickup
      </button>
    </ModuleShell>
  );
};
