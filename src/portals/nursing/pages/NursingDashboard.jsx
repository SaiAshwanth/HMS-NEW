import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  HeartPulse,
  Pill,
  BedDouble,
  ClipboardCheck,
  ArrowLeftRight,
  LogOut,
  Home,
  Menu,
  X,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Plus,
  Search,
} from 'lucide-react';
import { useAuth } from '../../../features/auth/hooks/useAuth';
import { useReduxPageState } from '../../../redux/moduleState.js';
import { getUserDisplayName, formatRoleLabel } from '../../../utils/format.jsx';

const INITIAL_WARD_PATIENTS = [
  {
    id: 'np-1',
    uhid: 'MRN-2026-1042',
    name: 'Priya Sharma',
    wardBed: 'Ward A · Bed 04',
    doctor: 'Dr. Ananya Rao',
    diagnosis: 'Post-Viral Febrile Observation',
    vitals: { bp: '118/76', pulse: '78 bpm', spo2: '99%', temp: '98.6°F' },
    acuity: 'Stable',
    lastChecked: '08:30 AM',
  },
  {
    id: 'np-2',
    uhid: 'MRN-2026-1087',
    name: 'Ramesh Kumar',
    wardBed: 'ICU · Bed 02',
    doctor: 'Dr. Vikram Mehta',
    diagnosis: 'Acute Coronary Syndrome Observation',
    vitals: { bp: '142/88', pulse: '94 bpm', spo2: '96%', temp: '98.9°F' },
    acuity: 'Critical',
    lastChecked: '09:05 AM',
  },
  {
    id: 'np-3',
    uhid: 'MRN-2026-1119',
    name: 'Arjun Singh',
    wardBed: 'Ward B · Bed 12',
    doctor: 'Dr. Kavitha Nair',
    diagnosis: 'Post-Op Left Forearm ORIF',
    vitals: { bp: '124/80', pulse: '82 bpm', spo2: '98%', temp: '98.4°F' },
    acuity: 'Recovering',
    lastChecked: '08:45 AM',
  },
];

const INITIAL_MAR = [
  { id: 'mar-1', patient: 'Ramesh Kumar', wardBed: 'ICU · Bed 02', drug: 'Aspirin 75 mg PO', dueTime: '09:00 AM', route: 'Oral', status: 'Pending' },
  { id: 'mar-2', patient: 'Ramesh Kumar', wardBed: 'ICU · Bed 02', drug: 'Atorvastatin 40 mg PO', dueTime: '09:00 AM', route: 'Oral', status: 'Administered' },
  { id: 'mar-3', patient: 'Arjun Singh', wardBed: 'Ward B · Bed 12', drug: 'Cefuroxime 1.5 g IV', dueTime: '10:00 AM', route: 'IV', status: 'Pending' },
  { id: 'mar-4', patient: 'Priya Sharma', wardBed: 'Ward A · Bed 04', drug: 'Paracetamol 650 mg PO', dueTime: '08:00 AM', route: 'Oral', status: 'Administered' },
];

const INITIAL_CARE_TASKS = [
  { id: 'nt-1', title: 'Hourly SpO2 & ECG Lead Check', patient: 'Ramesh Kumar (ICU · Bed 02)', priority: 'High', due: '09:30 AM', done: false },
  { id: 'nt-2', title: 'Surgical Dressing Inspection & Neurovascular Check', patient: 'Arjun Singh (Ward B · Bed 12)', priority: 'Medium', due: '10:30 AM', done: false },
  { id: 'nt-3', title: 'Morning Intake/Output Charting', patient: 'Priya Sharma (Ward A · Bed 04)', priority: 'Routine', due: '08:30 AM', done: true },
];

const INITIAL_DISCHARGE_PREP = [
  { id: 'nd-1', dischargeId: 'DIS-801', patient: 'Arjun Singh', wardBed: 'Ward B · Bed 12', ivRemoved: true, medsExplained: false, summaryHanded: false, status: 'In Progress' },
  { id: 'nd-2', dischargeId: 'DIS-802', patient: 'Priya Sharma', wardBed: 'Ward A · Bed 04', ivRemoved: false, medsExplained: false, summaryHanded: false, status: 'Pending' },
];

const INITIAL_HANDOVERS = [
  { id: 'ho-1', shift: 'Night → Morning', from: 'Sister Grace Mathew', to: 'Sister Divya Thomas', note: 'ICU Bed 02 (Ramesh Kumar) had mild BP spike at 06:15 AM; cardiology notified.', time: '07:05 AM' },
];

