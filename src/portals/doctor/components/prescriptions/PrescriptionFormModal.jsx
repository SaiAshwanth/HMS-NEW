import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDoctorStore } from '../../stores/useDoctorStore';
import {
  generateIdempotencyKey,
  resolvePrescriptionCategory,
} from '../../../../services/prescriptionService';
import { RxQuickAdd } from '../consultation/RxQuickAdd';
import {
  Pill,
  X,
  Check,
  FileText,
  User,
  Plus,
  Calendar,
  Sparkles,
  Activity,
  Heart,
  Stethoscope,
  Clock,
  ShieldCheck,
  AlertCircle,
  AlertTriangle,
  Hash,
  ChevronDown,
  ChevronUp,
  Search,
} from 'lucide-react';

export const PrescriptionFormModal = ({ onClose, defaultPatient, editPrescription }) => {
  const {
    createPrescription,
    updatePrescription,
    updateAppointmentStatus,
    appointments,
    fetchAppointments,
    activeDoctor,
    prescriptionOptions,
    fetchPrescriptionOptions,
  } = useDoctorStore();

  const isEdit = Boolean(editPrescription);
  const [idempotencyKey, setIdempotencyKey] = useState(() => generateIdempotencyKey());
  const [allergyAlert, setAllergyAlert] = useState(null);

  // Fetch prescription options and queue appointments if not loaded
  useEffect(() => {
    fetchPrescriptionOptions();
    if (!appointments || appointments.length === 0) {
      fetchAppointments().catch(() => {});
    }
  }, [fetchPrescriptionOptions, fetchAppointments]);

  // Patient Fields
  const [patientId, setPatientId] = useState(
    editPrescription?.patientId || defaultPatient?.patientId || ''
  );
  const [appointmentId, setAppointmentId] = useState(
    editPrescription?.appointmentId || defaultPatient?.appointmentId || defaultPatient?.id || ''
  );
  const [patientName, setPatientName] = useState(
    editPrescription?.patientName || defaultPatient?.patientName || ''
  );
  const [uhid, setUhid] = useState(
    editPrescription?.uhid || defaultPatient?.uhid || ''
  );
  const [age, setAge] = useState(
    editPrescription?.age || defaultPatient?.age || 45
  );
  const [gender, setGender] = useState(
    editPrescription?.gender || defaultPatient?.gender || 'Male'
  );
  const [phone, setPhone] = useState(
    editPrescription?.phone || defaultPatient?.phone || ''
  );

  // Patient Queue Search & Manual Selection State
  const [patientSearchQuery, setPatientSearchQuery] = useState(
    editPrescription?.patientName || defaultPatient?.patientName || ''
  );
  const [showPatientDropdown, setShowPatientDropdown] = useState(false);
  const patientDropdownRef = useRef(null);

  // Close patient dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (patientDropdownRef.current && !patientDropdownRef.current.contains(e.target)) {
        setShowPatientDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter appointments by search query
  const filteredAppointments = appointments.filter((apt) => {
    if (!patientSearchQuery.trim()) return true;
    const q = patientSearchQuery.toLowerCase();
    const name = (apt.patientName || '').toLowerCase();
    const u = (apt.uhid || '').toLowerCase();
    const p = (apt.phone || '').toLowerCase();
    return name.includes(q) || u.includes(q) || p.includes(q);
  });

  const handleSelectQueueAppointment = (apt) => {
    setPatientId(apt.patientId || apt.id || '');
    setAppointmentId(apt.id || '');
    setPatientName(apt.patientName || '');
    setPatientSearchQuery(apt.patientName || '');
    setUhid(apt.uhid || `LH-2026-${Math.floor(1000 + Math.random() * 9000)}`);
    setAge(apt.age || 45);
    setGender(apt.gender || 'Male');
    setPhone(apt.phone || '');
    if (apt.chiefComplaints) {
      setDiagnosis(apt.chiefComplaints);
      setChiefComplaints(apt.chiefComplaints);
    }
    if (apt.vitals) {
      if (apt.vitals.bp) setVitalsBp(apt.vitals.bp);
      if (apt.vitals.pulse) setVitalsPulse(apt.vitals.pulse);
      if (apt.vitals.spo2) setVitalsSpo2(apt.vitals.spo2);
      if (apt.vitals.temp) setVitalsTemp(apt.vitals.temp);
      if (apt.vitals.weight) setVitalsWeight(apt.vitals.weight);
      if (apt.vitals.height) setVitalsHeight(apt.vitals.height);
      if (apt.vitals.bmi) setVitalsBmi(apt.vitals.bmi);
      if (apt.vitals.rbs) setVitalsRbs(apt.vitals.rbs);
      setShowVitals(true);
    }
    setShowPatientDropdown(false);
  };

  const handleSelectManualPatient = (name = '') => {
    const finalName = (name || patientSearchQuery).trim();
    setPatientId('');
    setAppointmentId('');
    setPatientName(finalName);
    setPatientSearchQuery(finalName);
    setShowPatientDropdown(false);
  };

  const handlePatientSearchChange = (e) => {
    const val = e.target.value;
    setPatientSearchQuery(val);
    setPatientName(val);
    if (patientId) {
      setPatientId('');
    }
    setShowPatientDropdown(true);
  };

  // Clinical Fields
  const [category, setCategory] = useState(() =>
    editPrescription?.category ||
    resolvePrescriptionCategory(
      activeDoctor?.department || activeDoctor?.specialization,
      prescriptionOptions?.categories
    )
  );
  const [priority, setPriority] = useState(
    editPrescription?.priority || 'Normal'
  );
  const [adviceLanguage, setAdviceLanguage] = useState(
    editPrescription?.adviceLanguage || 'English'
  );
  const [status, setStatus] = useState(
    editPrescription?.status || 'Active'
  );
  const [amendmentNote, setAmendmentNote] = useState(
    editPrescription?.amendmentNote || ''
  );
  const [diagnosis, setDiagnosis] = useState(
    editPrescription?.diagnosis || defaultPatient?.chiefComplaints || 'Essential Hypertension (ICD-10: I10)'
  );
  const [chiefComplaints, setChiefComplaints] = useState(
    editPrescription?.chiefComplaints || defaultPatient?.chiefComplaints || ''
  );
  const [clinicalObservations, setClinicalObservations] = useState(
    editPrescription?.clinicalObservations || defaultPatient?.clinicalObservations || ''
  );

  // Vitals
  const [showVitals, setShowVitals] = useState(false);
  const [vitalsBp, setVitalsBp] = useState(editPrescription?.vitalsBp || defaultPatient?.vitals?.bp || '');
  const [vitalsPulse, setVitalsPulse] = useState(editPrescription?.vitalsPulse || defaultPatient?.vitals?.pulse || '');
  const [vitalsSpo2, setVitalsSpo2] = useState(editPrescription?.vitalsSpo2 || defaultPatient?.vitals?.spo2 || '');
  const [vitalsTemp, setVitalsTemp] = useState(editPrescription?.vitalsTemp || defaultPatient?.vitals?.temp || '');
  const [vitalsWeight, setVitalsWeight] = useState(editPrescription?.vitalsWeight || defaultPatient?.vitals?.weight || '');
  const [vitalsHeight, setVitalsHeight] = useState(editPrescription?.vitalsHeight || defaultPatient?.vitals?.height || '');
  const [vitalsBmi, setVitalsBmi] = useState(editPrescription?.vitalsBmi || defaultPatient?.vitals?.bmi || '');
  const [vitalsRbs, setVitalsRbs] = useState(editPrescription?.vitalsRbs || defaultPatient?.vitals?.rbs || '');

  // Medicines & Orders
  const [medicines, setMedicines] = useState(
    editPrescription?.medicines ? editPrescription.medicines.map((m) => ({ ...m })) : []
  );
  const [generalAdvice, setGeneralAdvice] = useState(
    editPrescription?.generalAdvice || 'Maintain low-salt diet (<4g/day). 30 mins brisk walking. Regular hydration.'
  );
  const [investigations, setInvestigations] = useState(
    editPrescription?.investigations || ''
  );
  const [followUpDate, setFollowUpDate] = useState(
    editPrescription?.followUpDate || '30 Days (Review BP log)'
  );

  // Submission & Validation States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Dropdown options
  const categoryOptions = prescriptionOptions?.categories || [
    'Cardiology',
    'Endocrine & Diabetes',
    'General Medicine',
    'Nephrology',
    'Orthopedics',
    'Pulmonology',
    'Gastroenterology',
    'Neurology',
  ];

  const priorityOptions = ['Low', 'Normal', 'Urgent', 'Emergency'];
  const languageOptions = ['English', 'Hindi', 'Bengali', 'Telugu', 'Tamil', 'Kannada', 'Marathi', 'Gujarati'];
  const genderOptions = prescriptionOptions?.genders || ['Male', 'Female', 'Other'];
  const statusOptions = prescriptionOptions?.statuses || [
    'New',
    'Active',
    'Refill Due',
    'Completed',
    'Dispensed',
    'Partially Dispensed',
    'Cancelled',
  ];

  // Quick Diagnosis suggestions
  const diagnosisSuggestions = [
    'Essential Hypertension (ICD-10: I10)',
    'Type 2 Diabetes Mellitus (ICD-10: E11.9)',
    'Coronary Artery Disease - Chronic Angina',
    'Mixed Dyslipidemia / Hypercholesterolemia',
    'Acute Upper Respiratory Infection & Bronchitis',
    'Gastroesophageal Reflux Disease (GERD)',
    'Bilateral Knee Osteoarthritis (Grade II)',
    'Heart Failure with reduced EF (Compensated)',
  ];

  // Quick Dietary / Lifestyle Advice
  const lifestyleSuggestions = [
    'Low-sodium diet (<3g/day)',
    'Diabetic low-carb meal plan',
    '30 minutes brisk daily walking',
    'Adequate hydration (2.5L water/day)',
    'Avoid NSAID painkillers & alcohol',
    'Maintain daily morning BP & blood sugar log',
  ];

  // Quick Investigation Tests
  const investigationOptions = [
    'Lipid Profile (Fasting)',
    'HbA1c & Fasting Blood Glucose',
    'ECG 12-Lead Baseline',
    'Serum Creatinine & Electrolytes',
    'Complete Blood Count (CBC)',
    '2D Echocardiogram with Doppler',
    'Liver Function Test (LFT)',
    'Urine Microalbumin / Creatinine Ratio',
  ];

  // Follow-up durations
  const followUpPills = ['3 Days', '1 Week', '15 Days', '30 Days', '60 Days', 'SOS / As Needed'];

  // Handle selecting an appointment from queue
  const handleSelectPatient = (e) => {
    const pId = e.target.value;
    setPatientId(pId);
    if (!pId) return;

    const apt = appointments.find((a) => a.patientId === pId || a.id === pId);
    if (apt) {
      setAppointmentId(apt.id || '');
      setPatientName(apt.patientName || '');
      setUhid(apt.uhid || `LH-2026-${Math.floor(1000 + Math.random() * 9000)}`);
      setAge(apt.age || 45);
      setGender(apt.gender || 'Male');
      setPhone(apt.phone || '+91 98450 12345');
      if (apt.chiefComplaints) {
        setDiagnosis(apt.chiefComplaints);
        setChiefComplaints(apt.chiefComplaints);
      }
      if (apt.vitals) {
        if (apt.vitals.bp) setVitalsBp(apt.vitals.bp);
        if (apt.vitals.pulse) setVitalsPulse(apt.vitals.pulse);
        if (apt.vitals.spo2) setVitalsSpo2(apt.vitals.spo2);
        if (apt.vitals.temp) setVitalsTemp(apt.vitals.temp);
        if (apt.vitals.weight) setVitalsWeight(apt.vitals.weight);
        if (apt.vitals.height) setVitalsHeight(apt.vitals.height);
        if (apt.vitals.bmi) setVitalsBmi(apt.vitals.bmi);
        if (apt.vitals.rbs) setVitalsRbs(apt.vitals.rbs);
        setShowVitals(true);
      }
    }
  };

  const handleGenerateUhid = () => {
    setUhid(`LH-2026-${Math.floor(1000 + Math.random() * 9000)}`);
  };

  const handleToggleInvestigation = (test) => {
    const list = investigations
      ? investigations.split(', ').map((s) => s.trim()).filter(Boolean)
      : [];
    if (list.includes(test)) {
      setInvestigations(list.filter((t) => t !== test).join(', '));
    } else {
      setInvestigations([...list, test].join(', '));
    }
  };

  const handleAppendLifestyle = (item) => {
    if (!generalAdvice.includes(item)) {
      setGeneralAdvice((prev) => (prev ? `${prev}. ${item}` : item));
    }
  };

  const handleSubmit = async (e, overrideAllergy = false) => {
    if (e && typeof e.preventDefault === 'function') {
      e.preventDefault();
    }
    if (!patientName.trim()) {
      setErrorMessage('Patient Name is required.');
      return;
    }

    if (!diagnosis.trim()) {
      setErrorMessage('Clinical Diagnosis / Medical Indication is required.');
      return;
    }

    const validMedicines = (medicines || []).filter(
      (m) => Boolean((m.drugName && m.drugName.trim()) || m.medicineId || m.MedicineId)
    );
    const hasInvestigations = Boolean(investigations && investigations.trim());

    if (validMedicines.length === 0 && !hasInvestigations) {
      setErrorMessage('At least one medicine or lab order is required to issue a prescription.');
      return;
    }

    const missingIdMeds = validMedicines.filter((m) => {
      const medId = Number(m.MedicineId ?? m.medicineId ?? m.id);
      return !Number.isInteger(medId) || medId <= 0;
    });
    if (missingIdMeds.length > 0) {
      setErrorMessage(
        `Every medicine must be selected from the live database inventory (MedicineId missing for: ${missingIdMeds
          .map((m) => m.drugName || m.name || 'item')
          .join(', ')}).`
      );
      return;
    }

    setErrorMessage('');
    setAllergyAlert(null);
    setIsSubmitting(true);

    try {
      const numericAptId = Number(appointmentId);
      const hasNumericAptId = Number.isInteger(numericAptId) && numericAptId > 0;
      const numericPatId = Number(patientId);
      const hasNumericPatId = Number.isInteger(numericPatId) && numericPatId > 0;

      // Enforce DB rule: If appointmentId is sent, appointment must have status Completed
      if (hasNumericAptId && !isEdit) {
        const linkedApt = appointments.find(
          (a) => Number(a.appointmentId || a.id) === numericAptId
        );
        if (!linkedApt || String(linkedApt.status || '').toLowerCase() !== 'completed') {
          await updateAppointmentStatus(numericAptId, 'Completed');
        }
      }

      // Build structured labs list, preserving metadata from editPrescription.labs when available
      const existingLabsMap = new Map(
        (editPrescription?.labs || []).map((l) => [
          String(l.labName || l.diagnosisLab || '').trim().toLowerCase(),
          l,
        ])
      );
      const parsedLabs = (investigations || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((name) => {
          const prev = existingLabsMap.get(name.toLowerCase());
          return {
            diagnosisLab: name,
            priority: prev?.priority || 'Routine',
            testCode: prev?.testCode || '',
            instructions: prev?.instructions || 'Collect blood sample',
          };
        });

      const payload = {
        ...(isEdit
          ? {}
          : {
              patientId: hasNumericPatId ? numericPatId : undefined,
              appointmentId: hasNumericAptId ? numericAptId : undefined,
              overrideAllergyWarning: Boolean(overrideAllergy),
            }),
        patientName: patientName.trim(),
        uhid: uhid.trim() || undefined,
        age: age !== '' && age !== null && age !== undefined ? Number(age) : undefined,
        gender: gender || 'Male',
        phone: phone.trim() || undefined,
        category: category || 'General Medicine',
        priority: priority || 'Normal',
        diagnosis: diagnosis.trim(),
        chiefComplaints: chiefComplaints.trim() || undefined,
        clinicalObservations: clinicalObservations.trim() || undefined,
        vitalsBp: vitalsBp || undefined,
        vitalsPulse: vitalsPulse || undefined,
        vitalsSpo2: vitalsSpo2 || undefined,
        vitalsTemp: vitalsTemp || undefined,
        vitalsWeight: vitalsWeight || undefined,
        vitalsHeight: vitalsHeight || undefined,
        vitalsBmi: vitalsBmi || undefined,
        vitalsRbs: vitalsRbs || undefined,
        medicines: validMedicines,
        labs: parsedLabs,
        generalAdvice: generalAdvice.trim(),
        adviceLanguage: adviceLanguage || 'English',
        followUpDate: followUpDate.trim() || '15 Days',
        ...(isEdit
          ? {
              status: status || 'Active',
              amendmentNote: amendmentNote.trim() || 'Prescription modified by doctor',
            }
          : {}),
      };

      if (isEdit) {
        await updatePrescription(editPrescription.id, payload);
      } else {
        let keyToSend = idempotencyKey;
        if (overrideAllergy) {
          keyToSend = generateIdempotencyKey();
          setIdempotencyKey(keyToSend);
        }
        await createPrescription(payload, keyToSend);
      }

      onClose();
    } catch (err) {
      if (err.allergyWarning || err.status === 409) {
        setAllergyAlert({
          message: err.message || 'Patient allergy detected for one of the prescribed medicines.',
          matchedMedicine: err.matchedMedicine || '',
        });
      } else {
        setErrorMessage(err.message || 'Failed to save prescription. Please review form entries.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 16 }}
          transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-100 z-10 my-6 flex flex-col max-h-[92vh] overflow-hidden"
        >
          {/* Pinned Sticky Header */}
          <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-white shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-800 shadow-2xs">
                <Pill className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-extrabold text-slate-900">
                    {isEdit ? `Edit Prescription (${editPrescription.rxNumber || editPrescription.id})` : 'New Electronic Prescription'}
                  </h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                    {activeDoctor?.name || 'Dr. Doctor'}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Formulary-verified digital prescription with official institutional letterhead & digital signature
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Validation Error Banner (names field as per HTTP 422 spec) */}
          {errorMessage && (
            <div className="mx-6 mt-4 p-3.5 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-2.5 text-xs text-rose-800 shrink-0">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span className="font-semibold">{errorMessage}</span>
            </div>
          )}

          {/* Allergy Warning Confirmation Box (HTTP 409 spec) */}
          {allergyAlert && (
            <div className="mx-6 mt-4 p-4 bg-amber-50 border-2 border-amber-300 rounded-2xl flex flex-col gap-2.5 text-xs text-amber-950 shrink-0 shadow-sm">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                <span className="font-bold text-sm text-amber-900">Patient Drug Allergy Warning</span>
              </div>
              <p className="text-amber-900 font-medium leading-relaxed">
                {allergyAlert.message}
              </p>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleSubmit(null, true)}
                  className="px-3.5 py-1.5 bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer shadow-xs"
                >
                  Confirm & Override Allergy Warning
                </button>
                <button
                  type="button"
                  onClick={() => setAllergyAlert(null)}
                  className="px-3.5 py-1.5 text-xs text-amber-800 font-bold hover:bg-amber-100 rounded-xl transition-colors cursor-pointer"
                >
                  Change Medications
                </button>
              </div>
            </div>
          )}

          {/* Scrollable Form Body */}
          <form id="rx-form" onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-5 flex-1">
            {/* If Edit Mode: Status & Amendment Note */}
            {isEdit && (
              <div className="p-4 bg-amber-50/80 rounded-2xl border border-amber-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-amber-700" />
                    <span>Prescription Amendment & Status</span>
                  </span>
                  <span className="text-[10px] text-amber-700 font-mono font-bold">
                    Audit Tracking Enabled
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-amber-900 uppercase mb-1">
                      Prescription Status *
                    </label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-amber-300 rounded-xl text-xs font-bold text-amber-950 focus:ring-2 focus:ring-teal-700 focus:outline-none"
                    >
                      {statusOptions.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-bold text-amber-900 uppercase mb-1">
                      Amendment Note / Clinical Revision Reason *
                    </label>
                    <input
                      type="text"
                      required={isEdit}
                      value={amendmentNote}
                      onChange={(e) => setAmendmentNote(e.target.value)}
                      placeholder="e.g. Dose altered following review of blood pressure log"
                      className="w-full px-3 py-2 bg-white border border-amber-300 rounded-xl text-xs text-slate-900 focus:ring-2 focus:ring-teal-700 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 1. Patient Demographics Section */}
            <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200/80 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-teal-700" />
                  <span>1. Patient Demographics & Identification</span>
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  OPD & Outpatient Registry
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {/* Patient Full Name with Live Queue Search & Manual Entry */}
                <div className="col-span-full relative" ref={patientDropdownRef}>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[10px] font-bold text-slate-600 uppercase">
                      Patient Full Name *
                    </label>
                    {appointments.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowPatientDropdown((prev) => !prev)}
                        className="text-[9px] text-teal-700 hover:text-teal-900 font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <span>Queue: {appointments.length} patients</span>
                        <ChevronDown className={`w-3 h-3 transition-transform ${showPatientDropdown ? 'rotate-180' : ''}`} />
                      </button>
                    )}
                  </div>

                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={patientSearchQuery}
                      onChange={handlePatientSearchChange}
                      onFocus={() => setShowPatientDropdown(true)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleSelectManualPatient(patientSearchQuery);
                        }
                      }}
                      placeholder="e.g. Ramesh Chandra Verma (or search from patient queue)..."
                      className="w-full pl-3.5 pr-9 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-teal-700 focus:outline-none"
                    />
                    <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>

                  {/* Dropdown for Queue Search Results & Manual Entry */}
                  {showPatientDropdown && (
                    <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl z-40 max-h-56 overflow-y-auto divide-y divide-slate-100">
                      {/* Manual Entry Option */}
                      <button
                        type="button"
                        onClick={() => handleSelectManualPatient(patientSearchQuery || 'Walk-in Patient')}
                        className="w-full text-left px-3.5 py-2 text-xs bg-slate-50 hover:bg-teal-50 text-slate-700 flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <span className="font-semibold text-teal-800">
                          {patientSearchQuery.trim()
                            ? `Use "${patientSearchQuery.trim()}" as Manual / Walk-in Patient`
                            : '-- Manual Entry / Walk-in Patient --'}
                        </span>
                        <span className="text-[9px] font-bold text-slate-500 bg-slate-200/80 px-1.5 py-0.5 rounded">
                          Manual Entry
                        </span>
                      </button>

                      {/* Filtered Appointments from Queue */}
                      {filteredAppointments.length > 0 ? (
                        filteredAppointments.map((apt) => {
                          const isSelected = patientId === (apt.patientId || apt.id);
                          return (
                            <button
                              key={apt.id}
                              type="button"
                              onClick={() => handleSelectQueueAppointment(apt)}
                              className={`w-full text-left px-3.5 py-2.5 text-xs hover:bg-teal-50 flex items-center justify-between transition-colors cursor-pointer ${
                                isSelected ? 'bg-teal-50/80' : ''
                              }`}
                            >
                              <div>
                                <span className="font-bold text-slate-900 block">
                                  {apt.patientName}
                                </span>
                                <span className="text-[10px] text-slate-500 font-mono">
                                  UHID: {apt.uhid || 'LH-2026-N/A'} • {apt.slotTime || apt.appointmentTime || apt.date || 'Today'}
                                </span>
                              </div>
                              <span className="text-[9px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                                {isSelected ? 'Selected' : 'Select'}
                              </span>
                            </button>
                          );
                        })
                      ) : (
                        <div className="p-3 text-center text-xs text-slate-400">
                          No queue appointments matched "{patientSearchQuery}". You can enter any name manually.
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* UHID */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[10px] font-bold text-slate-600 uppercase">
                      UHID Number
                    </label>
                    <button
                      type="button"
                      onClick={handleGenerateUhid}
                      className="text-[9px] font-bold text-teal-700 hover:underline"
                    >
                      Auto
                    </button>
                  </div>
                  <input
                    type="text"
                    value={uhid}
                    onChange={(e) => setUhid(e.target.value)}
                    placeholder="LH-2026-0045 (Optional)"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold text-teal-900 focus:ring-2 focus:ring-teal-700 focus:outline-none"
                  />
                </div>

                {/* Age */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                    Age (Years)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-teal-700 focus:outline-none"
                  />
                </div>

                {/* Gender */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                    Gender
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-teal-700 focus:outline-none"
                  >
                    {genderOptions.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                    Contact Phone
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98450 12345"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-teal-700 focus:outline-none"
                  />
                </div>
              </div>

              {/* Collapsible Vitals Strip */}
              <div className="pt-2 border-t border-slate-200/80">
                <button
                  type="button"
                  onClick={() => setShowVitals(!showVitals)}
                  className="flex items-center gap-1.5 text-xs font-bold text-teal-800 hover:text-teal-950 transition-colors cursor-pointer"
                >
                  <Activity className="w-3.5 h-3.5" />
                  <span>Clinical Vitals Record</span>
                  {showVitals ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                  <span className="text-[10px] font-normal text-slate-400">
                    {vitalsBp || vitalsPulse ? `(BP: ${vitalsBp || '-'}, HR: ${vitalsPulse || '-'})` : '(Optional)'}
                  </span>
                </button>

                {showVitals && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3">
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 uppercase block mb-1">BP (mmHg)</label>
                      <input
                        type="text"
                        value={vitalsBp}
                        onChange={(e) => setVitalsBp(e.target.value)}
                        placeholder="120/80"
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 uppercase block mb-1">Pulse (bpm)</label>
                      <input
                        type="number"
                        value={vitalsPulse}
                        onChange={(e) => setVitalsPulse(e.target.value)}
                        placeholder="72"
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 uppercase block mb-1">SpO2 (%)</label>
                      <input
                        type="number"
                        value={vitalsSpo2}
                        onChange={(e) => setVitalsSpo2(e.target.value)}
                        placeholder="98"
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 uppercase block mb-1">Temp (°F)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={vitalsTemp}
                        onChange={(e) => setVitalsTemp(e.target.value)}
                        placeholder="98.6"
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 uppercase block mb-1">Weight (kg)</label>
                      <input
                        type="number"
                        value={vitalsWeight}
                        onChange={(e) => setVitalsWeight(e.target.value)}
                        placeholder="70"
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 uppercase block mb-1">Height (cm)</label>
                      <input
                        type="number"
                        value={vitalsHeight}
                        onChange={(e) => setVitalsHeight(e.target.value)}
                        placeholder="170"
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 uppercase block mb-1">BMI</label>
                      <input
                        type="number"
                        step="0.1"
                        value={vitalsBmi}
                        onChange={(e) => setVitalsBmi(e.target.value)}
                        placeholder="24.2"
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 uppercase block mb-1">RBS (mg/dL)</label>
                      <input
                        type="number"
                        value={vitalsRbs}
                        onChange={(e) => setVitalsRbs(e.target.value)}
                        placeholder="110"
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-mono"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 2. Clinical Diagnosis & Department */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-teal-700" />
                  <span>2. Clinical Diagnosis / Medical Indication *</span>
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase">Specialty:</span>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-teal-800 focus:ring-1 focus:ring-teal-700 focus:outline-none"
                  >
                    {categoryOptions.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>

                  <span className="text-[10px] font-bold text-slate-500 uppercase ml-1">Priority:</span>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-teal-800 focus:ring-1 focus:ring-teal-700 focus:outline-none"
                  >
                    {priorityOptions.map((pr) => (
                      <option key={pr} value={pr}>
                        {pr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <input
                type="text"
                required
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                placeholder="e.g. Primary Essential Hypertension, Dyslipidemia, Post-PTCA..."
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-teal-700 focus:outline-none"
              />

              {/* Quick Diagnosis Suggestion Chips */}
              <div className="flex items-center gap-1.5 flex-wrap pt-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Quick Chips:</span>
                {diagnosisSuggestions.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setDiagnosis(item)}
                    className="text-[10px] px-2 py-1 bg-slate-100 hover:bg-teal-50 hover:text-teal-900 hover:border-teal-300 text-slate-600 rounded-lg border border-slate-200/80 transition-all cursor-pointer font-medium"
                  >
                    + {item}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                    Chief Complaints
                  </label>
                  <input
                    type="text"
                    value={chiefComplaints}
                    onChange={(e) => setChiefComplaints(e.target.value)}
                    placeholder="e.g. Chest pain, exertional dyspnea..."
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-teal-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                    Clinical Observations
                  </label>
                  <input
                    type="text"
                    value={clinicalObservations}
                    onChange={(e) => setClinicalObservations(e.target.value)}
                    placeholder="e.g. BP high, chest clear..."
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-teal-700 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* 3. Medications & Dosage Builder (RxQuickAdd) */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Pill className="w-3.5 h-3.5 text-teal-700" />
                  <span>3. Prescribed Medications & Dosage Schedule ({medicines.length})</span>
                </label>
                <span className="text-[10px] text-teal-700 font-bold bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
                  Formulary Verified
                </span>
              </div>

              <RxQuickAdd
                medicines={medicines}
                onChange={setMedicines}
                category={category}
                onApplyPreset={(preset) => {
                  if (preset.chiefComplaints && !chiefComplaints) {
                    setChiefComplaints(preset.chiefComplaints);
                  }
                  if (preset.generalAdvice) {
                    setGeneralAdvice(preset.generalAdvice);
                  }
                  if (Array.isArray(preset.diagnoses) && preset.diagnoses.length > 0) {
                    const names = preset.diagnoses
                      .map((d) => d.diagnosisName || d.diagnosis)
                      .filter(Boolean);
                    if (names.length > 0) {
                      setDiagnosis(names.join(', '));
                    }
                  }
                }}
              />
            </div>

            {/* 4. Lifestyle & Dietary Instructions */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-teal-700" />
                  <span>4. Dietary & Lifestyle Instructions</span>
                </label>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold text-slate-500 uppercase">Language:</span>
                  <select
                    value={adviceLanguage}
                    onChange={(e) => setAdviceLanguage(e.target.value)}
                    className="px-2 py-0.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-teal-800 focus:ring-1 focus:ring-teal-700 focus:outline-none"
                  >
                    {languageOptions.map((lang) => (
                      <option key={lang} value={lang}>
                        {lang}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <textarea
                rows={2}
                value={generalAdvice}
                onChange={(e) => setGeneralAdvice(e.target.value)}
                placeholder="Enter customized patient lifestyle guidelines..."
                className="w-full p-3 bg-white border border-slate-200 rounded-2xl text-xs text-slate-800 focus:ring-2 focus:ring-teal-700 focus:outline-none"
              />

              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Add Advice:</span>
                {lifestyleSuggestions.map((adv, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleAppendLifestyle(adv)}
                    className="text-[10px] px-2 py-1 bg-emerald-50/70 hover:bg-emerald-100 text-emerald-800 rounded-lg border border-emerald-200 transition-all cursor-pointer font-medium"
                  >
                    + {adv}
                  </button>
                ))}
              </div>
            </div>

            {/* 5. Recommended Investigations & Lab Tests */}
            <div className="space-y-2 pt-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-teal-700" />
                <span>5. Recommended Investigations & Diagnostic Orders</span>
              </label>

              <input
                type="text"
                value={investigations}
                onChange={(e) => setInvestigations(e.target.value)}
                placeholder="e.g. Fasting Lipid Profile, HbA1c, ECG 12-lead..."
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-2xl text-xs text-slate-800 focus:ring-2 focus:ring-teal-700 focus:outline-none"
              />

              <div className="flex items-center gap-1.5 flex-wrap">
                {investigationOptions.map((test, idx) => {
                  const isSelected = investigations.includes(test);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleToggleInvestigation(test)}
                      className={`text-[10px] px-2 py-1 rounded-lg border transition-all cursor-pointer font-medium ${
                        isSelected
                          ? 'bg-teal-700 text-white border-teal-800 shadow-2xs'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                      }`}
                    >
                      {isSelected ? '✓ ' : '+ '}
                      {test}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 6. Follow-up Review */}
            <div className="space-y-2 pt-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-teal-700" />
                <span>6. Next Follow-Up Review</span>
              </label>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  placeholder="e.g. 30 Days (Review BP log and serum lipids)"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-teal-700 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Review Period:</span>
                {followUpPills.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setFollowUpDate(`${p} Review`)}
                    className="text-[10px] px-2.5 py-1 bg-slate-100 hover:bg-teal-50 hover:text-teal-900 text-slate-700 rounded-lg border border-slate-200 font-medium cursor-pointer transition-colors"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </form>

          {/* Pinned Sticky Action Footer */}
          <div className="flex items-center justify-between p-4 px-6 border-t border-slate-100 bg-slate-50 shrink-0">
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
              <ShieldCheck className="w-4 h-4 text-teal-700" />
              <span>Signed as <strong>{activeDoctor?.name || 'Dr. Doctor'}</strong></span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                form="rx-form"
                disabled={!patientName.trim() || isSubmitting}
                className="px-5 py-2.5 bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs hover:shadow-md flex items-center gap-2 transition-all cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>
                  {isSubmitting
                    ? 'Saving...'
                    : isEdit
                    ? 'Save Changes'
                    : 'Issue Official Prescription'}
                </span>
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
