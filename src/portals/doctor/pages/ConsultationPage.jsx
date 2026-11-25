import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDoctorStore } from '../stores/useDoctorStore';
import { DiagnosisSelector } from '../components/consultation/DiagnosisSelector';
import { LabOrderModal } from '../components/consultation/LabOrderModal';
import { PrescriptionPreviewModal } from '../components/prescriptions/PrescriptionPreviewModal';
import { StatusBadge } from '../components/common/StatusBadge';
import { FORMULARY_MEDICATIONS, ICD10_DIAGNOSES } from '../data/medicalDictionary';
import {
  Stethoscope,
  User,
  AlertTriangle,
  HeartPulse,
  FileCheck,
  TestTube2,
  Pill,
  Clock,
  CheckCircle2,
  Calendar,
  Save,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Sparkles,
  Zap,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  FileText,
  Activity,
  Check,
  Plus,
  Trash2,
  Search,
  X,
  Edit3,
  RotateCcw,
  Layers,
  ListFilter,
  Eye,
  Printer,
  ChevronDown,
  Info,
  Thermometer,
  Wind,
  Weight,
  Droplets,
  Heart,
  Users,
} from 'lucide-react';

// Enhanced 1-Click Clinical OPD Templates with Specialty Icons, Subtitles & Color Theming
const CLINICAL_TEMPLATES = [
  {
    id: 'general',
    label: 'General OPD',
    badge: 'General',
    subtitle: 'Fatigue • Malaise • Paracetamol',
    icon: Stethoscope,
    badgeColor: 'bg-teal-50 text-teal-800 border-teal-200',
    iconColor: 'bg-teal-50 text-teal-700 border-teal-200',
    borderColor: 'hover:border-teal-400',
    complaints: 'General fatigue, mild body ache, and malaise for 3 days. No fever, no cough, normal appetite.',
    observations: 'Conscious, oriented, afebrile. Chest clear bilaterally, vesicular breath sounds. S1 S2 heard normal, no murmurs.',
    diagnoses: [
      { code: 'R53.83', name: 'Other fatigue and malaise', category: 'General' },
    ],
    medicines: [
      {
        drugName: 'Paracetamol',
        dosage: '650mg',
        frequency: 'SOS (As needed)',
        duration: '3 Days',
        instructions: 'Take post food if headache or body ache',
      },
      {
        drugName: 'Multivitamin & Zinc Complex',
        dosage: '1 Tab',
        frequency: '1-0-0 (Morning)',
        duration: '15 Days',
        instructions: 'Take after breakfast with water',
      },
    ],
    labs: ['CBC (Complete Blood Count)'],
    advice: 'Adequate hydration (2.5L/day), balanced nutritious diet, 7-8 hours sleep.',
    followUpInDays: 7,
  },
  {
    id: 'htn-cardiac',
    label: 'Cardiology & HTN',
    badge: 'Cardio',
    subtitle: 'BP 140/90 • ECG • Statin',
    icon: HeartPulse,
    badgeColor: 'bg-rose-50 text-rose-800 border-rose-200',
    iconColor: 'bg-rose-50 text-rose-700 border-rose-200',
    borderColor: 'hover:border-rose-400',
    complaints: 'Occasional morning headache, mild palpitations on exertion for 2 weeks. No chest pain, no syncope, no orthopnea.',
    observations: 'BP: 140/90 mmHg, Pulse: 78/min regular. S1 S2 heard normal, no murmurs. JVP not elevated, no pedal edema.',
    diagnoses: [
      { code: 'I10', name: 'Essential (primary) hypertension', category: 'Cardiology' },
      { code: 'E78.5', name: 'Hyperlipidemia, unspecified', category: 'Metabolic' },
    ],
    medicines: [
      {
        drugName: 'Telmisartan + Amlodipine',
        dosage: '40mg/5mg',
        frequency: '1-0-0 (Morning)',
        duration: '30 Days',
        instructions: 'Take at fixed morning time after breakfast',
      },
      {
        drugName: 'Atorvastatin',
        dosage: '20mg',
        frequency: '0-0-1 (Night)',
        duration: '30 Days',
        instructions: 'Take post dinner with water',
      },
    ],
    labs: ['Lipid Profile', 'ECG 12-Lead', 'Serum Creatinine & Urea'],
    advice: 'Strict low salt diet (<2g/day), 30 mins brisk morning walk, maintain daily BP logbook, avoid stress.',
    followUpInDays: 14,
  },
  {
    id: 'fever-urti',
    label: 'Fever & Viral URTI',
    badge: 'Infectious',
    subtitle: 'Chills • Throat • Antibiotic',
    icon: Thermometer,
    badgeColor: 'bg-amber-50 text-amber-800 border-amber-200',
    iconColor: 'bg-amber-50 text-amber-700 border-amber-200',
    borderColor: 'hover:border-amber-400',
    complaints: 'Fever with chills for 2 days, sore throat, runny nose, dry cough. Generalized myalgia and headache.',
    observations: 'Temp: 101.2°F, Pharyngeal erythema present, tonsils mildly enlarged without exudate. Chest clear, no rhonchi.',
    diagnoses: [
      { code: 'J06.9', name: 'Acute upper respiratory infection, unspecified', category: 'Respiratory' },
    ],
    medicines: [
      {
        drugName: 'Paracetamol',
        dosage: '650mg',
        frequency: '1-0-1 (Twice daily)',
        duration: '5 Days',
        instructions: 'Take after meals for fever/pain',
      },
      {
        drugName: 'Amoxicillin + Clavulanic Acid',
        dosage: '625mg',
        frequency: '1-0-1 (Twice daily)',
        duration: '5 Days',
        instructions: 'Complete full 5-day antibiotic course post meals',
      },
      {
        drugName: 'Pantoprazole',
        dosage: '40mg',
        frequency: '1-0-0 (Empty stomach)',
        duration: '5 Days',
        instructions: 'Take 30 mins before breakfast',
      },
    ],
    labs: ['CBC (Complete Blood Count)'],
    advice: 'Warm saline gargles 3x/day, warm fluids, steam inhalation, rest, return if breathlessness develops.',
    followUpInDays: 5,
  },
  {
    id: 'gastritis',
    label: 'Gastritis & GERD',
    badge: 'GI',
    subtitle: 'Dyspepsia • Antacid • PPI',
    icon: Pill,
    badgeColor: 'bg-purple-50 text-purple-800 border-purple-200',
    iconColor: 'bg-purple-50 text-purple-700 border-purple-200',
    borderColor: 'hover:border-purple-400',
    complaints: 'Epigastric burning discomfort, acid reflux, postprandial bloating for 5 days. Aggravated by spicy food.',
    observations: 'Epigastric tenderness on deep palpation, abdomen soft, no rebound tenderness. Bowel sounds normal.',
    diagnoses: [
      { code: 'K29.70', name: 'Gastritis, unspecified, without bleeding', category: 'Gastroenterology' },
      { code: 'K21.9', name: 'Gastro-esophageal reflux disease without esophagitis', category: 'Gastroenterology' },
    ],
    medicines: [
      {
        drugName: 'Pantoprazole + Domperidone',
        dosage: '40mg/30mg',
        frequency: '1-0-0 (Empty stomach)',
        duration: '14 Days',
        instructions: 'Take 30 mins before morning breakfast',
      },
      {
        drugName: 'Antacid Gel / Suspension',
        dosage: '10ml',
        frequency: '1-1-1 (Post meals)',
        duration: '7 Days',
        instructions: 'Take 1 hour post meals and before bed as needed',
      },
    ],
    labs: ['Ultrasound Abdomen', 'CBC'],
    advice: 'Bland diet, avoid spicy/oily food, avoid caffeine, do not lie down immediately after meals.',
    followUpInDays: 7,
  },
  {
    id: 'follow-up',
    label: 'Routine Review',
    badge: 'Review',
    subtitle: 'Adherence • Stable • Refill',
    icon: CheckCircle2,
    badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    iconColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    borderColor: 'hover:border-emerald-400',
    complaints: 'Follow-up review for existing medication adherence and symptom stability. Prior lab reports reviewed.',
    observations: 'General condition stable. Vitals maintained within target ranges. No adverse drug reactions.',
    diagnoses: [
      { code: 'Z09', name: 'Encounter for follow-up examination after completed treatment', category: 'Follow-Up' },
    ],
    medicines: [],
    labs: [],
    advice: 'Continue current medication regimen as prescribed. Maintain healthy diet and active lifestyle.',
    followUpInDays: 30,
  },
];