const NAV_ITEMS = [
  { id: 'overview', label: 'Nursing Station', icon: LayoutDashboard },
  { id: 'vitals', label: 'Vitals & Rounds', icon: HeartPulse },
  { id: 'mar', label: 'Medication (MAR)', icon: Pill },
  { id: 'tasks', label: 'Care Tasks', icon: BedDouble },
  { id: 'discharge', label: 'Discharge Prep', icon: ClipboardCheck },
  { id: 'handover', label: 'Shift Handover', icon: ArrowLeftRight },
];

const statusBadge = (status) => {
  const s = String(status || '').toLowerCase();
  const cls =
    s === 'critical' || s === 'high'
      ? 'bg-rose-50 text-rose-700 border-rose-200'
      : s === 'administered' || s === 'stable' || s === 'ready' || s === 'done'
        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
        : s === 'pending' || s === 'in progress' || s === 'medium'
          ? 'bg-amber-50 text-amber-700 border-amber-200'
          : 'bg-sky-50 text-sky-700 border-sky-200';
  return <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${cls}`}>{status}</span>;
};

export const NursingDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useReduxPageState('staff', 'NursingPortal.activeTab', 'overview');
  const [patients, setPatients] = useReduxPageState('staff', 'NursingPortal.patients', INITIAL_WARD_PATIENTS);
  const [marList, setMarList] = useReduxPageState('staff', 'NursingPortal.mar', INITIAL_MAR);
  const [tasks, setTasks] = useReduxPageState('staff', 'NursingPortal.tasks', INITIAL_CARE_TASKS);
  const [discharges, setDischarges] = useReduxPageState('staff', 'NursingPortal.discharges', INITIAL_DISCHARGE_PREP);
  const [handovers, setHandovers] = useReduxPageState('staff', 'NursingPortal.handovers', INITIAL_HANDOVERS);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [vitalsTarget, setVitalsTarget] = useState(null);
  const [vitalsForm, setVitalsForm] = useState({ bp: '', pulse: '', spo2: '', temp: '' });
  const [handoverNote, setHandoverNote] = useState('');

  const displayName = getUserDisplayName(user) || 'Duty Nurse';
  const displayRole = formatRoleLabel(user?.role || 'nursing');

  const pendingMarCount = (marList || []).filter((m) => m.status !== 'Administered').length;
  const openTasksCount = (tasks || []).filter((t) => !t.done).length;
  const criticalCount = (patients || []).filter((p) => p.acuity === 'Critical').length;

  const filteredPatients = (patients || []).filter((p) => {
    const q = searchQuery.toLowerCase().trim();
    return (
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.wardBed.toLowerCase().includes(q) ||
      p.uhid.toLowerCase().includes(q)
    );
  });

  const handleOpenVitals = (patient) => {
    setVitalsTarget(patient);
    setVitalsForm({ ...patient.vitals });
  };

  const handleSaveVitals = (e) => {
    e.preventDefault();
    if (!vitalsTarget) return;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setPatients((prev) =>
      (prev || []).map((p) =>
        p.id === vitalsTarget.id ? { ...p, vitals: { ...vitalsForm }, lastChecked: now } : p
      )
    );
    setVitalsTarget(null);
  };

  const toggleMarStatus = (id) => {
    setMarList((prev) =>
      (prev || []).map((m) =>
        m.id === id ? { ...m, status: m.status === 'Administered' ? 'Pending' : 'Administered' } : m
      )
    );
  };

  const toggleTask = (id) => {
    setTasks((prev) => (prev || []).map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const toggleDischargeCheck = (id, field) => {
    setDischarges((prev) =>
      (prev || []).map((d) => {
        if (d.id !== id) return d;
        const updated = { ...d, [field]: !d[field] };
        const allDone = updated.ivRemoved && updated.medsExplained && updated.summaryHanded;
        return { ...updated, status: allDone ? 'Ready' : 'In Progress' };
      })
    );
  };

  const handleAddHandover = (e) => {
    e.preventDefault();
    if (!handoverNote.trim()) return;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setHandovers((prev) => [
      {
        id: `ho-${Date.now()}`,
        shift: 'Morning → Evening',
        from: displayName,
        to: 'Oncoming Duty Nurse',
        note: handoverNote.trim(),
        time: now,
      },
      ...(prev || []),
    ]);
    setHandoverNote('');
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      <div className="p-5 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-teal-700 text-white flex items-center justify-center shadow-sm">
            <HeartPulse className="w-5 h-5" />
          </div>
          <div>
            <div className="font-extrabold text-sm text-slate-900 tracking-tight">LUNAR NURSING</div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-teal-700 font-bold">Ward Workstation</div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobileOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                active ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </span>
              {item.id === 'mar' && pendingMarCount > 0 && (
                <span className={`text-[10px] px-2 py-0.5 rounded-full ${active ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-800'}`}>
                  {pendingMarCount}
                </span>
              )}
              {item.id === 'tasks' && openTasksCount > 0 && (
                <span className={`text-[10px] px-2 py-0.5 rounded-full ${active ? 'bg-white/20 text-white' : 'bg-teal-100 text-teal-800'}`}>
                  {openTasksCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-100 space-y-1">
        <Link
          to="/"
          className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
        >
          <Home className="w-4 h-4" />
          <span>Hospital Website</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50 rounded-xl cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">{sidebarContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/50" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full">{sidebarContent}</aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-sm sm:text-base font-extrabold text-slate-900">Nursing & Inpatient Care Portal</h1>
              <p className="text-[11px] text-slate-500">Logged in as {displayName} ({displayRole})</p>
            </div>
          </div>
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
            Static demo data — API pending
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-6">
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                  <div className="text-xs font-semibold text-slate-500">Assigned Inpatients</div>
                  <div className="text-2xl font-extrabold text-slate-900 mt-1">{(patients || []).length}</div>
                  <div className="text-[11px] text-rose-600 font-semibold mt-1">{criticalCount} critical acuity</div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                  <div className="text-xs font-semibold text-slate-500">Pending Meds (MAR)</div>
                  <div className="text-2xl font-extrabold text-amber-700 mt-1">{pendingMarCount}</div>
                  <div className="text-[11px] text-slate-500 mt-1">Scheduled doses due</div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                  <div className="text-xs font-semibold text-slate-500">Open Nursing Tasks</div>
                  <div className="text-2xl font-extrabold text-teal-700 mt-1">{openTasksCount}</div>
                  <div className="text-[11px] text-slate-500 mt-1">Ward care checklist</div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                  <div className="text-xs font-semibold text-slate-500">Discharge Queue</div>
                  <div className="text-2xl font-extrabold text-slate-900 mt-1">{(discharges || []).length}</div>
                  <div className="text-[11px] text-slate-500 mt-1">Patients awaiting clearance</div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="text-base font-bold text-slate-900">Active Ward Patients & Latest Vitals</h2>
                  <div className="relative w-full sm:w-64">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search patient or bed..."
                      className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                    />
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[700px] text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
                        <th className="py-2.5 px-3">Patient</th>
                        <th className="py-2.5 px-3">Bed</th>
                        <th className="py-2.5 px-3">BP / Pulse</th>
                        <th className="py-2.5 px-3">SpO2 / Temp</th>
                        <th className="py-2.5 px-3">Acuity</th>
                        <th className="py-2.5 px-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredPatients.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50">
                          <td className="py-3 px-3">
                            <div className="font-bold text-slate-900">{p.name}</div>
                            <div className="text-[10px] font-mono text-slate-400">{p.uhid} · {p.doctor}</div>
                          </td>
                          <td className="py-3 px-3 font-medium">{p.wardBed}</td>
                          <td className="py-3 px-3 font-mono">{p.vitals.bp} · {p.vitals.pulse}</td>
                          <td className="py-3 px-3 font-mono">{p.vitals.spo2} · {p.vitals.temp}</td>
                          <td className="py-3 px-3">{statusBadge(p.acuity)}</td>
                          <td className="py-3 px-3 text-right">
                            <button
                              type="button"
                              onClick={() => handleOpenVitals(p)}
                              className="px-3 py-1 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-semibold cursor-pointer"
                            >
                              Log Vitals
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeTab === 'vitals' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(patients || []).map((p) => (
                <div key={p.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{p.name}</h3>
                      <p className="text-xs text-slate-500">{p.wardBed} · {p.doctor}</p>
                    </div>
                    {statusBadge(p.acuity)}
                  </div>
                  <p className="text-xs text-slate-600">{p.diagnosis}</p>
                  <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-xl border border-slate-100 font-mono">
                    <div>BP: <strong>{p.vitals.bp}</strong></div>
                    <div>Pulse: <strong>{p.vitals.pulse}</strong></div>
                    <div>SpO2: <strong>{p.vitals.spo2}</strong></div>
                    <div>Temp: <strong>{p.vitals.temp}</strong></div>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-slate-400">Checked: {p.lastChecked}</span>
                    <button
                      type="button"
                      onClick={() => handleOpenVitals(p)}
                      className="px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold cursor-pointer"
                    >
                      Update Vitals
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'mar' && (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="p-5 border-b border-slate-100">
                <h2 className="text-base font-bold text-slate-900">Medication Administration Record (MAR)</h2>
                <p className="text-xs text-slate-500 mt-0.5">Verify patient, dose, route and time before marking administered.</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[650px]">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                      <th className="py-3 px-4">Patient</th>
                      <th className="py-3 px-4">Bed</th>
                      <th className="py-3 px-4">Medication</th>
                      <th className="py-3 px-4">Due</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(marList || []).map((m) => (
                      <tr key={m.id} className="hover:bg-slate-50">
                        <td className="py-3 px-4 font-bold text-slate-900">{m.patient}</td>
                        <td className="py-3 px-4 text-slate-600">{m.wardBed}</td>
                        <td className="py-3 px-4 font-semibold text-teal-800">{m.drug}</td>
                        <td className="py-3 px-4 font-mono">{m.dueTime}</td>
                        <td className="py-3 px-4">{statusBadge(m.status)}</td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => toggleMarStatus(m.id)}
                            className={`px-3 py-1 rounded-lg font-bold cursor-pointer ${
                              m.status === 'Administered'
                                ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                : 'bg-teal-700 text-white hover:bg-teal-800'
                            }`}
                          >
                            {m.status === 'Administered' ? 'Undo' : 'Mark Given'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'tasks' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <h2 className="text-base font-bold text-slate-900">Nursing Care Tasks</h2>
              {(tasks || []).map((t) => (
                <label
                  key={t.id}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={t.done}
                      onChange={() => toggleTask(t.id)}
                      className="w-4 h-4 accent-teal-700"
                    />
                    <div>
                      <div className={`text-sm font-semibold ${t.done ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                        {t.title}
                      </div>
                      <div className="text-xs text-slate-500">{t.patient} · Due {t.due}</div>
                    </div>
                  </div>
                  {statusBadge(t.done ? 'Done' : t.priority)}
                </label>
              ))}
            </div>
          )}

          {activeTab === 'discharge' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">Nursing Discharge Readiness Checklist</h2>
                <p className="text-xs text-slate-500">Complete bedside nursing checks prior to bed release.</p>
              </div>
              <div className="space-y-3">
                {(discharges || []).map((d) => (
                  <div key={d.id} className="p-4 rounded-xl border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="font-mono text-xs font-bold text-teal-700 mr-2">{d.dischargeId}</span>
                        <span className="text-sm font-bold text-slate-900">{d.patient}</span>
                        <span className="text-xs text-slate-500 ml-2">({d.wardBed})</span>
                      </div>
                      {statusBadge(d.status)}
                    </div>
                    <div className="flex flex-wrap gap-4 text-xs">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={d.ivRemoved} onChange={() => toggleDischargeCheck(d.id, 'ivRemoved')} className="accent-teal-700" />
                        <span>IV Cannula / Lines Removed</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={d.medsExplained} onChange={() => toggleDischargeCheck(d.id, 'medsExplained')} className="accent-teal-700" />
                        <span>Discharge Medications Explained</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={d.summaryHanded} onChange={() => toggleDischargeCheck(d.id, 'summaryHanded')} className="accent-teal-700" />
                        <span>Signed Summary Handed Over</span>
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'handover' && (
            <div className="space-y-4">
              <form onSubmit={handleAddHandover} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                <h2 className="text-base font-bold text-slate-900">Log Shift Handover Note</h2>
                <textarea
                  rows={3}
                  value={handoverNote}
                  onChange={(e) => setHandoverNote(e.target.value)}
                  placeholder="Enter patient status updates, pending labs, or critical alerts for the next shift..."
                  className="w-full p-3 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Handover Entry</span>
                </button>
              </form>
              <div className="space-y-3">
                {(handovers || []).map((h) => (
                  <div key={h.id} className="bg-white rounded-2xl border border-slate-200 p-4">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-teal-800">{h.shift}</span>
                      <span className="font-mono text-slate-400">{h.time}</span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">{h.note}</p>
                    <div className="text-[11px] text-slate-400 mt-2">From {h.from} → {h.to}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      {vitalsTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form onSubmit={handleSaveVitals} className="bg-white rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Record Vitals — {vitalsTarget.name}</h3>
              <button type="button" onClick={() => setVitalsTarget(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">BP (mmHg)</label>
                <input value={vitalsForm.bp} onChange={(e) => setVitalsForm({ ...vitalsForm, bp: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" required />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Pulse</label>
                <input value={vitalsForm.pulse} onChange={(e) => setVitalsForm({ ...vitalsForm, pulse: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" required />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">SpO2</label>
                <input value={vitalsForm.spo2} onChange={(e) => setVitalsForm({ ...vitalsForm, spo2: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" required />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">Temp</label>
                <input value={vitalsForm.temp} onChange={(e) => setVitalsForm({ ...vitalsForm, temp: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" required />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setVitalsTarget(null)} className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
              <button type="submit" className="px-4 py-1.5 text-xs font-bold bg-teal-700 hover:bg-teal-800 text-white rounded-lg cursor-pointer">Save Vitals</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default NursingDashboard;
