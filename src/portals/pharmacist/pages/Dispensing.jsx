import React, { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { UserCheck, FileText, PackageSearch, ClipboardCheck, ChevronRight, ChevronLeft, AlertTriangle, CheckCircle2, PackageCheck, PauseCircle } from 'lucide-react';
import { usePharmacyStore } from '../store/pharmacyStore';
import { useToast } from '../components/Toast';
import { PageHeader, Card, Button, StatusBadge, EmptyState, Table, THead, Th, Tr, Td } from '../components/PharmacyUI';
import { getBatchStatus } from '../utils/pharmacyHelpers';
import { formatDate } from '../utils/date';
import { cn } from '../../../utils/cn';

const STEPS = [
  { key: 'patient', label: 'Verify Patient', icon: UserCheck },
  { key: 'review', label: 'Review Prescription', icon: FileText },
  { key: 'availability', label: 'Availability & Batches', icon: PackageSearch },
  { key: 'confirm', label: 'Confirm & Dispense', icon: ClipboardCheck },
];

function pickDefaultBatch(medicine) {
  const usable = (medicine?.batches || []).filter((b) => b.quantity > 0 && getBatchStatus(b) !== 'Expired');
  if (!usable.length) return null;
  return usable.reduce((earliest, b) => (b.expiryDate < earliest.expiryDate ? b : earliest), usable[0]);
}

const PrescriptionPicker = () => {
  const navigate = useNavigate();
  const prescriptions = usePharmacyStore((s) => s.prescriptions);
  // On Hold prescriptions must be resumed from Prescriptions first — keeps
  // "on hold" a real pause in the workflow rather than a state that can be
  // silently skipped straight into dispensing.
  const pending = prescriptions.filter((p) => !['Dispensed', 'Cancelled', 'On Hold'].includes(p.status));

  return (
    <div>
      <PageHeader title="Dispensing" subtitle="Select a prescription to begin the dispensing workflow." />
      {pending.length === 0 ? (
        <EmptyState icon={PackageCheck} title="Nothing pending" subtitle="All prescriptions have been dispensed or cancelled." />
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {pending.map((rx) => (
            <button key={rx.id} onClick={() => navigate(`/portal/pharmacist/dispensing/${rx.id}`)} className="text-left">
              <Card className="p-4 h-full pp-hover-card hover:border-teal-300">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-slate-900 text-sm">{rx.id}</span>
                  <StatusBadge status={rx.status} />
                </div>
                <div className="text-sm text-slate-700">{rx.patientName}</div>
                <div className="text-xs text-slate-400 mt-0.5">{rx.doctorName} · {rx.department}</div>
                <div className="text-xs text-slate-500 mt-2">{rx.medicines.length} medicine{rx.medicines.length > 1 ? 's' : ''} · {formatDate(rx.date)}</div>
              </Card>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export const Dispensing = () => {
  const { prescriptionId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const prescriptions = usePharmacyStore((s) => s.prescriptions);
  const medicines = usePharmacyStore((s) => s.medicines);
  const patients = usePharmacyStore((s) => s.patients);
  const dispensePrescription = usePharmacyStore((s) => s.dispensePrescription);

  const [stepIndex, setStepIndex] = useState(0);
  const [patientVerified, setPatientVerified] = useState(false);
  const [dispensed, setDispensed] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const rx = prescriptions.find((p) => p.id === prescriptionId);
  const patient = patients.find((p) => p.id === rx?.patientId);

  const lines = useMemo(() => {
    if (!rx) return [];
    const history = (patient?.dispensingHistory || []).filter((h) => h.rxId === rx.id && h.qty > 0);
    return rx.medicines.map((m) => {
      const medicine = medicines.find((med) => med.id === m.medicineId);
      const batch = pickDefaultBatch(medicine);
      const available = batch?.quantity || 0;
      // Remaining balance = prescribed minus anything already dispensed for this prescription.
      const already = history.filter((h) => h.medicine === m.name).reduce((sum, h) => sum + h.qty, 0);
      const required = Math.max(0, m.quantity - already);
      return {
        medicineId: m.medicineId,
        name: m.name,
        prescribed: m.quantity,
        already,
        required,
        medicine,
        batchNumber: batch?.batchNumber || '',
        available,
        qty: Math.min(required, available),
      };
    });
  }, [rx, medicines, patient]);

  const [qtyOverrides, setQtyOverrides] = useState({});
  const [batchOverrides, setBatchOverrides] = useState({});

  if (!prescriptionId) return <PrescriptionPicker />;
  if (!rx) {
    return <EmptyState icon={AlertTriangle} title="Prescription not found" subtitle="It may have been removed." action={<Button onClick={() => navigate('/portal/pharmacist/dispensing')}>Back to Dispensing</Button>} />;
  }
  if (['Dispensed', 'Cancelled'].includes(rx.status) && !dispensed) {
    return <EmptyState icon={CheckCircle2} title={`${rx.id} is already ${rx.status.toLowerCase()}`} subtitle="No further dispensing action is needed." action={<Button onClick={() => navigate('/portal/pharmacist/dispensing')}>Back to Dispensing</Button>} />;
  }
  if (rx.status === 'On Hold') {
    return (
      <EmptyState
        icon={PauseCircle}
        title={`${rx.id} is on hold`}
        subtitle="Resume it from Prescriptions before dispensing."
        action={<Button onClick={() => navigate('/portal/pharmacist/prescriptions', { state: { focusId: rx.id } })}>Open in Prescriptions</Button>}
      />
    );
  }

  const resolvedLines = lines.map((l) => {
    const medicine = medicines.find((m) => m.id === l.medicineId);
    const batchNumber = batchOverrides[l.medicineId] || l.batchNumber;
    const batch = medicine?.batches.find((b) => b.batchNumber === batchNumber);
    const available = batch?.quantity || 0;
    const maxQty = Math.min(available, l.required);
    // The typed text is kept as-is so the field never jumps under the cursor;
    // out-of-range values show an error instead of being silently replaced.
    const raw = qtyOverrides[l.medicineId] ?? String(Math.min(l.qty, maxQty));
    const n = Number(raw);
    let qtyError = '';
    if (raw.trim() === '' || !Number.isInteger(n) || n < 0) qtyError = 'Enter a whole number';
    else if (n > maxQty) qtyError = l.available < l.required ? `Only ${available} in this batch` : `Only ${l.required} prescribed`;
    return { ...l, medicine, batch, available, maxQty, raw, qtyError, qty: qtyError ? 0 : n };
  });
  const hasQtyError = resolvedLines.some((l) => l.qtyError);
  const setQty = (id, v) => setQtyOverrides((o) => ({ ...o, [id]: String(v) }));

  const hasShortfall = resolvedLines.some((l) => l.available < l.required);
  const hasNearExpiry = resolvedLines.some((l) => l.batch && getBatchStatus(l.batch) === 'Expiring Soon');
  const hasNoBatch = resolvedLines.some((l) => l.required > 0 && !l.batch);
  const totalAmount = resolvedLines.reduce((sum, l) => sum + l.qty * (l.medicine?.unitPrice || 0), 0);

  const goNext = () => setStepIndex((i) => Math.min(STEPS.length - 1, i + 1));
  const goBack = () => setStepIndex((i) => Math.max(0, i - 1));

  const handleConfirm = () => {
    if (confirming) return;
    setConfirming(true);
    const result = dispensePrescription(
      rx.id,
      resolvedLines.filter((l) => l.qty > 0).map((l) => ({ medicineId: l.medicineId, batchNumber: l.batch?.batchNumber, quantity: l.qty, name: l.name }))
    );
    toast(result.message, result.ok ? 'success' : 'error');
    if (result.ok) setDispensed(true);
    else setConfirming(false);
  };

  const step = STEPS[stepIndex].key;

  return (
    <div>
      <PageHeader title={`Dispense ${rx.id}`} subtitle={`${rx.patientName} · ${rx.doctorName} · ${rx.department}`} actions={<Button variant="ghost" onClick={() => navigate('/portal/pharmacist/dispensing')}>Exit</Button>} />

      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1">
        {STEPS.map((s, i) => (
          <React.Fragment key={s.key}>
            <div className={cn('flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold shrink-0', i === stepIndex ? 'bg-teal-800 text-white' : i < stepIndex ? 'bg-teal-50 text-teal-700' : 'bg-slate-100 text-slate-400')}>
              <s.icon className="w-3.5 h-3.5" /> {i + 1}. {s.label}
            </div>
            {i < STEPS.length - 1 && <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />}
          </React.Fragment>
        ))}
      </div>

      {dispensed ? (
        <Card className="p-10 flex flex-col items-center text-center">
          <span className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
            <CheckCircle2 className="w-7 h-7" />
          </span>
          <h3 className="text-lg font-bold text-slate-900">Prescription {rx.id} dispensed successfully</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-md">Inventory has been updated and the activity log now reflects this dispensing action.</p>
          <div className="flex gap-2 mt-6">
            <Button variant="secondary" onClick={() => navigate('/portal/pharmacist/prescriptions')}>View Prescriptions</Button>
            <Button onClick={() => navigate('/portal/pharmacist/dispensing')}>Dispense Another</Button>
          </div>
        </Card>
      ) : (
        <Card className="p-5 sm:p-6">
          {step === 'patient' && (
            <div>
              <h3 className="text-sm font-bold text-slate-800 mb-4">Step 1 — Verify Patient Identity</h3>
              <div className="grid sm:grid-cols-2 gap-4 text-sm mb-5">
                <div><div className="text-[11px] uppercase text-slate-400 font-semibold mb-0.5">Name</div><div className="font-medium text-slate-800">{rx.patientName}</div></div>
                <div><div className="text-[11px] uppercase text-slate-400 font-semibold mb-0.5">Patient ID</div><div className="font-medium text-slate-800">{rx.patientId}</div></div>
                <div><div className="text-[11px] uppercase text-slate-400 font-semibold mb-0.5">Age / Gender</div><div className="font-medium text-slate-800">{patient ? `${patient.age} · ${patient.gender}` : '—'}</div></div>
                <div><div className="text-[11px] uppercase text-slate-400 font-semibold mb-0.5">Phone</div><div className="font-medium text-slate-800">{patient?.phone || '—'}</div></div>
              </div>
              {patient?.allergies?.length > 0 && (
                <div className="flex items-start gap-2.5 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-3 mb-5">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div className="text-xs text-rose-700"><span className="font-bold">Known allergies:</span> {patient.allergies.join(', ')}</div>
                </div>
              )}
              <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer select-none">
                <input type="checkbox" checked={patientVerified} onChange={(e) => setPatientVerified(e.target.checked)} className="w-4 h-4 rounded border-slate-300 text-teal-700 focus:ring-teal-500" />
                I have verified this patient's identity
              </label>
            </div>
          )}

          {step === 'review' && (
            <div>
              <h3 className="text-sm font-bold text-slate-800 mb-4">Step 2 — Review Prescription</h3>
              <div className="text-sm text-slate-600 mb-4"><span className="text-slate-400">Diagnosis:</span> {rx.diagnosis}</div>
              {rx.allergyWarning && (
                <div className="flex items-start gap-2.5 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-3 mb-4">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div className="text-xs text-rose-700">{rx.allergyWarning}</div>
                </div>
              )}
              <div className="space-y-2.5">
                {rx.medicines.map((m, i) => (
                  <div key={i} className="border border-slate-200 rounded-xl px-3.5 py-3 flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-sm text-slate-900">{m.name}</div>
                      <div className="text-xs text-slate-500">{m.dosage} · {m.frequency} · {m.duration}</div>
                    </div>
                    <div className="text-sm font-bold text-slate-700">Qty {m.quantity}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 'availability' && (
            <div>
              <h3 className="text-sm font-bold text-slate-800 mb-1">Step 3 — Check Availability, Batch &amp; Quantity</h3>
              <p className="text-xs text-slate-500 mb-4">Batches are pre-selected using first-expiry-first-out. Adjust batch or quantity if needed.</p>
              <Table>
                <THead>
                  <Th>Medicine</Th>
                  <Th>Required</Th>
                  <Th>Batch</Th>
                  <Th>Expiry</Th>
                  <Th>Available</Th>
                  <Th>Dispense Qty</Th>
                </THead>
                <tbody>
                  {resolvedLines.map((l) => {
                    // Expired batches are never offered for dispensing.
                    const batchOptions = (l.medicine?.batches || []).filter((b) => b.quantity > 0 && getBatchStatus(b) !== 'Expired');
                    const insufficient = l.available < l.required;
                    const { maxQty } = l;
                    const nearExpiry = l.batch && getBatchStatus(l.batch) === 'Expiring Soon';
                    return (
                      <Tr key={l.medicineId}>
                        <Td className="font-medium text-slate-800">{l.name}</Td>
                        <Td>
                          {l.required}
                          {l.already > 0 && <div className="text-[11px] text-slate-500">{l.already} of {l.prescribed} already dispensed</div>}
                        </Td>
                        <Td>
                          {batchOptions.length > 0 ? (
                            <select value={l.batch?.batchNumber || ''} onChange={(e) => setBatchOverrides((o) => ({ ...o, [l.medicineId]: e.target.value }))} aria-label={`Batch for ${l.name}`} className="text-xs text-slate-900 border border-slate-300 rounded-md px-2 py-1.5 bg-white">
                              {batchOptions.map((b) => <option key={b.batchNumber} value={b.batchNumber}>{b.batchNumber}</option>)}
                            </select>
                          ) : (
                            <span className="text-xs text-rose-600 font-semibold">No batch available</span>
                          )}
                        </Td>
                        <Td className={cn(nearExpiry && 'text-amber-600 font-semibold')}>{l.batch ? formatDate(l.batch.expiryDate) : '—'}</Td>
                        <Td className={cn(insufficient && 'text-rose-600 font-semibold')}>{l.available} {l.medicine?.unit}</Td>
                        <Td>
                          <div className="inline-flex items-center">
                            <button type="button" aria-label={`Decrease ${l.name}`} disabled={l.qty <= 0} onClick={() => setQty(l.medicineId, Math.max(0, Math.min(l.qty, maxQty) - 1))} className="w-8 h-8 rounded-l-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed">−</button>
                            <input
                              type="text"
                              inputMode="numeric"
                              value={l.raw}
                              aria-label={`Dispense quantity for ${l.name}`}
                              aria-invalid={!!l.qtyError}
                              onChange={(e) => setQty(l.medicineId, e.target.value.replace(/[^0-9]/g, ''))}
                              className={cn('w-14 h-8 text-center text-sm font-medium text-slate-900 bg-white border-y border-slate-300 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-500/40', l.qtyError && 'border-rose-400 bg-rose-50')}
                            />
                            <button type="button" aria-label={`Increase ${l.name}`} disabled={l.qty >= maxQty || !!l.qtyError} onClick={() => setQty(l.medicineId, l.qty + 1)} className="w-8 h-8 rounded-r-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed">+</button>
                          </div>
                          {l.qtyError ? (
                            <div className="text-[11px] font-medium text-rose-700 mt-0.5" role="alert">{l.qtyError}</div>
                          ) : (
                            <div className="text-[11px] text-slate-500 mt-0.5">max {maxQty} · {l.available < l.required ? 'limited by batch stock' : 'as prescribed'}</div>
                          )}
                        </Td>
                      </Tr>
                    );
                  })}
                </tbody>
              </Table>

              <div className="mt-4 space-y-2">
                {hasNoBatch && <div className="flex items-center gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2"><AlertTriangle className="w-3.5 h-3.5" /> One or more medicines have no usable batch in stock.</div>}
                {hasShortfall && !hasNoBatch && <div className="flex items-center gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2"><AlertTriangle className="w-3.5 h-3.5" /> Available stock is insufficient for the full prescribed quantity — this will be a partial dispense.</div>}
                {hasNearExpiry && <div className="flex items-center gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2"><AlertTriangle className="w-3.5 h-3.5" /> Selected batch for one or more items is expiring within 30 days.</div>}
              </div>
            </div>
          )}

          {step === 'confirm' && (
            <div>
              <h3 className="text-sm font-bold text-slate-800 mb-4">Step 4 — Dispensing Summary</h3>
              <Table>
                <THead>
                  <Th>Medicine</Th>
                  <Th>Batch</Th>
                  <Th>Qty</Th>
                  <Th>Unit Price</Th>
                  <Th className="text-right">Subtotal</Th>
                </THead>
                <tbody>
                  {resolvedLines.map((l) => (
                    <Tr key={l.medicineId}>
                      <Td className="font-medium text-slate-800">{l.name}</Td>
                      <Td>{l.batch?.batchNumber || '—'}</Td>
                      <Td>{l.qty}</Td>
                      <Td>₹{l.medicine?.unitPrice || 0}</Td>
                      <Td className="text-right font-semibold">₹{(l.qty * (l.medicine?.unitPrice || 0)).toLocaleString('en-IN')}</Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
              <div className="flex justify-end mt-3">
                <div className="text-sm font-bold text-slate-800">Total: ₹{totalAmount.toLocaleString('en-IN')}</div>
              </div>
            </div>
          )}
        </Card>
      )}

      {!dispensed && (
        <div className="flex items-center justify-between mt-5">
          <Button variant="ghost" icon={ChevronLeft} onClick={goBack} disabled={stepIndex === 0}>Back</Button>
          {stepIndex < STEPS.length - 1 ? (
            <Button onClick={goNext} disabled={(step === 'patient' && !patientVerified) || (step === 'availability' && hasQtyError)}>Continue</Button>
          ) : (
            <Button icon={PackageCheck} onClick={handleConfirm} loading={confirming} disabled={hasNoBatch || hasQtyError || resolvedLines.every((l) => l.qty === 0)}>Dispense Prescription</Button>
          )}
        </div>
      )}
    </div>
  );
};
