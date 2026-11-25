import React, { useEffect, useMemo, useRef, useState } from 'react';
import { formatPersonName, formatDoctorDisplayName } from '../../../utils/format.jsx';
import { createPortal } from 'react-dom';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  ClipboardCheck, PackageCheck, PauseCircle, PlayCircle, Printer, MoreHorizontal, Ban, AlertTriangle,
  FileText, User, Stethoscope, Pill, History as HistoryIcon,
} from 'lucide-react';
import { usePharmacyStore } from '../store/pharmacyStore';
import { useToast } from '../components/Toast';
import { Drawer, ConfirmDialog } from '../components/Overlay';
import { PatientReports, countPatientReports } from '../components/PatientReports';
import { PageHeader, SearchInput, Select, Table, THead, Th, Tr, Td, StatusBadge, EmptyState, Button, FilterChip, PackOnlyBadge } from '../components/PharmacyUI';
import { formatDate, daysUntil } from '../utils/date';
import { cn } from '../../../utils/cn';
import { printPrescription } from '../utils/print';

const STATUSES = ['New', 'Pending Review', 'Partially Dispensed', 'Dispensed', 'Cancelled', 'On Hold'];
const PRIORITIES = ['Emergency', 'Normal', 'Low'];
// A prescription without a priority (e.g. from the doctor) counts as Normal until the pharmacist changes it.
const priorityOf = (rx) => rx.priority || 'Normal';
const DATE_RANGES = ['All', 'Today', '7 Days', '30 Days'];
const NOT_DISPENSABLE = ['Dispensed', 'Cancelled', 'On Hold'];

// ---------------------------------------------------------------------------
// Small presentational pieces
// ---------------------------------------------------------------------------

// Normal / Low priority read as plain text so Emergency stands out.
const Priority = ({ priority }) =>
  priority === 'Emergency' ? (
    <StatusBadge status={priority} />
  ) : (
    <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 whitespace-nowrap">{priority} priority</span>
  );

// Priority dropdown while the prescription is still waiting (Emergency in red);
// finished ones (Dispensed / Cancelled) just show it, since priority no longer matters.
const PriorityPicker = ({ rx, onChange }) =>
  ['Dispensed', 'Cancelled'].includes(rx.status) ? (
    <Priority priority={priorityOf(rx)} />
  ) : (
    <select
      value={priorityOf(rx)}
      onChange={(e) => onChange(rx.id, e.target.value)}
      onClick={(e) => e.stopPropagation()}
      aria-label={`Priority of ${rx.id}`}
      className={cn(
        'text-[11px] font-semibold uppercase tracking-wide rounded-md border px-1.5 py-1 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/50',
        priorityOf(rx) === 'Emergency' ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-slate-200 bg-white text-slate-600'
      )}
    >
      {PRIORITIES.map((p) => <option key={p} value={p}>{p} priority</option>)}
    </select>
  );

const SectionLabel = ({ icon: Icon, children, right }) => (
  <div className="flex items-center justify-between mb-2.5">
    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
      {Icon && <Icon className="w-3.5 h-3.5" />}
      {children}
    </div>
    {right}
  </div>
);

const KV = ({ label, children }) => (
  <div className="min-w-0">
    <dt className="text-[11px] font-medium text-slate-500">{label}</dt>
    <dd className="text-sm text-slate-900 mt-0.5">{children}</dd>
  </div>
);