// Common Rapid Lab Requisitions
const COMMON_LAB_TESTS = [
  'CBC (Complete Blood Count)',
  'Lipid Profile',
  'HbA1c & Fasting Glucose',
  'ECG 12-Lead',
  'Chest X-Ray (PA View)',
  '2D Echocardiogram',
  'Serum Creatinine & Urea',
  'Liver Function Tests (LFT)',
  'Thyroid Profile (TSH)',
  'Urine Routine & Micro',
];

export const ConsultationPage = () => {
  const {
    selectedPatientId,
    setSelectedPatientId,
    startConsultationForPatient,
    appointments = [],
    activeConsultation,
    updateConsultationDraft,
    completeConsultation,
    setActiveTab,
    addToast,
    activeDoctor,
  } = useDoctorStore();

  // Workflow states
  const [activeStep, setActiveStep] = useState(1); // 1: Notes (Opt), 2: Diagnosis (Opt), 3: Rx & Labs (Mandatory), 4: Advice & Review (Opt)
  const [viewMode, setViewMode] = useState('steps'); // 'steps' | 'all'
  const [isEditingVitals, setIsEditingVitals] = useState(false);
  const [isLabModalOpen, setIsLabModalOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isCompletedModalOpen, setIsCompletedModalOpen] = useState(false);
  const [consultationSeconds, setConsultationSeconds] = useState(240);
  const [lastSavedTime, setLastSavedTime] = useState('Just now');

  // Fast Rx Add inputs
  const [selectedMedId, setSelectedMedId] = useState('');
  const [customDrugName, setCustomDrugName] = useState('');
  const [dosage, setDosage] = useState('20mg');
  const [frequency, setFrequency] = useState('1-0-0 (Morning)');
  const [duration, setDuration] = useState('30 Days');
  const [instructions, setInstructions] = useState('Take after food with water');

  // Fast Diagnosis inputs
  const [diagSearch, setDiagSearch] = useState('');
  const [diagCategory, setDiagCategory] = useState('All');
  const [customDiagName, setCustomDiagName] = useState('');

  // Custom Lab test input
  const [customLabName, setCustomLabName] = useState('');

  // Active Patient Resolution
  const patientIndex = appointments.findIndex(
    (a) => String(a.patientId) === String(selectedPatientId) || String(a.id) === String(selectedPatientId)
  );
  const patient =
    patientIndex >= 0
      ? appointments[patientIndex]
      : (activeConsultation?.patientName ? activeConsultation : appointments[0]);

  // Validation: Rx & Lab Orders Mandatory check
  const hasMedications = (activeConsultation.provisionalMedicines?.length || 0) > 0;
  const hasLabs = (activeConsultation.orderedLabs?.length || 0) > 0;
  const hasRxOrLabs = hasMedications || hasLabs;

  // Consultation elapsed timer
  useEffect(() => {
    const timer = setInterval(() => {
      setConsultationSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (sec) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Keyboard shortcut: Ctrl + Enter to submit consultation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        handleSubmitConsultation();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeConsultation, hasRxOrLabs]);

  // Unified patient switcher handler
  const handleSelectPatient = (pid) => {
    if (!pid) return;
    if (startConsultationForPatient) {
      startConsultationForPatient(pid);
    } else if (setSelectedPatientId) {
      setSelectedPatientId(pid);
    }
    setConsultationSeconds(0);
  };

  // Navigate patient queue
  const handlePrevPatient = () => {
    if (patientIndex > 0) {
      const prevApt = appointments[patientIndex - 1];
      handleSelectPatient(prevApt.patientId || prevApt.id);
    }
  };

  const handleNextPatient = () => {
    if (patientIndex < appointments.length - 1) {
      const nextApt = appointments[patientIndex + 1];
      handleSelectPatient(nextApt.patientId || nextApt.id);
    }
  };

  // Quick template application (1-Click Fill)
  const handleApplyTemplate = (tmpl) => {
    updateConsultationDraft({
      chiefComplaints: tmpl.complaints,
      clinicalObservations: tmpl.observations,
      diagnoses: tmpl.diagnoses,
      provisionalMedicines: tmpl.medicines,
      orderedLabs: tmpl.labs,
      nursingInstructions: tmpl.advice,
      followUpInDays: tmpl.followUpInDays,
    });
    setLastSavedTime('Just now');
    addToast(`Applied preset: "${tmpl.label}". Details populated.`, 'success');
  };

  const handleResetConsultation = () => {
    updateConsultationDraft({
      chiefComplaints: '',
      clinicalObservations: '',
      diagnoses: [],
      provisionalMedicines: [],
      orderedLabs: [],
      nursingInstructions: '',
      followUpInDays: 14,
    });
    addToast('Cleared consultation draft fields to empty.', 'info');
  };

  // Quick-append helpers
  const handleAppendComplaint = (snippet) => {
    const current = activeConsultation.chiefComplaints || '';
    const updated = current.trim() ? `${current.trim()}, ${snippet}` : snippet;
    updateConsultationDraft({ chiefComplaints: updated });
    setLastSavedTime('Just now');
  };

  const handleAppendObservation = (snippet) => {
    const current = activeConsultation.clinicalObservations || '';
    const updated = current.trim() ? `${current.trim()}. ${snippet}` : snippet;
    updateConsultationDraft({ clinicalObservations: updated });
    setLastSavedTime('Just now');
  };

  const handleAppendAdvice = (snippet) => {
    const current = activeConsultation.nursingInstructions || '';
    const updated = current.trim() ? `${current.trim()}. ${snippet}` : snippet;
    updateConsultationDraft({ nursingInstructions: updated });
    setLastSavedTime('Just now');
  };

  // Medicine add/remove
  const handleSelectFormulary = (e) => {
    const medId = e.target.value;
    setSelectedMedId(medId);
    if (medId) {
      const med = FORMULARY_MEDICATIONS.find((m) => m.id === medId);
      if (med) {
        setCustomDrugName(med.name);
        setDosage(med.commonDosage);
        setFrequency(med.defaultFrequency);
        setDuration(med.defaultDuration);
        setInstructions(med.instructions);
      }
    }
  };

  const handleAddMedicine = (e) => {
    if (e) e.preventDefault();
    const drug = customDrugName.trim();
    if (!drug) return;

    const newMed = {
      id: `med-${Date.now()}`,
      drugName: drug,
      dosage,
      frequency,
      duration,
      instructions,
    };

    const currentMeds = activeConsultation.provisionalMedicines || [];
    updateConsultationDraft({
      provisionalMedicines: [...currentMeds, newMed],
    });

    setCustomDrugName('');
    setSelectedMedId('');
    setLastSavedTime('Just now');
    addToast(`Prescribed: ${drug}`, 'success');
  };

  const handleRemoveMedicine = (index) => {
    const currentMeds = activeConsultation.provisionalMedicines || [];
    const updated = currentMeds.filter((_, i) => i !== index);
    updateConsultationDraft({ provisionalMedicines: updated });
  };

  // Diagnosis add/remove
  const handleAddDiagnosis = (diag) => {
    const current = activeConsultation.diagnoses || [];
    if (!current.some((d) => d.code === diag.code)) {
      updateConsultationDraft({ diagnoses: [...current, diag] });
      setLastSavedTime('Just now');
    }
    setDiagSearch('');
  };

  const handleAddCustomDiagnosis = (e) => {
    if (e) e.preventDefault();
    if (!customDiagName.trim()) return;
    const custom = {
      code: 'PROV-' + Math.floor(100 + Math.random() * 900),
      name: customDiagName.trim(),
      category: 'Provisional Clinical',
    };
    const current = activeConsultation.diagnoses || [];
    updateConsultationDraft({ diagnoses: [...current, custom] });
    setCustomDiagName('');
    setLastSavedTime('Just now');
  };

  const handleRemoveDiagnosis = (code) => {
    const current = activeConsultation.diagnoses || [];
    updateConsultationDraft({
      diagnoses: current.filter((d) => d.code !== code),
    });
  };

  // Lab test toggle
  const handleToggleLab = (testName) => {
    const current = activeConsultation.orderedLabs || [];
    let updated;
    if (current.includes(testName)) {
      updated = current.filter((t) => t !== testName);
    } else {
      updated = [...current, testName];
    }
    updateConsultationDraft({ orderedLabs: updated });
    setLastSavedTime('Just now');
  };

  const handleAddCustomLab = (e) => {
    if (e) e.preventDefault();
    if (!customLabName.trim()) return;
    const test = customLabName.trim();
    const current = activeConsultation.orderedLabs || [];
    if (!current.includes(test)) {
      updateConsultationDraft({ orderedLabs: [...current, test] });
      addToast(`Requisitioned: ${test}`, 'info');
    }
    setCustomLabName('');
  };

  // Build the complete preview prescription object
  const previewPrescription = {
    id: `rx-preview-${patient?.patientId || patient?.id || 'temp'}`,
    rxNumber: activeConsultation.rxNumber || null,
    patientId: patient?.patientId || patient?.id,
    patientName: patient?.patientName || 'Patient',
    uhid: patient?.uhid || 'LH-2026-UNKNOWN',
    age: patient?.age || 35,
    gender: patient?.gender || 'Male',
    phone: patient?.phone || '+91 98450 12345',
    date: new Date().toISOString().split('T')[0],
    diagnosis:
      activeConsultation.diagnoses?.map((d) => d.name).join(', ') ||
      activeConsultation.chiefComplaints ||
      'General OPD Clinical Review',
    doctorName: activeDoctor?.name || 'Dr. Doctor',
    speciality: activeDoctor?.department || activeDoctor?.specialization || 'General Medicine',
    medicines: activeConsultation.provisionalMedicines || [],
    orderedLabs: activeConsultation.orderedLabs || [],
    generalAdvice: activeConsultation.nursingInstructions || 'Adequate hydration, follow prescribed medicine schedule.',
    advice: activeConsultation.nursingInstructions || 'Adequate hydration, follow prescribed medicine schedule.',
    followUpDate: `${activeConsultation.followUpInDays || 14} Days`,
    followUpDays: activeConsultation.followUpInDays || 14,
    vitals: patient?.vitals || null,
    vitalsBp: patient?.vitals?.bp,
    vitalsPulse: patient?.vitals?.pulse,
    vitalsSpo2: patient?.vitals?.spo2,
    vitalsTemp: patient?.vitals?.temp,
    vitalsWeight: patient?.vitals?.weight,
    vitalsBmi: patient?.vitals?.bmi,
    status: 'Active',
  };

  // Open Prescription Preview Modal
  const handleOpenPreview = () => {
    if (!hasRxOrLabs) {
      addToast('Rx & Lab Orders are mandatory! Please add at least one medication or lab order first.', 'info');
      setActiveStep(3);
      return;
    }
    setIsPreviewOpen(true);
  };

  // Submit Consultation Action (Validates mandatory Rx & Lab Orders)
  const handleSubmitConsultation = () => {
    if (!hasRxOrLabs) {
      addToast('Rx & Lab Orders are mandatory! Please prescribe at least one medication or lab investigation before submitting.', 'error');
      setActiveStep(3);
      return;
    }

    completeConsultation({
      chiefComplaints: activeConsultation.chiefComplaints || 'General OPD consultation review',
      clinicalObservations: activeConsultation.clinicalObservations || 'Systemic clinical examination completed.',
      diagnoses:
        activeConsultation.diagnoses?.length > 0
          ? activeConsultation.diagnoses
          : [{ code: 'Z00.00', name: 'General medical examination without abnormal findings', category: 'General' }],
      provisionalMedicines: activeConsultation.provisionalMedicines || [],
      orderedLabs: activeConsultation.orderedLabs || [],
      nursingInstructions: activeConsultation.nursingInstructions || 'Follow prescribed medication regimen and hydration.',
      followUpInDays: activeConsultation.followUpInDays || 14,
    });

    setIsCompletedModalOpen(true);
    addToast('Consultation submitted successfully. Official prescription generated & signed.', 'success');
  };

  const targetMinutes = 15;
  const isOvertime = consultationSeconds > targetMinutes * 60;

  // Filter diagnoses for search
  const filteredDiagnoses = ICD10_DIAGNOSES.filter((d) => {
    const matchesQuery =
      d.name.toLowerCase().includes(diagSearch.toLowerCase()) ||
      d.code.toLowerCase().includes(diagSearch.toLowerCase()) ||
      d.category.toLowerCase().includes(diagSearch.toLowerCase());
    const matchesCategory =
      diagCategory === 'All' ? true : d.category.toLowerCase().includes(diagCategory.toLowerCase());
    return matchesQuery && matchesCategory;
  });

  // Patient vitals safe fallback
  const vitals = patient?.vitals || {
    bp: '120/80',
    pulse: '72',
    spo2: '98',
    temp: '98.6',
    rbs: '110',
    weight: '70',
    bmi: '24.2',
  };

  // Patient details safe fallbacks for clean display
  const patientAgeDisplay = patient?.age ? `${patient.age} yrs` : '0 yrs';
  const patientGenderDisplay = patient?.gender || 'Male';
  const patientUhidDisplay = patient?.uhid || patient?.patientMRN || 'LH-2026-0045';
  const patientNameDisplay = patient?.patientName || patient?.name || 'Walk-in Patient';
  const patientTokenDisplay = patient?.tokenNumber || (patientIndex >= 0 ? `TK-${String(patientIndex + 1).padStart(2, '0')}` : 'TK-01');
  const patientPhoneDisplay = patient?.phone || 'Not provided';
  const patientBloodDisplay = patient?.bloodGroup || 'B+';
  const hasAllergies = Boolean(
    patient?.allergies &&
    (Array.isArray(patient.allergies)
      ? patient.allergies.length > 0 && !patient.allergies.some(a => ['nkda', 'none', 'no known drug allergies'].includes(String(a).trim().toLowerCase()))
      : !['nkda', 'none', 'no known drug allergies'].includes(String(patient.allergies).trim().toLowerCase()))
  );
  const allergyText = hasAllergies
    ? (Array.isArray(patient.allergies) ? patient.allergies.join(', ') : patient.allergies)
    : 'No known drug allergies';

  // Helper to safely strip repeated units (prevents "bpm bpm", "°F°F", etc.)
  const cleanBp = String(vitals.bp || '120/80').replace(/\s*mmHg/gi, '').trim();
  const cleanPulse = String(vitals.pulse || '72').replace(/\s*bpm/gi, '').trim();
  const cleanSpo2 = String(vitals.spo2 || '98').replace(/%/g, '').replace(/\s*SpO2/gi, '').trim();
  const cleanTemp = String(vitals.temp || '98.6').replace(/°F/gi, '').replace(/°/g, '').replace(/F/gi, '').trim();
  const cleanRbs = String(vitals.rbs || '110').replace(/\s*mg\/dL/gi, '').trim();
  const cleanWeight = String(vitals.weight || '70').replace(/\s*kg/gi, '').trim();
  const cleanBmi = String(vitals.bmi || '24.2').trim();

  // Stepper tabs definition: Step 3 is explicitly marked Mandatory
  const STEPS = [
    { id: 1, label: 'Clinical Notes', icon: HeartPulse, isComplete: Boolean(activeConsultation.chiefComplaints), isMandatory: false },
    { id: 2, label: 'Diagnosis (ICD-10)', icon: FileCheck, isComplete: (activeConsultation.diagnoses?.length || 0) > 0, isMandatory: false },
    { id: 3, label: 'Rx & Lab Orders', icon: Pill, isComplete: hasRxOrLabs, isMandatory: true },
    { id: 4, label: 'Advice & Sign', icon: ShieldCheck, isComplete: Boolean(activeConsultation.nursingInstructions), isMandatory: false },
  ];

  return (
    <div className="space-y-4">
      {/* ============================================================== */}
      {/* 1. TOP BAR: Dashboard, Patient Switcher & Consult Timer        */}
      {/* ============================================================== */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Dashboard Return Button */}
        <button
          type="button"
          onClick={() => setActiveTab('dashboard')}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-slate-700 hover:text-teal-900 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200/90 transition-all cursor-pointer shadow-2xs shrink-0 self-start sm:self-center"
          title="Return to Doctor Dashboard"
        >
          <ArrowLeft className="w-4 h-4 text-slate-600" />
          <span>Dashboard</span>
        </button>

        {/* Patient Switcher (Previous / Next + Dropdown) */}
        <div className="flex items-center gap-1.5 bg-slate-50 p-1 rounded-xl border border-slate-200/90 shadow-2xs justify-center flex-1 max-w-md mx-auto">
          <button
            type="button"
            onClick={handlePrevPatient}
            disabled={patientIndex <= 0}
            className="p-1.5 hover:bg-white rounded-lg text-slate-600 hover:text-teal-800 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer transition-colors"
            title="Previous Patient in Queue"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="relative flex-1">
            <select
              value={selectedPatientId || patient?.patientId || patient?.id}
              onChange={(e) => handleSelectPatient(e.target.value)}
              className="w-full pl-8 pr-8 py-1.5 bg-white border border-slate-200 hover:border-teal-400 rounded-lg text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-700 cursor-pointer shadow-2xs transition-colors appearance-none text-center"
            >
              {appointments.map((a, i) => (
                <option key={a.id || a.patientId} value={a.patientId || a.id}>
                  #{a.tokenNumber || `TK-${String(i + 1).padStart(2, '0')}`} - {a.patientName} ({a.status || 'In-Room'})
                </option>
              ))}
            </select>
            <User className="w-3.5 h-3.5 text-teal-700 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <button
            type="button"
            onClick={handleNextPatient}
            disabled={patientIndex >= appointments.length - 1}
            className="p-1.5 hover:bg-white rounded-lg text-slate-600 hover:text-teal-800 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer transition-colors"
            title="Next Patient in Queue"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Consult Timer */}
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/90 text-xs font-mono font-bold text-slate-800 shadow-2xs shrink-0 self-end sm:self-center">
          <Clock className={`w-4 h-4 ${isOvertime ? 'text-rose-600 animate-pulse' : 'text-teal-700'}`} />
          <span>{formatTimer(consultationSeconds)}</span>
          <span className="text-[11px] text-slate-400 font-sans font-normal">/ 15m</span>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. PATIENT CARD: Grouped Details & Calm Green Allergy Box     */}
      {/* ============================================================== */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left: Patient Name, Token, Demographics */}
        <div className="space-y-2">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {patientNameDisplay}
            </h1>
            <span className="px-2.5 py-0.5 rounded-lg bg-teal-800 text-white font-mono font-bold text-xs shadow-2xs">
              {patientTokenDisplay}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600 flex-wrap font-medium">
            <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-semibold">
              {patientAgeDisplay} • {patientGenderDisplay}
            </span>
            <span className="text-slate-300">•</span>
            <span>
              Blood: <strong className="text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">{patientBloodDisplay}</strong>
            </span>
            <span className="text-slate-300">•</span>
            <span>Phone: <strong className="text-slate-800">{patientPhoneDisplay}</strong></span>
            <span className="text-slate-300">•</span>
            <span className="font-mono text-slate-500 bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
              UHID: {patientUhidDisplay}
            </span>
          </div>
        </div>

        {/* Right: Allergy Notice (Calm Green Box) */}
        <div className="shrink-0">
          {hasAllergies ? (
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold shadow-2xs">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>Allergies: {allergyText}</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold shadow-2xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>No known drug allergies</span>
            </div>
          )}
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. VITALS: Six Equal Tiles with Clean Units & Status Tags     */}
      {/* ============================================================== */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-3">
        <div className="flex items-center justify-between pb-1">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-teal-700" />
            <span className="text-xs font-black uppercase tracking-wider text-slate-800">
              Patient Vitals
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsEditingVitals(!isEditingVitals)}
            className="text-xs font-bold text-teal-800 hover:text-teal-950 flex items-center gap-1.5 cursor-pointer bg-teal-50/70 hover:bg-teal-100/70 px-2.5 py-1 rounded-lg border border-teal-200 transition-colors"
          >
            <Edit3 className="w-3.5 h-3.5 text-teal-700" />
            <span>{isEditingVitals ? 'Done Adjusting' : 'Adjust Vitals'}</span>
          </button>
        </div>

        {/* 6 Equal Vitals Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {/* 1. Blood Pressure */}
          <div className="bg-slate-50/70 rounded-xl border border-slate-200/80 p-3 space-y-1.5 flex flex-col justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Blood pressure
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-black text-slate-900 tracking-tight font-mono">
                {cleanBp}
              </span>
              <span className="text-[11px] text-slate-400 font-medium">mmHg</span>
            </div>
            <span className="inline-block w-fit text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
              Optimal
            </span>
          </div>

          {/* 2. Heart rate */}
          <div className="bg-slate-50/70 rounded-xl border border-slate-200/80 p-3 space-y-1.5 flex flex-col justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Heart rate
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-black text-slate-900 tracking-tight font-mono">
                {cleanPulse}
              </span>
              <span className="text-[11px] text-slate-400 font-medium">bpm</span>
            </div>
            <span className="inline-block w-fit text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
              Normal
            </span>
          </div>

          {/* 3. Oxygen (SpO2) */}
          <div className="bg-slate-50/70 rounded-xl border border-slate-200/80 p-3 space-y-1.5 flex flex-col justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Oxygen (SpO2)
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-black text-slate-900 tracking-tight font-mono">
                {cleanSpo2}
              </span>
              <span className="text-[11px] text-slate-400 font-medium">%</span>
            </div>
            <span className="inline-block w-fit text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
              Normal
            </span>
          </div>

          {/* 4. Temperature */}
          <div className="bg-slate-50/70 rounded-xl border border-slate-200/80 p-3 space-y-1.5 flex flex-col justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Temperature
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-black text-slate-900 tracking-tight font-mono">
                {cleanTemp}
              </span>
              <span className="text-[11px] text-slate-400 font-medium">°F</span>
            </div>
            <span className="inline-block w-fit text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
              Normal
            </span>
          </div>

          {/* 5. Blood sugar */}
          <div className="bg-slate-50/70 rounded-xl border border-slate-200/80 p-3 space-y-1.5 flex flex-col justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Blood sugar
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-black text-slate-900 tracking-tight font-mono">
                {cleanRbs}
              </span>
              <span className="text-[11px] text-slate-400 font-medium">mg/dL</span>
            </div>
            <span className="inline-block w-fit text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
              Recorded
            </span>
          </div>

          {/* 6. Weight */}
          <div className="bg-slate-50/70 rounded-xl border border-slate-200/80 p-3 space-y-1.5 flex flex-col justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Weight
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-black text-slate-900 tracking-tight font-mono">
                {cleanWeight}
              </span>
              <span className="text-[11px] text-slate-400 font-medium">kg</span>
            </div>
            <span className="inline-block w-fit text-[10px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
              BMI {cleanBmi}
            </span>
          </div>
        </div>

        {/* Inline Vitals Editor (Collapsible) */}
        {isEditingVitals && (
          <div className="p-3 bg-slate-50 rounded-xl border border-teal-200 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs">
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">BP (mmHg)</label>
              <input
                type="text"
                value={vitals.bp || ''}
                onChange={(e) => updateConsultationDraft({ vitals: { ...vitals, bp: e.target.value } })}
                className="w-full px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Pulse (bpm)</label>
              <input
                type="text"
                value={vitals.pulse || ''}
                onChange={(e) => updateConsultationDraft({ vitals: { ...vitals, pulse: e.target.value } })}
                className="w-full px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">SpO2 (%)</label>
              <input
                type="text"
                value={vitals.spo2 || ''}
                onChange={(e) => updateConsultationDraft({ vitals: { ...vitals, spo2: e.target.value } })}
                className="w-full px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Temp (°F)</label>
              <input
                type="text"
                value={vitals.temp || ''}
                onChange={(e) => updateConsultationDraft({ vitals: { ...vitals, temp: e.target.value } })}
                className="w-full px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Sugar (mg/dL)</label>
              <input
                type="text"
                value={vitals.rbs || ''}
                onChange={(e) => updateConsultationDraft({ vitals: { ...vitals, rbs: e.target.value } })}
                className="w-full px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Weight (kg)</label>
              <input
                type="text"
                value={vitals.weight || ''}
                onChange={(e) => updateConsultationDraft({ vitals: { ...vitals, weight: e.target.value } })}
                className="w-full px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold"
              />
            </div>
          </div>
        )}
      </div>

      {/* ============================================================== */}
      {/* 4. TEMPLATES: Start with a Template (5 Equal Cards)          */}
      {/* ============================================================== */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
              Start with a template
            </h3>
            <p className="text-xs text-slate-500">
              Click any preset to prefill complaints, examination, ICD-10 and medications — everything remains fully editable.
            </p>
          </div>

          <button
            type="button"
            onClick={handleResetConsultation}
            className="px-3 py-1.5 text-slate-600 hover:text-rose-600 bg-slate-50 hover:bg-rose-50 rounded-xl text-xs font-bold border border-slate-200 transition-colors flex items-center gap-1.5 self-start sm:self-center cursor-pointer shadow-2xs shrink-0"
            title="Clear all consultation fields to blank draft"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Draft</span>
          </button>
        </div>

        {/* 5 Equal Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {CLINICAL_TEMPLATES.map((tmpl) => {
            const Icon = tmpl.icon;
            return (
              <button
                key={tmpl.id}
                type="button"
                onClick={() => handleApplyTemplate(tmpl)}
                className={`p-3.5 bg-slate-50/70 hover:bg-white rounded-xl border border-slate-200/90 ${tmpl.borderColor} transition-all duration-150 cursor-pointer text-left shadow-2xs hover:shadow-sm hover:-translate-y-0.5 active:scale-98 group flex flex-col justify-between space-y-2.5`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className={`w-8 h-8 rounded-lg ${tmpl.iconColor} border flex items-center justify-center shrink-0 shadow-2xs transition-transform group-hover:scale-105`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${tmpl.badgeColor}`}>
                    {tmpl.badge}
                  </span>
                </div>

                <div>
                  <span className="text-xs font-black text-slate-900 group-hover:text-teal-900 block tracking-tight">
                    {tmpl.label}
                  </span>
                  <span className="text-[11px] text-slate-500 font-medium block truncate mt-0.5">
                    {tmpl.subtitle}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. STEPPER & VIEW MODE SELECTOR (Clean Buttons, No Scroll)     */}
      {/* ============================================================== */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-2.5 rounded-2xl border border-slate-200 shadow-2xs">
        {/* Step Navigation Tabs - Clean Non-scrolling buttons matching reference */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          {STEPS.map((step) => {
            const isActive = activeStep === step.id;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveStep(step.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${isActive
                    ? 'bg-teal-800 text-white shadow-xs'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`}
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 ${isActive
                      ? 'bg-white text-teal-900'
                      : step.isComplete
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                >
                  {step.isComplete ? '✓' : step.id}
                </span>

                <span className="whitespace-nowrap">{step.label}</span>

                {step.isMandatory && !isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" title="Mandatory section" />
                )}
              </button>
            );
          })}
        </div>

        {/* Right Controls: < 1 of 4 > Step Navigator (Image 8) + View Mode Toggle */}
        <div className="flex items-center gap-2.5 self-end md:self-center shrink-0">
          {/* < 1 of 4 > Navigation Pill */}
          <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-full px-2 py-0.5 shadow-2xs">
            <button
              type="button"
              onClick={() => setActiveStep((prev) => Math.max(1, prev - 1))}
              disabled={activeStep === 1}
              className="p-1 rounded-full hover:bg-slate-100 text-slate-600 disabled:opacity-25 disabled:hover:bg-transparent cursor-pointer transition-colors"
              title="Previous Step"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-black text-slate-800 font-mono px-1">
              {activeStep} of 4
            </span>
            <button
              type="button"
              onClick={() => setActiveStep((prev) => Math.min(4, prev + 1))}
              disabled={activeStep === 4}
              className="p-1 rounded-full hover:bg-slate-100 text-slate-600 disabled:opacity-25 disabled:hover:bg-transparent cursor-pointer transition-colors"
              title="Next Step"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* View Mode Toggle: Step-by-Step vs All-in-One */}
          <div className="flex items-center gap-0.5 bg-slate-100 p-0.5 rounded-xl">
            <button
              type="button"
              onClick={() => setViewMode('steps')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${viewMode === 'steps' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-900'
                }`}
            >
              Steps
            </button>
            <button
              type="button"
              onClick={() => setViewMode('all')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${viewMode === 'all' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-900'
                }`}
            >
              All
            </button>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 4. WORKSTATION MAIN CONTENT (Guided Steps or All Sections)      */}
      {/* ============================================================== */}
      <div className="space-y-4">
        {/* ------------------------------------------------------------ */}
        {/* STEP 1: CLINICAL NOTES & PHYSICAL EXAMINATION (OPTIONAL)     */}
        {/* ------------------------------------------------------------ */}
        {(viewMode === 'all' || activeStep === 1) && (
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-800">
                  <HeartPulse className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                      1. Clinical Notes & Physical Examination
                    </h3>
                    <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.2 rounded">
                      Optional (Can Skip)
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Record chief presenting complaints and examination findings, or skip directly to Rx & Lab Orders.
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-mono text-slate-400">Step 1 of 4</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Complaints Box */}
              <div className="space-y-2 p-3.5 bg-slate-50/60 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                    <span>Chief Complaints & Symptoms</span>
                  </label>
                  <span className="text-[10px] text-slate-400 font-mono">Auto-saved</span>
                </div>

                {/* Quick Symptom Chips */}
                <div className="flex flex-wrap gap-1">
                  {[
                    'Chest Heaviness',
                    'Exertional Dyspnea',
                    'Palpitations',
                    'Fever & Chills',
                    'Headache',
                    'Pedal Edema',
                    'Dry Cough',
                    'Fatigue',
                  ].map((symptom) => (
                    <button
                      type="button"
                      key={symptom}
                      onClick={() => handleAppendComplaint(symptom)}
                      className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-white hover:bg-teal-50 text-slate-700 hover:text-teal-900 border border-slate-200 hover:border-teal-300 transition-all cursor-pointer flex items-center gap-1"
                    >
                      <Plus className="w-2.5 h-2.5 text-teal-600" />
                      <span>{symptom}</span>
                    </button>
                  ))}
                </div>

                <textarea
                  rows={4}
                  value={activeConsultation.chiefComplaints || ''}
                  onChange={(e) => {
                    updateConsultationDraft({ chiefComplaints: e.target.value });
                    setLastSavedTime('Just now');
                  }}
                  placeholder="Type complaints, or skip to Step 3 if you just want to prescribe medicines..."
                  className="w-full p-3 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-700 placeholder:text-slate-400"
                />
              </div>

              {/* Physical Exam Box */}
              <div className="space-y-2 p-3.5 bg-slate-50/60 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                    <span>Physical Examination & Findings</span>
                  </label>
                  <span className="text-[10px] text-slate-400 font-mono">Systemic Exam</span>
                </div>

                {/* Quick Finding Chips */}
                <div className="flex flex-wrap gap-1">
                  {[
                    'S1 S2 Normal, No Murmurs',
                    'Vesicular Breath Sounds',
                    'JVP Not Elevated',
                    'Pedal Edema Negative',
                    'Radial Pulses Synchronous',
                    'Soft Non-tender Abdomen',
                  ].map((finding) => (
                    <button
                      type="button"
                      key={finding}
                      onClick={() => handleAppendObservation(finding)}
                      className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-white hover:bg-teal-50 text-slate-700 hover:text-teal-900 border border-slate-200 hover:border-teal-300 transition-all cursor-pointer flex items-center gap-1"
                    >
                      <Plus className="w-2.5 h-2.5 text-teal-600" />
                      <span>{finding}</span>
                    </button>
                  ))}
                </div>

                <textarea
                  rows={4}
                  value={activeConsultation.clinicalObservations || ''}
                  onChange={(e) => {
                    updateConsultationDraft({ clinicalObservations: e.target.value });
                    setLastSavedTime('Just now');
                  }}
                  placeholder="Physical exam observations, auscultation, peripheral pulses..."
                  className="w-full p-3 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-700 placeholder:text-slate-400"
                />
              </div>
            </div>

            {viewMode === 'steps' && (
              <div className="flex justify-between items-center pt-2">
                <button
                  type="button"
                  onClick={() => setActiveStep(3)}
                  className="text-xs font-bold text-slate-500 hover:text-teal-800 underline cursor-pointer"
                >
                  Skip to Mandatory Rx & Lab Orders →
                </button>

                <button
                  type="button"
                  onClick={() => setActiveStep(2)}
                  className="px-4 py-2 bg-teal-800 hover:bg-teal-900 text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Next: Diagnosis</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* ------------------------------------------------------------ */}
        {/* STEP 2: ICD-10 DIAGNOSES & CLINICAL ASSESSMENT (OPTIONAL)     */}
        {/* ------------------------------------------------------------ */}
        {(viewMode === 'all' || activeStep === 2) && (
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-800">
                  <FileCheck className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                      2. Provisional & Final Diagnoses (ICD-10)
                    </h3>
                    <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.2 rounded">
                      Optional (Can Skip)
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Select ICD-10 codes, enter custom impressions, or skip directly to Rx & Lab Orders.
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-mono font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
                {activeConsultation.diagnoses?.length || 0} Selected
              </span>
            </div>

            {/* Selected Diagnoses List */}
            <div className="p-3 bg-slate-50/70 rounded-xl border border-slate-200 min-h-[46px] flex flex-wrap items-center gap-2">
              {(activeConsultation.diagnoses?.length || 0) === 0 ? (
                <span className="text-xs text-slate-400 italic flex items-center gap-1.5">
                  <Bookmark className="w-3.5 h-3.5 text-slate-300" />
                  No diagnosis added yet (Optional). Select below or skip to Step 3.
                </span>
              ) : (
                activeConsultation.diagnoses.map((diag) => (
                  <span
                    key={diag.code}
                    className="inline-flex items-center gap-1.5 bg-white border border-teal-200 px-3 py-1 rounded-xl text-xs font-semibold shadow-2xs"
                  >
                    <span className="text-slate-800">{diag.name}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveDiagnosis(diag.code)}
                      className="p-0.5 hover:bg-rose-50 hover:text-rose-600 rounded text-slate-400 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))
              )}
            </div>

            {/* Popular Diagnoses Chips */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Popular Common Diagnoses:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { code: 'I10', name: 'Essential (primary) hypertension' },
                  { code: 'E11.9', name: 'Type 2 diabetes mellitus' },
                  { code: 'J06.9', name: 'Acute upper respiratory infection' },
                  { code: 'I25.10', name: 'Atherosclerotic heart disease (CAD)' },
                  { code: 'E78.5', name: 'Hyperlipidemia' },
                  { code: 'K29.70', name: 'Gastritis, unspecified' },
                  { code: 'I20.9', name: 'Angina pectoris' },
                ].map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => handleAddDiagnosis(item)}
                    className="text-[11px] font-bold px-2.5 py-1 rounded-xl bg-slate-50 hover:bg-teal-50 text-slate-700 hover:text-teal-900 border border-slate-200 transition-all cursor-pointer flex items-center gap-1"
                  >
                    <Plus className="w-2.5 h-2.5 text-teal-600" />
                    <span>{item.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Search ICD-10 & Custom Add */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-1">
              <div className="md:col-span-8 relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={diagSearch}
                  onChange={(e) => setDiagSearch(e.target.value)}
                  placeholder="Search ICD-10 code, disease name, keyword (e.g. Hypertension, I10, Asthma)..."
                  className="w-full pl-9 pr-3 py-2 bg-slate-50/60 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-700"
                />

                {diagSearch && (
                  <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-48 overflow-y-auto z-20 divide-y divide-slate-100">
                    {filteredDiagnoses.length === 0 ? (
                      <p className="p-3 text-xs text-slate-400">No matching diagnoses found.</p>
                    ) : (
                      filteredDiagnoses.map((d) => (
                        <div
                          key={d.code}
                          onClick={() => handleAddDiagnosis(d)}
                          className="p-2.5 hover:bg-teal-50 flex items-center justify-between cursor-pointer text-xs"
                        >
                          <div>
                            <span className="font-bold text-slate-900">{d.name}</span>
                            <span className="text-[10px] text-slate-400 block">{d.category}</span>
                          </div>
                          <span className="font-mono text-[10px] font-black text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                            {d.code}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Custom Diagnosis */}
              <div className="md:col-span-4 flex items-center gap-1.5">
                <input
                  type="text"
                  value={customDiagName}
                  onChange={(e) => setCustomDiagName(e.target.value)}
                  placeholder="Or custom diagnosis..."
                  className="w-full px-3 py-2 bg-slate-50/60 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-700"
                />
                <button
                  type="button"
                  onClick={handleAddCustomDiagnosis}
                  className="px-3 py-2 bg-teal-800 hover:bg-teal-900 text-white rounded-xl text-xs font-bold shrink-0 cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>

            {viewMode === 'steps' && (
              <div className="flex justify-between items-center pt-2">
                <button
                  type="button"
                  onClick={() => setActiveStep(1)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
                >
                  ← Back to Notes
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStep(3)}
                  className="px-4 py-2 bg-teal-800 hover:bg-teal-900 text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Next: Rx & Labs (Mandatory *)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* ------------------------------------------------------------ */}
        {/* STEP 3: PRESCRIPTIONS & DIAGNOSTIC LAB ORDERS (MANDATORY *)  */}
        {/* ------------------------------------------------------------ */}
        {(viewMode === 'all' || activeStep === 3) && (
          <div className="bg-white rounded-2xl border-2 border-teal-600/90 shadow-sm p-5 space-y-5">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-teal-100 text-teal-900 border border-teal-300 flex items-center justify-center">
                  <Pill className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                      3. Medication Prescription & Diagnostic Investigations
                    </h3>
                    <span className="text-[10px] font-black text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full">
                      Mandatory to Fill *
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Add at least one prescription drug or diagnostic test. This section is required before submitting.
                  </p>
                </div>
              </div>
              <span className={`text-[11px] font-mono font-bold px-2.5 py-1 rounded-lg border ${hasRxOrLabs ? 'bg-emerald-50 text-emerald-800 border-emerald-200 font-black' : 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
                }`}>
                {hasRxOrLabs ? '✓ Requirements Satisfied' : '⚠️ Action Required'}
              </span>
            </div>

            {/* Quick Add Medication Form */}
            <div className="p-4 bg-slate-50/70 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Pill className="w-3.5 h-3.5 text-teal-700" />
                  <span>Prescribe Medication *</span>
                </span>
                <span className="text-[10px] text-slate-400 font-medium">Select formulary or type custom</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
                {/* Pick Formulary */}
                <div className="md:col-span-4">
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Drug Name / Formulary</label>
                  <select
                    value={selectedMedId}
                    onChange={handleSelectFormulary}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-700 cursor-pointer"
                  >
                    <option value="">-- Choose From Formulary --</option>
                    {FORMULARY_MEDICATIONS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.commonDosage})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Custom Drug Input */}
                <div className="md:col-span-4">
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Or Custom Drug Name</label>
                  <input
                    type="text"
                    value={customDrugName}
                    onChange={(e) => setCustomDrugName(e.target.value)}
                    placeholder="e.g. Paracetamol, Metoprolol 25mg..."
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-700"
                  />
                </div>

                {/* Dosage */}
                <div className="md:col-span-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Dosage / Strength</label>
                  <input
                    type="text"
                    value={dosage}
                    onChange={(e) => setDosage(e.target.value)}
                    placeholder="e.g. 500mg, 20mg"
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-700"
                  />
                </div>

                {/* Frequency */}
                <div className="md:col-span-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Frequency</label>
                  <select
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-700 cursor-pointer"
                  >
                    <option value="1-0-0 (Morning)">1-0-0 (Morning)</option>
                    <option value="0-0-1 (Night)">0-0-1 (Night)</option>
                    <option value="1-0-1 (Twice daily)">1-0-1 (Twice daily)</option>
                    <option value="1-1-1 (Thrice daily)">1-1-1 (Thrice daily)</option>
                    <option value="SOS (As needed)">SOS (As needed)</option>
                  </select>
                </div>

                {/* Duration */}
                <div className="md:col-span-3">
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Duration</label>
                  <div className="flex gap-1">
                    {['3 Days', '5 Days', '14 Days', '30 Days'].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDuration(d)}
                        className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${duration === d ? 'bg-teal-800 text-white border-teal-800' : 'bg-white text-slate-700 border-slate-200'
                          }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Instructions */}
                <div className="md:col-span-7">
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Instructions</label>
                  <input
                    type="text"
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    placeholder="e.g. Take post breakfast with water"
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-700"
                  />
                </div>

                {/* Add Button */}
                <div className="md:col-span-2 flex items-end">
                  <button
                    type="button"
                    onClick={handleAddMedicine}
                    disabled={!customDrugName.trim()}
                    className="w-full py-1.5 bg-teal-800 hover:bg-teal-900 disabled:opacity-40 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Drug</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Prescribed Medicines Table */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-800 uppercase tracking-wider block">
                  Prescribed Drug Regimen ({activeConsultation.provisionalMedicines?.length || 0}):
                </span>
                {hasMedications && (
                  <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                    <Check className="w-3 h-3 text-emerald-600" />
                    <span>Formulary verified</span>
                  </span>
                )}
              </div>

              {(activeConsultation.provisionalMedicines?.length || 0) === 0 ? (
                <div className="p-4 bg-slate-50 rounded-xl border border-dashed border-slate-300 text-center space-y-1">
                  <p className="text-xs font-bold text-slate-600">
                    No prescription medications added yet.
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Use the form above, select from formulary, or click any 1-Click Clinical Preset to populate drugs.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="px-3 py-2">#</th>
                        <th className="px-3 py-2">Drug Name</th>
                        <th className="px-3 py-2">Dosage</th>
                        <th className="px-3 py-2">Frequency</th>
                        <th className="px-3 py-2">Duration</th>
                        <th className="px-3 py-2">Instructions</th>
                        <th className="px-3 py-2 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-sans">
                      {activeConsultation.provisionalMedicines.map((med, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/70">
                          <td className="px-3 py-2 font-mono text-slate-400">{idx + 1}</td>
                          <td className="px-3 py-2 font-bold text-slate-900">{med.drugName}</td>
                          <td className="px-3 py-2 font-mono font-bold text-teal-800">{med.dosage}</td>
                          <td className="px-3 py-2 text-slate-700">{med.frequency}</td>
                          <td className="px-3 py-2 font-medium text-slate-700">{med.duration}</td>
                          <td className="px-3 py-2 text-slate-500">{med.instructions}</td>
                          <td className="px-3 py-2 text-right">
                            <button
                              type="button"
                              onClick={() => handleRemoveMedicine(idx)}
                              className="p-1 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer"
                              title="Remove medication"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Diagnostic Investigations (Inline) */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <TestTube2 className="w-4 h-4 text-purple-700" />
                  <span className="text-xs font-black text-slate-800 uppercase tracking-wider">
                    Diagnostic Lab & Imaging Requisitions:
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsLabModalOpen(true)}
                  className="text-xs font-bold text-purple-800 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>Full Lab Directory Modal</span>
                </button>
              </div>

              {/* Fast Lab Toggle Chips */}
              <div className="flex flex-wrap gap-1.5">
                {COMMON_LAB_TESTS.map((test) => {
                  const isSelected = (activeConsultation.orderedLabs || []).includes(test);
                  return (
                    <button
                      key={test}
                      type="button"
                      onClick={() => handleToggleLab(test)}
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-xl border transition-all cursor-pointer flex items-center gap-1 ${isSelected
                        ? 'bg-purple-100 text-purple-900 border-purple-300 shadow-2xs font-black'
                        : 'bg-slate-50 hover:bg-purple-50 text-slate-700 border-slate-200'
                        }`}
                    >
                      {isSelected ? <Check className="w-3 h-3 text-purple-700" /> : <Plus className="w-3 h-3 text-slate-400" />}
                      <span>{test}</span>
                    </button>
                  );
                })}
              </div>

              {/* Custom Lab Input */}
              <div className="flex items-center gap-2 max-w-md pt-1">
                <input
                  type="text"
                  value={customLabName}
                  onChange={(e) => setCustomLabName(e.target.value)}
                  placeholder="Or type custom test name (e.g. Troponin-I, CT Chest)..."
                  className="w-full px-3 py-1.5 bg-slate-50/70 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-purple-700"
                />
                <button
                  type="button"
                  onClick={handleAddCustomLab}
                  className="px-3 py-1.5 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold shrink-0 cursor-pointer"
                >
                  Add Lab
                </button>
              </div>
            </div>

            {/* Bottom Actions in Step 3: Fast View & Submit directly if skipping Step 4 */}
            {viewMode === 'steps' && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveStep(2)}
                  className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
                >
                  ← Back to Diagnosis
                </button>

                <div className="flex items-center gap-2 ml-auto">
                  {/* Quick View Button */}
                  <button
                    type="button"
                    onClick={handleOpenPreview}
                    className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold rounded-xl border border-slate-300 transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
                    title="View Prescription Details"
                  >
                    <Eye className="w-3.5 h-3.5 text-teal-700" />
                    <span>View</span>
                  </button>

                  {/* Quick Submit Button */}
                  <button
                    type="button"
                    onClick={handleSubmitConsultation}
                    disabled={!hasRxOrLabs}
                    className={`px-4 py-2 text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all flex items-center gap-1.5 shadow-md ${hasRxOrLabs
                        ? 'bg-teal-800 hover:bg-teal-900 cursor-pointer'
                        : 'bg-slate-300 text-slate-500 cursor-not-allowed opacity-60'
                      }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                    <span>Submit</span>
                  </button>

                  {/* Next Step: Advice */}
                  <button
                    type="button"
                    onClick={() => setActiveStep(4)}
                    className="px-3.5 py-2 bg-slate-100 hover:bg-teal-50 hover:text-teal-900 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <span>Advice & Review →</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ------------------------------------------------------------ */}
        {/* STEP 4: CARE ADVICE, FOLLOW-UP & DIGITAL SUBMIT               */}
        {/* ------------------------------------------------------------ */}
        {(viewMode === 'all' || activeStep === 4) && (
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-800">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                      4. Care Advice, Review Scheduling & Submit
                    </h3>
                    <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.2 rounded">
                      Optional (Can Skip)
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Patient lifestyle / dietary directions and review scheduling before final submission.
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-mono font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
                Final Step
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Left Column: Advice & Follow-Up */}
              <div className="lg:col-span-7 space-y-3">
                {/* Advice Textarea & Chips */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-800 uppercase tracking-wide block">
                    Care Advice & Dietary Directions
                  </label>

                  {/* Quick Advice Chips */}
                  <div className="flex flex-wrap gap-1">
                    {[
                      'Low Salt Diet (<2g/day)',
                      'Daily Morning BP Log',
                      'Adequate Hydration (2.5L)',
                      'Avoid Strenuous Exertion',
                      'SOS Emergency Protocol',
                    ].map((advice) => (
                      <button
                        type="button"
                        key={advice}
                        onClick={() => handleAppendAdvice(advice)}
                        className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-slate-50 hover:bg-teal-50 text-slate-700 hover:text-teal-900 border border-slate-200 transition-all cursor-pointer flex items-center gap-1"
                      >
                        <Plus className="w-2.5 h-2.5 text-teal-600" />
                        <span>{advice}</span>
                      </button>
                    ))}
                  </div>

                  <textarea
                    rows={3}
                    value={activeConsultation.nursingInstructions || ''}
                    onChange={(e) => {
                      updateConsultationDraft({ nursingInstructions: e.target.value });
                      setLastSavedTime('Just now');
                    }}
                    placeholder="Enter discharge instructions, diet restrictions, precautions, activity guidance..."
                    className="w-full p-3 bg-slate-50/60 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-700"
                  />
                </div>

                {/* Follow-up Days */}
                <div className="space-y-1.5 pt-1">
                  <label className="text-xs font-bold text-slate-800 uppercase tracking-wide block">
                    Next Follow-up Review
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {[5, 7, 14, 30, 60].map((days) => (
                      <button
                        key={days}
                        type="button"
                        onClick={() => updateConsultationDraft({ followUpInDays: days })}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${activeConsultation.followUpInDays === days
                          ? 'bg-teal-800 text-white border-teal-800 shadow-xs'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                      >
                        {days} Days
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => updateConsultationDraft({ followUpInDays: 0 })}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${activeConsultation.followUpInDays === 0
                        ? 'bg-teal-800 text-white border-teal-800 shadow-xs'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                    >
                      SOS Only
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Column: Live Summary Checklist & VIEW + SUBMIT Buttons */}
              <div className="lg:col-span-5 bg-gradient-to-br from-slate-50 to-teal-50/40 p-4 rounded-2xl border border-teal-200/80 space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <span className="text-xs font-black text-slate-900 uppercase tracking-wider block">
                    Consultation Record Summary:
                  </span>

                  <ul className="space-y-1.5 text-xs">
                    <li className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2">
                        <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${activeConsultation.chiefComplaints ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-500'}`}>
                          {activeConsultation.chiefComplaints ? '✓' : '•'}
                        </span>
                        <span className="text-slate-700">Clinical Notes:</span>
                      </span>
                      <span className={`font-semibold ${activeConsultation.chiefComplaints ? 'text-emerald-700' : 'text-slate-400'}`}>
                        {activeConsultation.chiefComplaints ? 'Recorded' : 'Optional (Skipped)'}
                      </span>
                    </li>

                    <li className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2">
                        <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${(activeConsultation.diagnoses?.length || 0) > 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-500'}`}>
                          {(activeConsultation.diagnoses?.length || 0) > 0 ? '✓' : '•'}
                        </span>
                        <span className="text-slate-700">ICD-10 Diagnoses:</span>
                      </span>
                      <span className={`font-semibold ${(activeConsultation.diagnoses?.length || 0) > 0 ? 'text-emerald-700' : 'text-slate-400'}`}>
                        {(activeConsultation.diagnoses?.length || 0) > 0 ? `${activeConsultation.diagnoses.length} selected` : 'Optional (Skipped)'}
                      </span>
                    </li>

                    <li className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2">
                        <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${hasMedications ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800 font-bold'}`}>
                          {hasMedications ? '✓' : '!'}
                        </span>
                        <span className="text-slate-700">Rx Medications:</span>
                      </span>
                      <span className={`font-bold ${hasMedications ? 'text-emerald-700' : 'text-rose-600'}`}>
                        {hasMedications ? `${activeConsultation.provisionalMedicines.length} drugs` : 'Mandatory * (0 drugs)'}
                      </span>
                    </li>

                    <li className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2">
                        <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${hasLabs ? 'bg-purple-100 text-purple-800' : 'bg-slate-200 text-slate-500'}`}>
                          {hasLabs ? '✓' : '•'}
                        </span>
                        <span className="text-slate-700">Lab & Scans:</span>
                      </span>
                      <span className={`font-semibold ${hasLabs ? 'text-purple-700 font-bold' : 'text-slate-400'}`}>
                        {hasLabs ? `${activeConsultation.orderedLabs.length} ordered` : 'None ordered'}
                      </span>
                    </li>

                    <li className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2">
                        <span className="w-4 h-4 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center text-[10px]">
                          ✓
                        </span>
                        <span className="text-slate-700">Follow-up:</span>
                      </span>
                      <span className="font-bold text-slate-800">
                        {activeConsultation.followUpInDays ? `${activeConsultation.followUpInDays} Days` : 'SOS Only'}
                      </span>
                    </li>
                  </ul>
                </div>

                {!hasRxOrLabs && (
                  <div className="p-2 bg-rose-50 border border-rose-200 rounded-xl text-[11px] text-rose-700 flex items-center gap-1.5 font-bold">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                    <span>Step 3 (Rx & Lab Orders) is mandatory to submit.</span>
                  </div>
                )}

                {/* TWO BUTTONS: VIEW & SUBMIT */}
                <div className="space-y-2 pt-2 border-t border-teal-200/60">
                  <div className="grid grid-cols-2 gap-2">
                    {/* View Button */}
                    <button
                      type="button"
                      onClick={handleOpenPreview}
                      className="py-3 px-3 bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold rounded-xl border border-slate-300 hover:border-teal-700 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs group"
                      title="Preview full prescription before submitting"
                    >
                      <Eye className="w-4 h-4 text-teal-700 group-hover:scale-110 transition-transform" />
                      <span>View</span>
                    </button>

                    {/* Submit Button */}
                    <button
                      type="button"
                      onClick={handleSubmitConsultation}
                      disabled={!hasRxOrLabs}
                      className={`py-3 px-3 text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-md ${hasRxOrLabs
                          ? 'bg-teal-800 hover:bg-teal-900 cursor-pointer hover:shadow-lg active:scale-98'
                          : 'bg-slate-300 text-slate-500 cursor-not-allowed opacity-60'
                        }`}
                      title={!hasRxOrLabs ? 'Rx & Lab Orders are mandatory to fill' : 'Submit Consultation & Sign'}
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                      <span>Submit</span>
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                    <span className="flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-teal-700" />
                      <span>Legally Signed Record</span>
                    </span>
                    <span>Shortcut: <kbd className="px-1 py-0.2 bg-white rounded border border-slate-200 font-bold">Ctrl+Enter</kbd></span>
                  </div>
                </div>
              </div>
            </div>

            {viewMode === 'steps' && (
              <div className="flex justify-start pt-2">
                <button
                  type="button"
                  onClick={() => setActiveStep(3)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
                >
                  ← Back to Prescriptions & Labs
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ============================================================== */}
      {/* 5. MODALS: LAB ORDERS, PRESCRIPTION PREVIEW & COMPLETED        */}
      {/* ============================================================== */}
      {/* Lab Order Modal */}
      {isLabModalOpen && (
        <LabOrderModal
          currentOrders={activeConsultation.orderedLabs}
          onClose={() => setIsLabModalOpen(false)}
          onSave={(labs, priority, notes) => {
            updateConsultationDraft({ orderedLabs: labs });
            addToast(`Ordered ${labs.length} diagnostic investigations (${priority})`, 'success');
          }}
        />
      )}

      {/* Prescription Preview Popup Modal (Opened by "View" button) */}
      {isPreviewOpen && (
        <PrescriptionPreviewModal
          prescription={previewPrescription}
          onClose={() => setIsPreviewOpen(false)}
          onSubmit={handleSubmitConsultation}
        />
      )}

      {/* Consultation Completed Confirmation Modal */}
      {isCompletedModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setIsCompletedModalOpen(false)}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92 }}
            className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 text-center z-10 border border-slate-200/80 space-y-4"
          >
            <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center mx-auto shadow-xs">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-lg font-black text-slate-900 tracking-tight">
                Consultation Completed & Submitted
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Official electronic records for <strong>{patient?.patientName}</strong> have been digitally signed. Prescriptions and investigations dispatched to pharmacy and diagnostics lab.
              </p>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsCompletedModalOpen(false);
                  setIsPreviewOpen(true);
                }}
                className="flex-1 py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-bold rounded-xl border border-slate-200 transition-all cursor-pointer shadow-2xs flex items-center justify-center gap-1.5"
              >
                <Eye className="w-3.5 h-3.5 text-teal-700" />
                <span>View Prescription</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsCompletedModalOpen(false);
                  handleNextPatient();
                  setActiveTab('schedule');
                }}
                className="flex-1 py-2.5 bg-teal-800 hover:bg-teal-900 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>Next Patient</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default ConsultationPage;