// Row "more" menu: same actions and rules as before, rendered in a portal so
// the table's scroll container never clips it.
const RowMenu = ({ rx, onReview, onHold, onResume, onPrint, onCancel }) => {
  const [pos, setPos] = useState(null);
  const btnRef = useRef(null);
  const menuRef = useRef(null);
  const onHoldStatus = rx.status === 'On Hold';
  const canReview = rx.status === 'New';
  const canHold = !['Dispensed', 'Cancelled', 'On Hold'].includes(rx.status);
  const canCancel = !['Dispensed', 'Cancelled'].includes(rx.status);

  const place = () => {
    const r = btnRef.current.getBoundingClientRect();
    const height = 4 * 38 + 12;
    const top = r.bottom + 4 + height > window.innerHeight ? r.top - 4 - height : r.bottom + 4;
    setPos({ top, right: window.innerWidth - r.right });
  };

  const open = !!pos;
  useEffect(() => {
    if (!open) return undefined;
    const close = () => setPos(null);
    const onDown = (e) => {
      if (!menuRef.current?.contains(e.target) && !btnRef.current?.contains(e.target)) close();
    };
    const onKey = (e) => e.key === 'Escape' && close();
    document.addEventListener('mousedown', onDown);
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', close);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', close);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const run = (fn) => () => { setPos(null); fn(); };
  const item = 'w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-left disabled:opacity-40 disabled:cursor-not-allowed';

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        onClick={() => (pos ? setPos(null) : place())}
        aria-label="More actions"
        title="More actions"
        aria-haspopup="menu"
        aria-expanded={open}
        className={cn('inline-flex items-center justify-center w-8 h-8 rounded-md text-slate-500 hover:text-slate-800 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/40', open && 'bg-slate-100 text-slate-800')}
      >
        <MoreHorizontal className="w-4 h-4" />
      </button>
      {open &&
        createPortal(
          <div ref={menuRef} role="menu" style={{ position: 'fixed', top: pos.top, right: pos.right }} className="z-[60] w-52 bg-white rounded-lg border border-slate-200 shadow-lg py-1.5">
            <button role="menuitem" disabled={!canReview} onClick={run(onReview)} className={cn(item, 'text-slate-700 hover:bg-slate-50')}>
              <ClipboardCheck className="w-4 h-4 text-slate-400" /> Mark Reviewed
            </button>
            {onHoldStatus ? (
              <button role="menuitem" onClick={run(onResume)} className={cn(item, 'font-semibold text-teal-700 hover:bg-teal-50')}>
                <PlayCircle className="w-4 h-4" /> Resume
              </button>
            ) : (
              <button role="menuitem" disabled={!canHold} onClick={run(onHold)} className={cn(item, 'text-slate-700 hover:bg-slate-50')}>
                <PauseCircle className="w-4 h-4 text-slate-400" /> Hold
              </button>
            )}
            <button role="menuitem" onClick={run(onPrint)} className={cn(item, 'text-slate-700 hover:bg-slate-50')}>
              <Printer className="w-4 h-4 text-slate-400" /> Print
            </button>
            <div className="my-1 border-t border-slate-100" />
            <button role="menuitem" disabled={!canCancel} onClick={run(onCancel)} className={cn(item, 'text-rose-600 hover:bg-rose-50')}>
              <Ban className="w-4 h-4" /> Cancel Prescription
            </button>
          </div>,
          document.body
        )}
    </>
  );
};

const RowActions = ({ rx, onView, onDispense, menu }) => {
  const blocked = NOT_DISPENSABLE.includes(rx.status);
  return (
    <div className="flex items-center justify-end gap-0.5">
      <button type="button" onClick={onView} className="px-1.5 py-1.5 rounded-md text-xs font-semibold text-teal-700 hover:bg-teal-50 focus:outline-none focus:ring-2 focus:ring-teal-500/40">
        View
      </button>
      <button
        type="button"
        onClick={onDispense}
        disabled={blocked}
        title={blocked ? `Cannot dispense — prescription is ${rx.status.toLowerCase()}` : 'Dispense this prescription'}
        className="px-1.5 py-1.5 rounded-md text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:text-slate-300 disabled:hover:bg-transparent disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-teal-500/40"
      >
        Dispense
      </button>
      {menu}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Detail drawer tabs
// ---------------------------------------------------------------------------

const PatientCard = ({ rx, patient }) => (
  <div className="rounded-xl border border-slate-200 p-4">
    <SectionLabel icon={User}>Patient</SectionLabel>
    <div className="flex items-start justify-between gap-3">
      <div>
        <div className="text-base font-semibold text-slate-900">{formatPersonName(rx.patientName)}</div>
        <div className="text-xs text-slate-500 mt-0.5">
          <span className="font-mono font-semibold text-slate-700">{rx.patientId}</span>
          {patient && <> · {patient.age} yrs · {patient.gender}</>}
        </div>
      </div>
    </div>
    {patient?.notes && <p className="text-xs text-slate-600 mt-3 leading-relaxed"><span className="font-semibold text-slate-500">Patient note: </span>{patient.notes}</p>}
  </div>
);

// Pack-only dispensing prototype: shows the sealed-pack rule for a prescribed medicine (renders nothing otherwise).
const PackHint = ({ medicineId }) => {
  const medicine = usePharmacyStore((s) => s.medicines.find((m) => m.id === medicineId));
  return <PackOnlyBadge medicine={medicine} showSize className="mt-1" />;
};

const PrescriptionTab = ({ rx, patient }) => (
  <div className="space-y-5">
    <PatientCard rx={rx} patient={patient} />

    <div className="rounded-xl border border-slate-200 p-4">
      <SectionLabel icon={Stethoscope}>Prescription</SectionLabel>
      <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3.5">
        <KV label="Prescription ID"><span className="font-mono font-semibold">{rx.id}</span></KV>
        <KV label="Date">{formatDate(rx.date)}</KV>
        <KV label="Doctor">{rx.doctorName}</KV>
        <KV label="Department">{rx.department}</KV>
        {rx.diagnosis && <div className="col-span-2 sm:col-span-3"><KV label="Diagnosis / Reason">{rx.diagnosis}</KV></div>}
        {rx.notes && <div className="col-span-2 sm:col-span-3"><KV label="Doctor's notes"><span className="text-slate-700">{rx.notes}</span></KV></div>}
      </dl>
    </div>

    <div>
      <SectionLabel icon={Pill} right={<span className="text-xs text-slate-500">{rx.medicines.length} item{rx.medicines.length === 1 ? '' : 's'}</span>}>
        Medicines
      </SectionLabel>
      <ol className="rounded-xl border border-slate-200 divide-y divide-slate-100">
        {rx.medicines.map((m, i) => (
          <li key={i} className="p-4">
            <div className="flex items-baseline justify-between gap-3">
              <div className="font-semibold text-sm text-slate-900">
                <span className="text-slate-400 font-medium mr-1.5">{i + 1}.</span>{m.name}
                <div><PackHint medicineId={m.medicineId} /></div>
              </div>
              <div className="text-xs text-slate-500 whitespace-nowrap">Qty <span className="font-semibold text-slate-800">{m.quantity}</span></div>
            </div>
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 mt-2.5">
              <KV label="Dosage">{m.dosage}</KV>
              <KV label="Frequency">{m.frequency}</KV>
              <KV label="Duration">{m.duration}</KV>
            </dl>
            {m.instructions && (
              <div className="mt-2.5 text-xs text-slate-700 bg-slate-50 rounded-md px-2.5 py-1.5">
                <span className="font-semibold text-slate-500">Instructions: </span>{m.instructions}
              </div>
            )}
          </li>
        ))}
      </ol>
    </div>
  </div>
);

const HistoryTab = ({ rx, patient, prescriptions, onOpen }) => {
  const patientRx = useMemo(
    () => prescriptions.filter((p) => p.patientId === rx.patientId).sort((a, b) => new Date(b.date) - new Date(a.date)),
    [prescriptions, rx.patientId]
  );
  const dispensed = patient?.dispensingHistory || [];

  return (
    <div className="space-y-6">
      <div>
        <SectionLabel icon={FileText}>Prescriptions for this patient</SectionLabel>
        <ul className="rounded-xl border border-slate-200 divide-y divide-slate-100">
          {patientRx.map((p) => {
            const current = p.id === rx.id;
            return (
              <li key={p.id}>
                <button
                  type="button"
                  disabled={current}
                  onClick={() => onOpen(p.id)}
                  className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-slate-50 disabled:hover:bg-transparent disabled:cursor-default"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900">
                      <span className="font-mono">{p.id}</span>
                      {current && <span className="ml-2 text-[10px] font-bold uppercase tracking-wide text-teal-700 bg-teal-50 border border-teal-200 rounded px-1.5 py-0.5 align-middle">Viewing</span>}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 truncate">{formatDate(p.date)} · {p.doctorName} · {p.medicines.length} item{p.medicines.length === 1 ? '' : 's'}</div>
                  </div>
                  <StatusBadge status={p.status} />
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div>
        <SectionLabel icon={HistoryIcon}>Dispensing history</SectionLabel>
        {dispensed.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 px-4 py-6 text-center text-xs text-slate-500">No medicines have been dispensed to this patient yet.</div>
        ) : (
          <ul className="rounded-xl border border-slate-200 divide-y divide-slate-100">
            {dispensed.map((h, i) => (
              <li key={i} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900">{h.medicine}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{h.note ? h.note : `Quantity ${h.qty}`}{h.rxId ? <> · <span className="font-mono">{h.rxId}</span></> : null}</div>
                </div>
                <span className="text-xs text-slate-500 whitespace-nowrap">{formatDate(h.date)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

const DETAIL_TABS = [
  { id: 'prescription', label: 'Prescription' },
  { id: 'reports', label: 'Patient Reports' },
  { id: 'history', label: 'History' },
];

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export const Prescriptions = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const prescriptions = usePharmacyStore((s) => s.prescriptions);
  const patients = usePharmacyStore((s) => s.patients);
  const setPrescriptionStatus = usePharmacyStore((s) => s.setPrescriptionStatus);
  const setPrescriptionPriority = usePharmacyStore((s) => s.setPrescriptionPriority);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(location.state?.status || 'All');
  const [priority, setPriority] = useState('All');
  const [doctor, setDoctor] = useState('All');
  const [department, setDepartment] = useState('All');
  const [dateRange, setDateRange] = useState(location.state?.dateRange || 'All');
  const [activeId, setActiveId] = useState(location.state?.focusId || null);
  const [detailTab, setDetailTab] = useState('prescription');
  const [cancelId, setCancelId] = useState(null);

  const doctors = useMemo(() => ['All', ...new Set(prescriptions.map((p) => p.doctorName))], [prescriptions]);
  const departments = useMemo(() => ['All', ...new Set(prescriptions.map((p) => p.department))], [prescriptions]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return prescriptions.filter((p) => {
      if (q && !`${p.id} ${p.patientName} ${p.patientId}`.toLowerCase().includes(q)) return false;
      if (status !== 'All' && p.status !== status) return false;
      if (priority !== 'All' && priorityOf(p) !== priority) return false;
      if (doctor !== 'All' && p.doctorName !== doctor) return false;
      if (department !== 'All' && p.department !== department) return false;
      if (dateRange !== 'All') {
        // Compare calendar days, so "Today" means today's date (not "since this exact moment").
        const days = { Today: 0, '7 Days': 7, '30 Days': 30 }[dateRange];
        if (-daysUntil(p.date) > days) return false;
      }
      return true;
    });
  }, [prescriptions, search, status, priority, doctor, department, dateRange]);

  const active = prescriptions.find((p) => p.id === activeId) || null;
  const activePatient = active ? patients.find((p) => p.id === active.patientId) : null;
  const reportCount = active ? countPatientReports(active.patientId) : 0;
  const hasAllergy = !!(active && (active.allergyWarning || activePatient?.allergies?.length > 0));

  const activeFilters = [
    status !== 'All' && { key: 'status', label: `Status: ${status}`, clear: () => setStatus('All') },
    priority !== 'All' && { key: 'priority', label: `Priority: ${priority}`, clear: () => setPriority('All') },
    doctor !== 'All' && { key: 'doctor', label: `Doctor: ${doctor}`, clear: () => setDoctor('All') },
    department !== 'All' && { key: 'department', label: `Dept: ${department}`, clear: () => setDepartment('All') },
    dateRange !== 'All' && { key: 'date', label: dateRange, clear: () => setDateRange('All') },
  ].filter(Boolean);

  const openDetails = (id) => { setActiveId(id); setDetailTab('prescription'); };
  const dispense = (id) => navigate(`/portal/pharmacist/dispensing/${id}`);

  // Status changes offer Undo, which restores whatever status the prescription had before.
  const changeStatus = (id, status, message, type = 'info') => {
    const previous = prescriptions.find((p) => p.id === id)?.status;
    setPrescriptionStatus(id, status);
    toast(message, type, previous && { label: 'Undo', onClick: () => setPrescriptionStatus(id, previous) });
  };
  const changePriority = (id, priority) => {
    const rx = prescriptions.find((p) => p.id === id);
    const previous = rx && priorityOf(rx);
    if (previous === priority) return;
    setPrescriptionPriority(id, priority);
    toast(`Prescription ${id} priority set to ${priority}.`, 'info', previous && { label: 'Undo', onClick: () => setPrescriptionPriority(id, previous) });
  };
  const handleReview = (id) => changeStatus(id, 'Pending Review', `Prescription ${id} marked for review.`);
  const handleHold = (id) => changeStatus(id, 'On Hold', `Prescription ${id} placed on hold.`);
  const handleResume = (id) => changeStatus(id, 'Pending Review', `Prescription ${id} resumed and returned to the queue.`, 'success');
  const handlePrint = (id) => {
    const rx = prescriptions.find((p) => p.id === id);
    if (rx) printPrescription(rx, patients.find((p) => p.id === rx.patientId));
  };
  const confirmCancel = () => { changeStatus(cancelId, 'Cancelled', `Prescription ${cancelId} cancelled.`, 'error'); setCancelId(null); };

  const menuFor = (rx) => (
    <RowMenu rx={rx} onReview={() => handleReview(rx.id)} onHold={() => handleHold(rx.id)} onResume={() => handleResume(rx.id)} onPrint={() => handlePrint(rx.id)} onCancel={() => setCancelId(rx.id)} />
  );

  const medicineSummary = (rx) => {
    const first = rx.medicines[0]?.name || '';
    const more = rx.medicines.length - 1;
    return { first, more };
  };

  return (
    <div>
      <PageHeader title="Prescriptions" subtitle="Review prescriptions received from doctors before dispensing" />

      {/* Search + date on one line, the four filters below. */}
      <div className="space-y-2.5 mb-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <SearchInput value={search} onChange={setSearch} placeholder="Search by RX ID, patient name or ID..." className="w-full sm:w-96" />
          <div role="group" aria-label="Date" className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
            {DATE_RANGES.map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={dateRange === d}
                onClick={() => setDateRange(d)}
                className={cn('px-3 py-1.5 text-xs font-semibold rounded-md', dateRange === d ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50')}
              >
                {d === 'All' ? 'All dates' : d}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 w-full sm:w-auto">
            <Select value={status} onChange={setStatus} className="sm:w-44" label="Status" options={[{ value: 'All', label: 'All Statuses' }, ...STATUSES.map((s) => ({ value: s, label: s }))]} />
            <Select value={priority} onChange={setPriority} className="sm:w-40" label="Priority" options={[{ value: 'All', label: 'All Priorities' }, ...PRIORITIES.map((s) => ({ value: s, label: s }))]} />
            <Select value={doctor} onChange={setDoctor} className="sm:w-48" label="Doctor" options={doctors.map((d) => ({ value: d, label: d === 'All' ? 'All Doctors' : d }))} />
            <Select value={department} onChange={setDepartment} className="sm:w-48" label="Department" options={departments.map((d) => ({ value: d, label: d === 'All' ? 'All Departments' : d }))} />
          </div>
          <div className="text-xs text-slate-500" aria-live="polite">
            Showing <span className="font-semibold text-slate-700">{filtered.length}</span> of {prescriptions.length} prescriptions
          </div>
        </div>
      </div>

      {activeFilters.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-4">
          {activeFilters.map((f) => <FilterChip key={f.key} label={f.label} onClear={f.clear} />)}
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState icon={AlertTriangle} title="No prescriptions match your filters" subtitle="Try adjusting search or filter criteria." />
      ) : (
        <>
          {/* Desktop: table */}
          <Table className="xl:block bg-white">
            <THead>
              <Th className="px-3">Prescription</Th>
              <Th className="px-3">Patient</Th>
              <Th className="px-3">Doctor</Th>
              <Th className="px-3">Medicines</Th>
              <Th className="px-3">Status / Priority</Th>
              <Th className="px-3 text-right">Actions</Th>
            </THead>
            <tbody>
              {filtered.map((rx) => {
                const { first, more } = medicineSummary(rx);
                return (
                  <Tr key={rx.id} className={cn(activeId === rx.id && 'bg-teal-50/40')}>
                    <Td className="px-3 align-top">
                      <button type="button" onClick={() => openDetails(rx.id)} className="font-mono font-semibold text-slate-900 hover:text-teal-700 whitespace-nowrap">{rx.id}</button>
                      <div className="text-xs text-slate-500 whitespace-nowrap">{formatDate(rx.date)}</div>
                    </Td>
                    <Td className="px-3 align-top">
                      <div className="font-semibold text-slate-900 whitespace-nowrap">{rx.patientName}</div>
                      <div className="text-xs text-slate-500 font-mono">{rx.patientId}</div>
                    </Td>
                    <Td className="px-3 align-top">
                      <div className="text-slate-800 whitespace-nowrap">{formatDoctorDisplayName(rx.doctorName)}</div>
                      <div className="text-xs text-slate-500">{rx.department}</div>
                    </Td>
                    <Td className="px-3 align-top max-w-[165px]">
                      <div className="text-slate-800 truncate" title={rx.medicines.map((m) => m.name).join(', ')}>{first}</div>
                      <div className="text-xs text-slate-500">{more > 0 ? `+${more} more · ` : ''}{rx.medicines.length} item{rx.medicines.length === 1 ? '' : 's'}</div>
                    </Td>
                    <Td className="px-3 align-top">
                      <div className="flex flex-col items-start gap-1.5">
                        <StatusBadge status={rx.status} />
                        <PriorityPicker rx={rx} onChange={changePriority} />
                      </div>
                    </Td>
                    <Td className="px-3 align-top"><RowActions rx={rx} onView={() => openDetails(rx.id)} onDispense={() => dispense(rx.id)} menu={menuFor(rx)} /></Td>
                  </Tr>
                );
              })}
            </tbody>
          </Table>

          {/* Tablet / mobile: cards */}
          <div className="xl:hidden grid gap-3 md:grid-cols-2">
            {filtered.map((rx) => {
              const { first, more } = medicineSummary(rx);
              return (
                <div key={rx.id} className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-start justify-between gap-3">
                    <button type="button" onClick={() => openDetails(rx.id)} className="text-left min-w-0">
                      <div className="text-[11px] font-mono font-semibold text-slate-500">{rx.id} · {formatDate(rx.date)}</div>
                      <div className="font-semibold text-slate-900 mt-0.5">{formatPersonName(rx.patientName)} <span className="text-xs font-mono font-normal text-slate-500 whitespace-nowrap">{rx.patientId}</span></div>
                    </button>
                    <StatusBadge status={rx.status} />
                  </div>
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-3 mt-3">
                    <KV label="Doctor"><div className="truncate">{formatDoctorDisplayName(rx.doctorName)}</div><div className="text-xs text-slate-500">{rx.department}</div></KV>
                    <KV label="Priority"><PriorityPicker rx={rx} onChange={changePriority} /></KV>
                    <div className="col-span-2"><KV label="Medicines"><span className="truncate">{first}</span>{more > 0 && <span className="text-xs text-slate-500"> +{more} more</span>}</KV></div>
                  </dl>
                  <div className="mt-3 pt-3 border-t border-slate-100">
                    <RowActions rx={rx} onView={() => openDetails(rx.id)} onDispense={() => dispense(rx.id)} menu={menuFor(rx)} />
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      <Drawer
        open={!!active}
        onClose={() => setActiveId(null)}
        width="max-w-2xl"
        title={active ? `Prescription ${active.id}` : ''}
        subtitle={active ? `${formatPersonName(active.patientName)} · ${active.patientId} · ${formatDate(active.date)}` : ''}
        footer={
          active && (
            <>
              <Button variant="ghost" onClick={() => setActiveId(null)}>Close</Button>
              <Button variant="ghost" icon={Printer} onClick={() => handlePrint(active.id)} className="mr-auto order-first">Print</Button>
              {active.status === 'On Hold' ? (
                <Button icon={PlayCircle} onClick={() => handleResume(active.id)}>Resume</Button>
              ) : (
                !['Dispensed', 'Cancelled'].includes(active.status) && (
                  <>
                    <Button variant="secondary" icon={PauseCircle} onClick={() => handleHold(active.id)}>Hold</Button>
                    <Button icon={PackageCheck} onClick={() => dispense(active.id)}>Dispense</Button>
                  </>
                )
              )}
            </>
          )
        }
      >
        {active && (
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <StatusBadge status={active.status} />
              <PriorityPicker rx={active} onChange={changePriority} />
            </div>

            {hasAllergy && (
              <div role="alert" className="flex items-start gap-2.5 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-3 mb-4">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold uppercase tracking-wide text-rose-700">Allergy warning</div>
                  <div className="text-sm text-rose-700 mt-0.5">{active.allergyWarning || `Known allergies: ${activePatient.allergies.join(', ')}`}</div>
                </div>
              </div>
            )}

            <div role="tablist" aria-label="Prescription details" className="grid grid-cols-3 sm:flex sm:gap-1 border-b border-slate-200 mb-5">
              {DETAIL_TABS.map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  type="button"
                  aria-selected={detailTab === t.id}
                  onClick={() => setDetailTab(t.id)}
                  className={cn('px-1.5 sm:px-3.5 py-2.5 text-[13px] sm:text-sm font-semibold text-center border-b-2 -mb-px whitespace-nowrap', detailTab === t.id ? 'border-teal-700 text-teal-800' : 'border-transparent text-slate-500 hover:text-slate-800')}
                >
                  {t.label}
                  {t.id === 'reports' && reportCount > 0 && <span className="hidden sm:inline ml-1.5 text-[11px] font-bold text-slate-500 bg-slate-100 rounded px-1.5 py-0.5">{reportCount}</span>}
                </button>
              ))}
            </div>

            <div role="tabpanel">
              {detailTab === 'prescription' && <PrescriptionTab rx={active} patient={activePatient} />}
              {detailTab === 'reports' && <PatientReports rx={active} patient={activePatient} />}
              {detailTab === 'history' && <HistoryTab rx={active} patient={activePatient} prescriptions={prescriptions} onOpen={openDetails} />}
            </div>
          </div>
        )}
      </Drawer>

      <ConfirmDialog
        open={!!cancelId}
        onClose={() => setCancelId(null)}
        onConfirm={confirmCancel}
        title="Cancel prescription?"
        description={`This will mark ${cancelId} as Cancelled. This action can be reviewed later but the prescription will no longer be dispensable.`}
        confirmLabel="Cancel Prescription"
        tone="danger"
      />
    </div>
  );
};
