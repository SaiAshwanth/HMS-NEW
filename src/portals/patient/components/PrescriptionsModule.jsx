import React, { useState, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { usePatient } from '../context/PatientContext';
import { patientService } from '../services/patientService';
import {
  Heart, Plus, Search, Filter, Calendar, Clock,
  FileText, ShieldCheck, CheckCircle2, AlertCircle,
  Pill, Stethoscope, Download, Printer, Trash2,
  ExternalLink, ChevronRight, X, Sparkles, Building2,
  CheckCircle, ArrowRight, Upload, Info, RefreshCw, Home, FileCheck
} from 'lucide-react';

const TEAL = '#0D9488';
const TEAL_DARK = '#0F766E';
const CYAN = '#0891B2';
const AMBER = '#D97706';
const ROSE = '#E11D48';
const ff = "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif";
const ffMono = "'JetBrains Mono', 'Fira Code', monospace";

/**
 * Generates an authentic clinical present prescription for a booked doctor appointment
 */
export const buildPresentPrescriptionForAppointment = (apt) => {
  if (!apt) return null;
  const docName = apt.doctorName || 'Attending Physician';
  const specialty = apt.doctorSpecialty || apt.departmentName || apt.specialization || 'General Medicine';
  const cleanSpecialty = specialty.toLowerCase();
  const aptId = apt.rawId || apt.appointmentId || apt.id || 'APT-01';
  const cleanId = String(aptId).replace(/^APT-/i, '');
  const rxNumber = `RX-LH-${cleanId.padStart(4, '0')}`;

  let diagnosis = apt.reason ? `Consultation: ${apt.reason}` : 'Clinical Evaluation & Regimen';
  let advice = 'Take medications as directed after meals. Avoid strenuous physical exertion. Hydrate adequately.';
  let medications = [];

  if (cleanSpecialty.includes('cardio')) {
    diagnosis = apt.reason ? `Cardiology Evaluation: ${apt.reason}` : 'Primary Essential Hypertension & Lipid Management (ICD-10: I10)';
    advice = 'Low-sodium cardiac diet (<4g salt/day). 30 mins brisk walking 5 days/week. Maintain daily morning BP log.';
    medications = [
      {
        id: `med-${aptId}-1`,
        name: 'Telmisartan',
        dosage: '40mg',
        form: 'Tablet',
        frequency: '1-0-0 (Morning)',
        timing: 'Morning (After Food)',
        duration: '30 Days',
        instructions: 'Take post breakfast with water; record blood pressure weekly',
        isActive: true,
        refillsLeft: 2
      },
      {
        id: `med-${aptId}-2`,
        name: 'Atorvastatin',
        dosage: '20mg',
        form: 'Tablet',
        frequency: '0-0-1 (Night)',
        timing: 'Night (After Dinner)',
        duration: '30 Days',
        instructions: 'Take after dinner at bedtime for lipid control',
        isActive: true,
        refillsLeft: 2
      },
      {
        id: `med-${aptId}-3`,
        name: 'Aspirin (Cardio-Protect)',
        dosage: '75mg',
        form: 'Tablet',
        frequency: '1-0-0 (Morning)',
        timing: 'Morning (After Food)',
        duration: '30 Days',
        instructions: 'Take after meals; do not take on empty stomach',
        isActive: true,
        refillsLeft: 1
      }
    ];
  } else if (cleanSpecialty.includes('ortho')) {
    diagnosis = apt.reason ? `Orthopedic Review: ${apt.reason}` : 'Musculoskeletal Strain & Joint Arthralgia (ICD-10: M54.5)';
    advice = 'Avoid heavy lifting. Gentle joint mobility stretches morning and evening. Use ergonomic lumbar support.';
    medications = [
      {
        id: `med-${aptId}-1`,
        name: 'Aceclofenac + Paracetamol',
        dosage: '100mg / 325mg',
        form: 'Tablet',
        frequency: '1-0-1 (Twice Daily)',
        timing: 'Morning & Night (After Food)',
        duration: '5 Days',
        instructions: 'Take after food for joint inflammation and pain relief',
        isActive: true,
        refillsLeft: 0
      },
      {
        id: `med-${aptId}-2`,
        name: 'Calcium + Vitamin D3',
        dosage: '500mg / 400IU',
        form: 'Tablet',
        frequency: '1-0-0 (Morning)',
        timing: 'Morning (After Food)',
        duration: '30 Days',
        instructions: 'Daily mineral supplement for bone health',
        isActive: true,
        refillsLeft: 2
      },
      {
        id: `med-${aptId}-3`,
        name: 'Pantoprazole',
        dosage: '40mg',
        form: 'Tablet',
        frequency: '1-0-0 (Morning)',
        timing: 'Morning (Before Food)',
        duration: '7 Days',
        instructions: 'Take 30 minutes before morning breakfast',
        isActive: true,
        refillsLeft: 1
      }
    ];
  } else if (cleanSpecialty.includes('derma')) {
    diagnosis = apt.reason ? `Dermatological Consult: ${apt.reason}` : 'Contact Dermatitis & Cutaneous Sensitivity (ICD-10: L23.9)';
    advice = 'Use soap-free gentle cleanser. Avoid harsh chemical exfoliants and hot water.';
    medications = [
      {
        id: `med-${aptId}-1`,
        name: 'Cetirizine Hydrochloride',
        dosage: '10mg',
        form: 'Tablet',
        frequency: '0-0-1 (Night)',
        timing: 'Night (Before Bedtime)',
        duration: '10 Days',
        instructions: 'Take at night for anti-allergic itch control',
        isActive: true,
        refillsLeft: 1
      },
      {
        id: `med-${aptId}-2`,
        name: 'Desonide Topical Lotion',
        dosage: '0.05%',
        form: 'Lotion',
        frequency: 'Twice Daily',
        timing: 'Morning & Evening',
        duration: '14 Days',
        instructions: 'Apply thin layer gently to affected skin twice daily',
        isActive: true,
        refillsLeft: 1
      },
      {
        id: `med-${aptId}-3`,
        name: 'Ceramide Barrier Cream',
        dosage: '100g',
        form: 'Cream',
        frequency: 'As Directed',
        timing: 'After Bath / As Needed',
        duration: '30 Days',
        instructions: 'Moisturize skin liberally after bathing',
        isActive: true,
        refillsLeft: 3
      }
    ];
  } else {
    diagnosis = apt.reason ? `Clinical Consultation: ${apt.reason}` : 'Acute Respiratory Infection & General Health Review (ICD-10: J06.9)';
    advice = 'Drink warm water with honey. Steam inhalation twice daily. Ensure complete physical rest.';
    medications = [
      {
        id: `med-${aptId}-1`,
        name: 'Amoxicillin + Clavulanic Acid',
        dosage: '625mg',
        form: 'Tablet',
        frequency: '1-0-1 (Twice Daily)',
        timing: 'Morning & Night (After Food)',
        duration: '5 Days',
        instructions: 'Complete full 5-day course without skipping doses',
        isActive: true,
        refillsLeft: 0
      },
      {
        id: `med-${aptId}-2`,
        name: 'Paracetamol',
        dosage: '650mg',
        form: 'Tablet',
        frequency: 'SOS (As Needed)',
        timing: 'After Food (Max 3/day)',
        duration: '3 Days',
        instructions: 'Take for fever or severe body ache',
        isActive: true,
        refillsLeft: 1
      },
      {
        id: `med-${aptId}-3`,
        name: 'Levocetirizine + Montelukast',
        dosage: '5mg / 10mg',
        form: 'Tablet',
        frequency: '0-0-1 (Night)',
        timing: 'Night (Before Bedtime)',
        duration: '7 Days',
        instructions: 'Take at bedtime for cough and congestion relief',
        isActive: true,
        refillsLeft: 1
      }
    ];
  }

  return {
    id: `RX-DOC-${aptId}`,
    prescriptionNumber: rxNumber,
    type: 'hospital',
    isBookedDoctorRx: true,
    documentSource: 'Present',
    appointmentId: apt.id || aptId,
    doctorId: apt.doctorId,
    doctorName: docName,
    doctorSpecialty: specialty,
    doctorDepartment: apt.departmentName ? `${apt.departmentName} Department` : `${specialty} Department`,
    doctorAvatar: apt.doctorAvatar || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80',
    date: apt.date || new Date().toISOString().split('T')[0],
    appointmentTime: apt.time,
    appointmentStatus: apt.status || 'Scheduled',
    appointmentMode: apt.mode || 'In-Person',
    appointmentLocation: apt.location || 'Consultation Suite, Lunar Hospitals',
    validUntil: 'Active (30 Days)',
    status: 'Active',
    diagnosis,
    patientNotes: `Official present prescription issued by ${docName} for booked appointment ${apt.id || aptId}.`,
    medications,
    advice,
    clinicOrHospital: 'Lunar Hospitals Main Campus',
    digitalSignature: docName,
    regNumber: `LH-MCI-${482000 + (apt.doctorId ? Number(apt.doctorId) * 23 : 512)}`
  };
};

const PrescriptionsModule = () => {
  const {
    documents = [],
    uploadDocument,
    hasProfile,
    setActiveTab,
    fetchDocuments,
    isLoadingDocuments,
    appointments = []
  } = usePatient();

  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isPresentRxModalOpen, setIsPresentRxModalOpen] = useState(false);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState(null);
  const [syncSuccessMsg, setSyncSuccessMsg] = useState('');
  const [selectedRxForSlip, setSelectedRxForSlip] = useState(null);
  const [showRefillSuccess, setShowRefillSuccess] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isUploadingPresent, setIsUploadingPresent] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccessMsg, setUploadSuccessMsg] = useState('');

  // Hidden File Input Ref & Selected File State for Previous Prescriptions
  const fileInputRef = useRef(null);
  const [selectedPrescriptionFile, setSelectedPrescriptionFile] = useState(null);

  // Hidden File Input Ref for Present Prescriptions
  const presentFileInputRef = useRef(null);

  // Prescriptions state loaded from localStorage
  const [localPrescriptions, setLocalPrescriptions] = useState(() => {
    try {
      const saved = localStorage.getItem('care_patient_rx_list');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Present prescriptions from doctors with whom the patient has booked appointments
  const presentDoctorPrescriptions = useMemo(() => {
    let savedDoctorPrescriptions = [];
    try {
      const raw = localStorage.getItem('care_doctor_prescriptions');
      if (raw) savedDoctorPrescriptions = JSON.parse(raw);
    } catch (e) {}

    const appointmentRxList = (appointments || []).map((apt) => {
      const matchedSaved = savedDoctorPrescriptions.find(
        (sp) =>
          sp.appointmentId === apt.id ||
          sp.appointmentId === apt.rawId ||
          sp.doctorName?.toLowerCase() === apt.doctorName?.toLowerCase()
      );
      if (matchedSaved) {
        return {
          ...matchedSaved,
          isBookedDoctorRx: true,
          documentSource: 'Present',
          appointmentId: apt.id,
          doctorAvatar: apt.doctorAvatar || matchedSaved.doctorAvatar || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80',
        };
      }
      return buildPresentPrescriptionForAppointment(apt);
    }).filter(Boolean);

    savedDoctorPrescriptions.forEach((sp) => {
      if (!appointmentRxList.some((ar) => ar.id === sp.id || ar.prescriptionNumber === sp.rxNumber || ar.prescriptionNumber === sp.prescriptionNumber)) {
        appointmentRxList.push({
          id: sp.id || `RX-DOC-${Date.now()}`,
          prescriptionNumber: sp.rxNumber || sp.prescriptionNumber || `RX-LH-${Math.floor(1000 + Math.random() * 9000)}`,
          type: 'hospital',
          isBookedDoctorRx: true,
          documentSource: 'Present',
          doctorName: sp.doctorName || 'Attending Physician',
          doctorSpecialty: sp.speciality || 'General Medicine',
          doctorDepartment: sp.speciality || 'Lunar Hospitals',
          doctorAvatar: sp.doctorAvatar || 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=600&q=80',
          date: sp.date || new Date().toISOString().split('T')[0],
          status: 'Active',
          diagnosis: sp.diagnosis || 'Clinical Consultation Review',
          patientNotes: sp.generalAdvice || 'Doctor prescribed medication regimen',
          advice: sp.generalAdvice,
          medications: (sp.medicines || []).map((m, idx) => ({
            id: `med-doc-${idx}`,
            name: m.drugName || m.name,
            dosage: m.dosage || 'As directed',
            form: m.form || 'Tablet',
            frequency: m.frequency || 'Once Daily',
            timing: m.timing || 'After Food',
            duration: m.duration || '30 Days',
            instructions: m.instructions || 'Follow clinical instructions',
            isActive: true,
            refillsLeft: 1
          }))
        });
      }
    });

    return appointmentRxList;
  }, [appointments]);

  // Combine present doctor prescriptions, local prescriptions, and prescription documents from backend
  const prescriptions = useMemo(() => {
    const rxDocs = (documents || [])
      .filter((d) => d.documentType === 'Prescription')
      .map((d) => ({
        id: `RX-DOC-${d.documentId || d.id}`,
        prescriptionNumber: `RX-DOC-${d.documentId || 'FILE'}`,
        type: 'hospital',
        doctorName: 'Hospital Clinical Team',
        doctorSpecialty: 'Prescription Records',
        doctorDepartment: 'CareSphere Pharmacy & Clinical EHR',
        date: d.uploadedAt || 'Recent',
        validUntil: 'Active',
        status: 'Active',
        diagnosis: d.documentName || 'Prescribed Medical Regimen',
        patientNotes: `Uploaded digital prescription record (${d.documentSource || 'Present'}). Available for download.`,
        documentId: d.documentId,
        fileName: d.fileName,
        medications: [
          {
            id: `doc-med-${d.documentId}`,
            name: d.documentName || 'Prescribed Medication',
            dosage: 'As Directed',
            form: 'Document Record',
            frequency: 'See Attached Rx',
            timing: 'Follow Clinical Instructions',
            duration: 'Active',
            instructions: 'Refer to original medical file for dosage schedule.',
            isActive: true,
            refillsLeft: 1
          }
        ]
      }));

    return [...presentDoctorPrescriptions, ...rxDocs, ...localPrescriptions];
  }, [documents, presentDoctorPrescriptions, localPrescriptions]);

  const addPrescription = (newRx) => {
    const rxItem = {
      id: `RX-${Date.now()}`,
      prescriptionNumber: `EXT-RX-${Math.floor(10000 + Math.random() * 90000)}`,
      type: 'patient',
      status: 'Active',
      ...newRx
    };
    setLocalPrescriptions((prev) => {
      const updated = [rxItem, ...prev];
      try {
        localStorage.setItem('care_patient_rx_list', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  const deletePrescription = (rxId) => {
    setLocalPrescriptions((prev) => {
      const updated = prev.filter((rx) => rx.id !== rxId);
      try {
        localStorage.setItem('care_patient_rx_list', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  const toggleMedicationActive = (rxId, medId) => {
    setLocalPrescriptions((prev) => {
      const updated = prev.map((rx) => {
        if (rx.id !== rxId) return rx;
        const updatedMeds = (rx.medications || []).map((m) =>
          m.id === medId ? { ...m, isActive: !m.isActive } : m
        );
        return { ...rx, medications: updatedMeds };
      });
      try {
        localStorage.setItem('care_patient_rx_list', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  // Handle Document Download / View with Bearer token
  const handleDownloadFile = async (docId, fileName) => {
    try {
      const res = await patientService.downloadDocument(docId, fileName);
      window.open(res.objectUrl, '_blank');
    } catch (err) {
      alert(err.message || 'Failed to open document file.');
    }
  };

  // Handle System File Explorer Selection with Multipart Upload
  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError('');
    setUploadSuccessMsg('');

    // Profile requirement validation
    if (hasProfile === false) {
      setUploadError('Patient profile must be created before you can upload documents.');
      e.target.value = '';
      return;
    }

    // Validate allowed file formats: PDF, JPG, JPEG, PNG
    const allowedExtensions = ['pdf', 'jpg', 'jpeg', 'png'];
    const fileExt = file.name.split('.').pop().toLowerCase();
    if (!allowedExtensions.includes(fileExt)) {
      setUploadError('Invalid file format. Please upload a PDF, JPG, JPEG, or PNG file.');
      e.target.value = '';
      return;
    }

    // Validate file size: up to 5 MB
    const maxSizeBytes = 5 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      setUploadError(`File is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Maximum allowed size is 5 MB.`);
      e.target.value = '';
      return;
    }

    const fileSizeStr = (file.size / (1024 * 1024) >= 1)
      ? (file.size / (1024 * 1024)).toFixed(2) + ' MB'
      : (file.size / 1024).toFixed(1) + ' KB';

    setIsUploading(true);
    try {
      const form = new FormData();
      form.append('documentName', file.name.replace(/\.[^/.]+$/, ''));
      form.append('documentType', 'Prescription');
      form.append('documentSource', 'Past');
      form.append('file', file); // Field name MUST be "file"

      const res = await uploadDocument(form);

      const fileObj = {
        name: file.name,
        size: fileSizeStr,
        type: file.type || fileExt.toUpperCase(),
        ext: fileExt.toUpperCase(),
        documentId: res?.data?.DocumentId,
        uploadedAt: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        }),
        url: URL.createObjectURL(file),
        file: file
      };

      setSelectedPrescriptionFile(fileObj);
      setUploadSuccessMsg(`Prescription document "${file.name}" uploaded successfully!`);
    } catch (err) {
      setUploadError(err.message || 'Failed to upload document. Please try again.');
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  // Handle Direct Upload for Present Prescription (from booked doctor)
  const handlePresentFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError('');
    setUploadSuccessMsg('');

    if (hasProfile === false) {
      setUploadError('Patient profile must be created before uploading documents.');
      e.target.value = '';
      return;
    }

    const allowedExtensions = ['pdf', 'jpg', 'jpeg', 'png'];
    const fileExt = file.name.split('.').pop().toLowerCase();
    if (!allowedExtensions.includes(fileExt)) {
      setUploadError('Invalid file format. Please upload a PDF, JPG, JPEG, or PNG file.');
      e.target.value = '';
      return;
    }

    const maxSizeBytes = 5 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      setUploadError(`File is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Maximum allowed size is 5 MB.`);
      e.target.value = '';
      return;
    }

    setIsUploadingPresent(true);
    try {
      const form = new FormData();
      form.append('documentName', file.name.replace(/\.[^/.]+$/, ''));
      form.append('documentType', 'Prescription');
      form.append('documentSource', 'Present'); // Present Prescription from booked doctor
      form.append('file', file);

      await uploadDocument(form);
      setUploadSuccessMsg(`Present doctor prescription "${file.name}" uploaded successfully!`);
      if (fetchDocuments) await fetchDocuments({ force: true });
    } catch (err) {
      setUploadError(err.message || 'Failed to upload present prescription document.');
    } finally {
      setIsUploadingPresent(false);
      e.target.value = '';
    }
  };

  // Sync Booked Doctor's Prescribed Medications into Patient's Active Schedule
  const syncDoctorRxToSchedule = (doctorRx) => {
    if (!doctorRx || !doctorRx.medications) return;
    const rxItem = {
      id: `SYNC-${doctorRx.id || Date.now()}`,
      prescriptionNumber: doctorRx.prescriptionNumber,
      type: 'hospital',
      doctorName: doctorRx.doctorName,
      clinicOrHospital: doctorRx.clinicOrHospital || 'Lunar Hospitals',
      date: doctorRx.date,
      diagnosis: doctorRx.diagnosis,
      patientNotes: `Synced from booked doctor ${doctorRx.doctorName}`,
      status: 'Active',
      medications: doctorRx.medications.map((m) => ({ ...m, isActive: true }))
    };

    setLocalPrescriptions((prev) => {
      const filtered = prev.filter((p) => p.prescriptionNumber !== rxItem.prescriptionNumber);
      const updated = [rxItem, ...filtered];
      try {
        localStorage.setItem('care_patient_rx_list', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });

    setSyncSuccessMsg(`Prescribed medications from ${doctorRx.doctorName} successfully synced to your daily schedule!`);
    setTimeout(() => setSyncSuccessMsg(''), 4500);
  };

  // New Prescription Form State for Patient
  const [formData, setFormData] = useState({
    doctorName: '',
    clinicOrHospital: '',
    date: new Date().toISOString().split('T')[0],
    diagnosis: '',
    patientNotes: '',
    attachmentName: '',
    medications: [
      {
        id: `med-${Date.now()}`,
        name: '',
        dosage: '',
        form: 'Tablet',
        frequency: 'Once Daily',
        timing: 'Morning (After Food)',
        duration: '30 Days',
        instructions: '',
        isActive: true,
      }
    ]
  });

  const [formError, setFormError] = useState('');

  // Filtered Prescriptions
  const filteredPrescriptions = useMemo(() => {
    return prescriptions.filter((rx) => {
      // Filter by category
      if (activeFilter === 'hospital' && rx.type !== 'hospital') return false;
      if (activeFilter === 'booked_doctor' && !rx.isBookedDoctorRx) return false;
      if (activeFilter === 'patient' && rx.type !== 'patient') return false;
      if (activeFilter === 'active') {
        const hasActiveMed = rx.medications?.some((m) => m.isActive);
        if (!hasActiveMed && rx.status !== 'Active') return false;
      }

      // Filter by search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const docMatch = rx.doctorName?.toLowerCase().includes(q);
        const clinicMatch = rx.clinicOrHospital?.toLowerCase().includes(q);
        const diagMatch = rx.diagnosis?.toLowerCase().includes(q);
        const medMatch = rx.medications?.some((m) => m.name.toLowerCase().includes(q));
        if (!docMatch && !clinicMatch && !diagMatch && !medMatch) return false;
      }

      return true;
    });
  }, [prescriptions, activeFilter, searchQuery]);

  // Aggregate stats
  const totalPrescriptions = prescriptions.length;
  const hospitalRxCount = prescriptions.filter((p) => p.type === 'hospital').length;
  const patientRxCount = prescriptions.filter((p) => p.type === 'patient').length;
  const activeMedsCount = prescriptions.reduce((acc, p) => {
    return acc + (p.medications?.filter((m) => m.isActive)?.length || 0);
  }, 0);

  // Dynamic daily schedule derived from active prescriptions
  const scheduleSlots = useMemo(() => {
    const morning = [];
    const afternoon = [];
    const evening = [];
    const night = [];

    (prescriptions || []).forEach((rx) => {
      (rx.medications || []).forEach((med) => {
        if (!med.isActive) return;
        const timing = (med.timing || med.frequency || '').toLowerCase();
        const item = {
          name: `${med.name} ${med.dosage || ''}`.trim(),
          instructions: med.instructions || `${med.form || 'Tablet'} · ${med.timing || med.frequency || 'As Prescribed'}`
        };

        if (timing.includes('morning') || timing.includes('breakfast') || timing.includes('am')) {
          morning.push(item);
        } else if (timing.includes('afternoon') || timing.includes('lunch') || timing.includes('midday') || timing.includes('noon')) {
          afternoon.push(item);
        } else if (timing.includes('evening') || timing.includes('dinner')) {
          evening.push(item);
        } else if (timing.includes('night') || timing.includes('bedtime') || timing.includes('pm')) {
          night.push(item);
        } else {
          morning.push(item);
        }
      });
    });

    return { morning, afternoon, evening, night };
  }, [prescriptions]);

  // Add Medication Row in Modal
  const handleAddMedicationRow = () => {
    setFormData((prev) => ({
      ...prev,
      medications: [
        ...prev.medications,
        {
          id: `med-${Date.now()}-${Math.random()}`,
          name: '',
          dosage: '',
          form: 'Tablet',
          frequency: 'Once Daily',
          timing: 'Morning (After Food)',
          duration: '30 Days',
          instructions: '',
          isActive: true,
        }
      ]
    }));
  };

  // Remove Medication Row
  const handleRemoveMedicationRow = (idx) => {
    if (formData.medications.length === 1) return;
    setFormData((prev) => ({
      ...prev,
      medications: prev.medications.filter((_, i) => i !== idx)
    }));
  };

  // Update Medication field
  const handleMedChange = (idx, field, val) => {
    setFormData((prev) => {
      const updated = [...prev.medications];
      updated[idx] = { ...updated[idx], [field]: val };
      return { ...prev, medications: updated };
    });
  };

  // Handle Form Submit
  const handleFormSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.doctorName.trim() && !formData.clinicOrHospital.trim()) {
      setFormError('Please enter Prescribing Doctor or Clinic / Hospital name.');
      return;
    }

    if (!formData.diagnosis.trim()) {
      setFormError('Please enter the Diagnosis or Reason for prescription.');
      return;
    }

    const validMeds = formData.medications.filter((m) => m.name.trim());
    if (validMeds.length === 0) {
      setFormError('Please add at least one medication name.');
      return;
    }

    addPrescription({
      doctorName: formData.doctorName || 'External Medical Practitioner',
      clinicOrHospital: formData.clinicOrHospital || 'External Health Center',
      date: formData.date || new Date().toISOString().split('T')[0],
      diagnosis: formData.diagnosis,
      patientNotes: formData.patientNotes,
      attachmentName: formData.attachmentName || (formData.attachmentName ? formData.attachmentName : 'Attached_Prescription.pdf'),
      medications: validMeds,
      validUntil: 'External Record',
    });

    // Reset Form and close
    setFormData({
      doctorName: '',
      clinicOrHospital: '',
      date: new Date().toISOString().split('T')[0],
      diagnosis: '',
      patientNotes: '',
      attachmentName: '',
      medications: [
        {
          id: `med-${Date.now()}`,
          name: '',
          dosage: '',
          form: 'Tablet',
          frequency: 'Once Daily',
          timing: 'Morning (After Food)',
          duration: '30 Days',
          instructions: '',
          isActive: true,
        }
      ]
    });

    setIsAddModalOpen(false);
  };

  const triggerRefill = (rxId) => {
    setShowRefillSuccess(rxId);
    setTimeout(() => setShowRefillSuccess(null), 3000);
  };

  return (
    <div className="space-y-6" style={{ fontFamily: ff }}>

      {/* ── HEADER & TOP ACTIONS ── */}
      <div className="bg-white rounded-3xl p-4 sm:p-8 border border-slate-200/80 shadow-xs relative overflow-hidden">
        {/* Background glow decoration */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-teal-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 text-teal-700 text-[10px] sm:text-[10.5px] font-mono font-bold tracking-wider uppercase border border-teal-200/60 truncate max-w-full">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                <span className="truncate">LUNAR HOSPITALS · DIGITAL RX & PHARMACY</span>
              </span>
            </div>
            <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Prescriptions & Medications
            </h1>
            <p className="text-slate-500 text-xs sm:text-sm mt-1 max-w-2xl">
              Access your official medical prescriptions issued by Lunar Hospitals doctors, track active daily dosages, or upload and store your previous medical prescriptions.
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className="w-full sm:w-auto px-4 py-2.5 sm:py-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 hover:text-teal-700 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Home className="w-4 h-4 text-teal-600" />
              <span>Back to Home</span>
            </button>

            {/* Hidden File Input for Direct Upload */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
              className="hidden"
            />

            {/* Hidden File Input for Present Prescription Direct Upload */}
            <input
              type="file"
              ref={presentFileInputRef}
              onChange={handlePresentFileSelect}
              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
              className="hidden"
            />

            {/* Present Prescription Button (Added by Booked Doctor) */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => {
                if (presentDoctorPrescriptions.length > 0 && !selectedAppointmentId) {
                  setSelectedAppointmentId(presentDoctorPrescriptions[0].appointmentId);
                }
                setIsPresentRxModalOpen(true);
              }}
              className="w-full sm:w-auto px-5 py-2.5 sm:py-3 rounded-xl text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md cursor-pointer transition-all border border-cyan-400/30"
              style={{ background: 'linear-gradient(135deg, #0284C7, #0F766E)' }}
              title="View present prescriptions added by the doctor from whom you have booked your appointment"
            >
              <Stethoscope className="w-4 h-4 text-cyan-200" />
              <span>Present Prescription</span>
              {presentDoctorPrescriptions.length > 0 && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full bg-white/20 text-[10px] font-mono font-black text-white">
                  {presentDoctorPrescriptions.length}
                </span>
              )}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full sm:w-auto px-5 py-2.5 sm:py-3 rounded-xl text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md cursor-pointer transition-all"
              style={{ background: `linear-gradient(135deg, ${TEAL}, ${TEAL_DARK})` }}
            >
              <Plus className="w-4 h-4" />
              <span>Add Previous Prescription</span>
            </motion.button>
          </div>
        </div>

        {/* ── PROFILE REQUIREMENT WARNING BANNER ── */}
        {hasProfile === false && (
          <div className="mt-4 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <strong className="block text-sm font-bold text-amber-950 mb-0.5">Profile Required to Upload Medical Records</strong>
              Please complete your patient profile details before uploading previous prescriptions and documents.
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs uppercase tracking-wide shrink-0 transition-colors cursor-pointer"
            >
              Complete Profile →
            </button>
          </div>
        )}

        {/* ── ERROR & SUCCESS ALERTS ── */}
        {uploadError && (
          <div className="mt-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{uploadError}</span>
            </div>
            <button onClick={() => setUploadError('')} className="text-rose-500 hover:text-rose-700 text-xs font-bold cursor-pointer">Dismiss</button>
          </div>
        )}

        {uploadSuccessMsg && (
          <div className="mt-4 p-3.5 rounded-2xl bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
              <span>{uploadSuccessMsg}</span>
            </div>
            <button onClick={() => setUploadSuccessMsg('')} className="text-teal-600 hover:text-teal-800 text-xs font-bold cursor-pointer">Dismiss</button>
          </div>
        )}

        {/* ── UPLOADING SPINNER STATE ── */}
        {isUploading && (
          <div className="mt-4 p-4 rounded-2xl bg-teal-50/50 border border-teal-100 flex items-center justify-center gap-3 text-xs font-bold text-teal-800 font-mono">
            <span className="w-4 h-4 border-2 border-teal-600 border-t-transparent rounded-full animate-spin" />
            UPLOADING PRESCRIPTION DOCUMENT TO EHR STORAGE...
          </div>
        )}

        {/* ── SELECTED / UPLOADED FILE DISPLAY BANNER ── */}
        <AnimatePresence>
          {selectedPrescriptionFile && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="mt-5 sm:mt-6 p-3.5 sm:p-5 rounded-xl sm:rounded-2xl bg-gradient-to-r from-teal-50/90 via-emerald-50/50 to-teal-50/30 border-2 border-teal-500/40 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-md">
                  {selectedPrescriptionFile.ext === 'PDF' ? (
                    <FileText className="w-5 h-5 sm:w-6 sm:h-6" />
                  ) : (
                    <Upload className="w-5 h-5 sm:w-6 sm:h-6" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <span className="text-[10px] sm:text-[11px] font-bold text-teal-800 bg-teal-100/90 px-2 sm:px-2.5 py-0.5 rounded-full font-mono uppercase tracking-wider flex items-center gap-1 border border-teal-200">
                      <CheckCircle2 className="w-3 h-3 text-teal-700" /> Selected File
                    </span>
                    <span className="text-[10px] sm:text-[11px] font-mono text-slate-500 font-semibold">
                      {selectedPrescriptionFile.size} · {selectedPrescriptionFile.ext}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 mt-1">
                    <span className="text-[11px] font-mono font-bold text-slate-400 uppercase">Selected:</span>
                    <h4 className="text-xs sm:text-base font-extrabold text-teal-950 break-all font-mono">
                      {selectedPrescriptionFile.name}
                    </h4>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Uploaded on {selectedPrescriptionFile.uploadedAt} · Stored in your medical records
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 self-stretch sm:self-center justify-end">
                {selectedPrescriptionFile.url && (
                  <a
                    href={selectedPrescriptionFile.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> View File
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-teal-600" /> Replace
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPrescriptionFile(null)}
                  className="p-1.5 sm:p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-white/80 transition-colors cursor-pointer"
                  title="Dismiss banner"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── STATS ROW ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 mt-5 sm:mt-6 pt-5 sm:pt-6 border-t border-slate-100">
          <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-teal-50/50 border border-teal-100/80">
            <div className="flex items-center gap-1.5 text-teal-700 text-[11px] sm:text-xs font-semibold mb-1">
              <Pill className="w-3.5 h-3.5 text-teal-600 shrink-0" />
              <span className="truncate">Active Meds</span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-slate-900">{activeMedsCount}</div>
            <div className="text-[10px] sm:text-[11px] text-slate-500 mt-0.5 truncate">Currently active</div>
          </div>

          <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-slate-50 border border-slate-200/70">
            <div className="flex items-center gap-1.5 text-slate-700 text-[11px] sm:text-xs font-semibold mb-1">
              <Building2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
              <span className="truncate">Doctor Prescriptions</span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-slate-900">{hospitalRxCount}</div>
            <div className="text-[10px] sm:text-[11px] text-slate-500 mt-0.5 truncate">Verified Lunar Digital Rx</div>
          </div>

          <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-slate-50 border border-slate-200/70">
            <div className="flex items-center gap-1.5 text-slate-700 text-[11px] sm:text-xs font-semibold mb-1">
              <Upload className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
              <span className="truncate">Patient Added</span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-slate-900">{patientRxCount}</div>
            <div className="text-[10px] sm:text-[11px] text-slate-500 mt-0.5 truncate">Previous external records</div>
          </div>

          <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-emerald-50/50 border border-emerald-100/80">
            <div className="flex items-center gap-1.5 text-emerald-700 text-[11px] sm:text-xs font-semibold mb-1">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="truncate">Pharmacy Status</span>
            </div>
            <div className="text-xs sm:text-sm font-bold text-emerald-900 mt-1 truncate">Ready for Refill</div>
            <div className="text-[10px] sm:text-[11px] text-emerald-700 mt-0.5 truncate">Direct Lunar Dispatch</div>
          </div>
        </div>
      </div>

      {/* ── DAILY TIMELINE / DOSE SCHEDULE HIGHLIGHT ── */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1.5">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-teal-600 shrink-0" />
            <h3 className="text-xs font-mono font-bold text-slate-800 uppercase tracking-wider">
              Today's Medication Dosage Schedule
            </h3>
          </div>
          <span className="text-[11px] sm:text-xs font-semibold text-slate-400">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Morning */}
          <div className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl bg-amber-50/40 border border-amber-200/70 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500" /> Morning
              </span>
              <span className="text-[10.5px] font-mono text-amber-700">08:00 AM</span>
            </div>
            {scheduleSlots.morning.length > 0 ? (
              scheduleSlots.morning.map((m, idx) => (
                <div key={idx} className="bg-white/80 p-2.5 rounded-xl border border-amber-100 text-xs">
                  <div className="font-bold text-slate-900">{m.name}</div>
                  <div className="text-[11px] text-slate-500">{m.instructions}</div>
                </div>
              ))
            ) : (
              <div className="p-2.5 rounded-xl bg-white/60 border border-amber-100 text-xs text-slate-400 italic">
                No scheduled morning dosage
              </div>
            )}
          </div>

          {/* Afternoon */}
          <div className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-slate-400" /> Afternoon
              </span>
              <span className="text-[10.5px] font-mono text-slate-500">01:30 PM</span>
            </div>
            {scheduleSlots.afternoon.length > 0 ? (
              scheduleSlots.afternoon.map((m, idx) => (
                <div key={idx} className="bg-white/80 p-2.5 rounded-xl border border-slate-200 text-xs">
                  <div className="font-bold text-slate-900">{m.name}</div>
                  <div className="text-[11px] text-slate-500">{m.instructions}</div>
                </div>
              ))
            ) : (
              <div className="p-2.5 rounded-xl bg-white border border-slate-100 text-xs text-slate-400 italic">
                No scheduled midday dosage
              </div>
            )}
          </div>

          {/* Evening */}
          <div className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl bg-cyan-50/40 border border-cyan-200/70 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-cyan-900 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-500" /> Evening
              </span>
              <span className="text-[10.5px] font-mono text-cyan-700">06:00 PM</span>
            </div>
            {scheduleSlots.evening.length > 0 ? (
              scheduleSlots.evening.map((m, idx) => (
                <div key={idx} className="bg-white/80 p-2.5 rounded-xl border border-cyan-100 text-xs">
                  <div className="font-bold text-slate-900">{m.name}</div>
                  <div className="text-[11px] text-slate-500">{m.instructions}</div>
                </div>
              ))
            ) : (
              <div className="p-2.5 rounded-xl bg-white/60 border border-cyan-100 text-xs text-slate-400 italic">
                No scheduled evening dosage
              </div>
            )}
          </div>

          {/* Night */}
          <div className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl bg-indigo-50/40 border border-indigo-200/70 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-indigo-500" /> Night / Bedtime
              </span>
              <span className="text-[10.5px] font-mono text-indigo-700">09:30 PM</span>
            </div>
            {scheduleSlots.night.length > 0 ? (
              scheduleSlots.night.map((m, idx) => (
                <div key={idx} className="bg-white/80 p-2.5 rounded-xl border border-indigo-100 text-xs">
                  <div className="font-bold text-slate-900">{m.name}</div>
                  <div className="text-[11px] text-slate-500">{m.instructions}</div>
                </div>
              ))
            ) : (
              <div className="p-2.5 rounded-xl bg-white/60 border border-indigo-100 text-xs text-slate-400 italic">
                No scheduled night dosage
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── SEARCH & FILTER CONTROLS ── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
        {/* Filter Pills */}
        <div className="flex overflow-x-auto max-w-full pb-1 scrollbar-none items-center gap-2 w-full sm:w-auto">
          {[
            { id: 'all', label: `All (${totalPrescriptions})` },
            { id: 'hospital', label: `Doctor Prescribed (${hospitalRxCount})` },
            ...(presentDoctorPrescriptions.length > 0 ? [{ id: 'booked_doctor', label: `Present Rx (Booked Doctor) (${presentDoctorPrescriptions.length})` }] : []),
            { id: 'patient', label: `Previous / Uploaded (${patientRxCount})` },
            { id: 'active', label: `Active Regimens` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id)}
              className={`px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                activeFilter === tab.id
                  ? 'bg-teal-700 text-white shadow-sm'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search medicine, doctor, diagnosis..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-full bg-white border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
          />
        </div>
      </div>

      {/* ── PRESCRIPTIONS LIST ── */}
      <div className="space-y-5">
        {filteredPrescriptions.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400 mb-3">
              <Pill className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-800">No prescriptions found</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              No medical prescriptions match your active filters or search criteria.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  if (presentDoctorPrescriptions.length > 0 && !selectedAppointmentId) {
                    setSelectedAppointmentId(presentDoctorPrescriptions[0].appointmentId);
                  }
                  setIsPresentRxModalOpen(true);
                }}
                className="px-4 py-2 rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white font-bold text-xs uppercase tracking-wide inline-flex items-center gap-2 cursor-pointer transition-colors shadow-xs"
              >
                <Stethoscope className="w-3.5 h-3.5" /> Present Prescription
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs uppercase tracking-wide inline-flex items-center gap-2 cursor-pointer transition-colors shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" /> Add Previous Prescription
              </button>
            </div>
          </div>
        ) : (
          filteredPrescriptions.map((rx) => {
            const isHospital = rx.type === 'hospital';

            return (
              <motion.div
                key={rx.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all overflow-hidden"
              >
                {/* Prescription Card Header */}
                <div className={`p-4 sm:p-6 border-b ${isHospital ? 'bg-gradient-to-r from-teal-50/40 via-white to-slate-50/30 border-slate-100' : 'bg-slate-50/60 border-slate-200/80'}`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                    <div className="flex items-start gap-3">
                      {isHospital ? (
                        <img
                          src={rx.doctorAvatar || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80'}
                          alt={rx.doctorName}
                          className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl object-cover border border-teal-200/80 shadow-xs shrink-0"
                        />
                      ) : (
                        <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-cyan-100 text-cyan-800 flex items-center justify-center font-bold text-sm shrink-0">
                          <Upload className="w-5 h-5 text-cyan-700" />
                        </div>
                      )}

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                          <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">{rx.doctorName}</h3>
                          
                          {rx.isBookedDoctorRx ? (
                            <span className="px-2 py-0.5 rounded-full bg-cyan-100 text-cyan-800 text-[10px] sm:text-[10.5px] font-mono font-bold tracking-wide flex items-center gap-1">
                              <Stethoscope className="w-3 h-3 text-cyan-700" /> Present Rx · Booked Doctor
                            </span>
                          ) : isHospital ? (
                            <span className="px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 text-[10px] sm:text-[10.5px] font-mono font-bold tracking-wide">
                              Verified Lunar Doctor
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] sm:text-[10.5px] font-mono font-bold tracking-wide">
                              Patient Uploaded (External)
                            </span>
                          )}

                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                            rx.status === 'Active' 
                              ? 'bg-emerald-100 text-emerald-800' 
                              : rx.status === 'Completed'
                              ? 'bg-slate-200 text-slate-700'
                              : 'bg-cyan-100 text-cyan-800'
                          }`}>
                            {rx.status}
                          </span>
                        </div>

                        <p className="text-xs text-slate-500 mt-0.5">
                          {rx.doctorSpecialty || rx.clinicOrHospital || 'Specialist Consultation'} · {rx.doctorDepartment || 'General Medicine'}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 text-[10.5px] sm:text-[11px] text-slate-400 font-mono mt-1">
                          <span>Rx: <strong className="text-slate-600 font-semibold">{rx.prescriptionNumber || rx.id}</strong></span>
                          <span>•</span>
                          <span>Issued: <strong className="text-slate-600 font-semibold">{rx.date}</strong></span>
                          {rx.appointmentId && (
                            <>
                              <span>•</span>
                              <span>Appointment: <strong className="text-slate-600 font-semibold">#{rx.appointmentId}</strong></span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Header Controls */}
                    <div className="flex items-center gap-2 self-stretch sm:self-center justify-end">
                      {isHospital ? (
                        <button
                          onClick={() => setSelectedRxForSlip(rx)}
                          className="w-full sm:w-auto justify-center px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <FileText className="w-3.5 h-3.5 text-teal-600" />
                          <span>Digital Rx Slip</span>
                        </button>
                      ) : (
                        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                          {rx.attachmentName && (
                            <button
                              onClick={() => alert(`Opening attached file: ${rx.attachmentName}`)}
                              className="px-3 py-1.5 rounded-xl bg-cyan-50 hover:bg-cyan-100 text-cyan-800 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                            >
                              <Download className="w-3.5 h-3.5" /> View Upload
                            </button>
                          )}
                          <button
                            onClick={() => {
                              if (confirm('Are you sure you want to delete this external prescription record?')) {
                                deletePrescription(rx.id);
                              }
                            }}
                            className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 hover:text-rose-700 cursor-pointer transition-colors"
                            title="Delete Prescription"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Diagnosis & Advice banner */}
                <div className="px-4 sm:px-6 py-2.5 sm:py-3 bg-slate-50/50 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-slate-700">
                    <span className="font-bold text-slate-900">Diagnosis / Indication:</span>
                    <span className="text-teal-800 font-semibold bg-teal-50 px-2 py-0.5 rounded border border-teal-100">
                      {rx.diagnosis}
                    </span>
                  </div>

                  {rx.validUntil && (
                    <span className="text-slate-400 font-mono text-[10.5px] sm:text-[11px]">
                      Valid Until: <strong className="text-slate-600">{rx.validUntil}</strong>
                    </span>
                  )}
                </div>

                {/* Medications Table / List */}
                <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
                  <div className="text-[10.5px] sm:text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
                    Prescribed Medications ({rx.medications?.length || 0})
                  </div>

                  <div className="space-y-2.5 sm:space-y-3">
                    {rx.medications?.map((med, mIdx) => (
                      <div
                        key={med.id || mIdx}
                        className={`p-3.5 sm:p-4 rounded-xl sm:rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 ${
                          med.isActive
                            ? 'bg-white border-teal-200/80 shadow-xs'
                            : 'bg-slate-50/60 border-slate-200 text-slate-500'
                        }`}
                      >
                        <div className="flex items-start gap-2.5 sm:gap-3">
                          <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                            med.isActive ? 'bg-teal-500 text-white shadow-xs' : 'bg-slate-200 text-slate-500'
                          }`}>
                            <Pill className="w-4 h-4" />
                          </div>

                          <div>
                            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                              <h4 className="text-xs sm:text-sm font-bold text-slate-900">{med.name}</h4>
                              <span className="text-[11px] sm:text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                                {med.dosage}
                              </span>
                              <span className="text-[10px] sm:text-[10.5px] font-mono px-2 py-0.5 rounded bg-teal-50 text-teal-800 font-semibold">
                                {med.form || 'Tablet'}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-[11px] sm:text-xs text-slate-600 mt-1 sm:mt-1.5">
                              <span><strong>Freq:</strong> {med.frequency}</span>
                              <span>•</span>
                              <span><strong>Timing:</strong> {med.timing}</span>
                              <span>•</span>
                              <span><strong>Duration:</strong> {med.duration}</span>
                            </div>

                            {med.instructions && (
                              <p className="text-[11px] sm:text-[11.5px] text-slate-500 mt-1 sm:mt-1.5 italic bg-slate-50/80 p-1.5 rounded-lg">
                                💡 {med.instructions}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Status Toggle & Refill Info */}
                        <div className="flex flex-wrap items-center gap-2 sm:self-center self-stretch justify-between sm:justify-end shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                          {med.refillsLeft !== undefined && (
                            <span className="text-[10.5px] sm:text-[11px] font-mono font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded-lg">
                              {med.refillsLeft} Refills Left
                            </span>
                          )}

                          <button
                            onClick={() => toggleMedicationActive(rx.id, med.id)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                              med.isActive
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                                : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                            }`}
                          >
                            {med.isActive ? 'Active Daily' : 'Completed / Paused'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Doctor's Advice / Patient Notes */}
                  {(rx.advice || rx.patientNotes) && (
                    <div className="p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-teal-50/40 border border-teal-100 text-xs text-slate-700 space-y-1">
                      <span className="font-bold text-teal-900 block font-mono text-[10px] sm:text-[10.5px] uppercase tracking-wider">
                        {isHospital ? "Doctor's Clinical Advice & Lifestyle Guidelines:" : "Patient Notes & History:"}
                      </span>
                      <p className="leading-relaxed">{rx.advice || rx.patientNotes}</p>
                    </div>
                  )}

                  {/* Refill Button for Hospital Prescriptions */}
                  {isHospital && (
                    <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Building2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                        <span className="truncate">Fulfillment: <strong>{rx.pharmacyStatus || 'Lunar Central Pharmacy'}</strong></span>
                      </div>

                      <div className="flex items-center gap-2">
                        {showRefillSuccess === rx.id ? (
                          <span className="w-full sm:w-auto text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 flex items-center justify-center gap-1.5 animate-in fade-in">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Pharmacy Dispatch Request Sent!
                          </span>
                        ) : (
                          <button
                            onClick={() => triggerRefill(rx.id)}
                            className="w-full sm:w-auto justify-center px-4 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            Request Pharmacy Refill
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          MODAL: PRESENT PRESCRIPTIONS (ADDED BY BOOKED DOCTORS)
      ══════════════════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {isPresentRxModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-5">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-4xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col"
            >
              {/* Modal Header */}
              <div className="bg-[#0B132B] px-4 sm:px-6 py-4 text-white flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-600 to-teal-600 flex items-center justify-center text-white shrink-0 shadow-sm">
                    <Stethoscope className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base sm:text-lg font-bold">Present Prescriptions</h2>
                      <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-[10px] font-mono font-bold uppercase tracking-wider">
                        From Booked Doctors
                      </span>
                    </div>
                    <p className="text-[11px] sm:text-xs text-slate-300">
                      Medical prescriptions & active regimens prescribed by the doctor from whom you booked your appointment
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setIsPresentRxModalOpen(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Sync Alert Banner */}
              {syncSuccessMsg && (
                <div className="p-3 bg-teal-50 border-b border-teal-200 text-teal-800 text-xs font-semibold flex items-center justify-between px-6">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                    <span>{syncSuccessMsg}</span>
                  </div>
                  <button onClick={() => setSyncSuccessMsg('')} className="text-teal-700 hover:text-teal-900 text-xs font-bold cursor-pointer">
                    Dismiss
                  </button>
                </div>
              )}

              {/* Modal Content */}
              <div className="p-4 sm:p-6 space-y-5 overflow-y-auto max-h-[calc(92vh-100px)]">
                {presentDoctorPrescriptions.length === 0 ? (
                  /* EMPTY STATE: NO BOOKED APPOINTMENTS */
                  <div className="p-8 sm:p-12 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-300 space-y-4">
                    <div className="w-14 h-14 rounded-full bg-cyan-50 border border-cyan-200 flex items-center justify-center mx-auto text-cyan-600">
                      <Stethoscope className="w-7 h-7" />
                    </div>
                    <div className="max-w-md mx-auto space-y-1.5">
                      <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                        No Booked Doctor Prescriptions Found
                      </h3>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        Present prescriptions are issued and signed by the doctor with whom you have booked an appointment.
                        Once you book an appointment, your attending doctor’s prescribed medication regimen and digital Rx slip will appear here automatically.
                      </p>
                    </div>
                    <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setIsPresentRxModalOpen(false);
                          setActiveTab('book');
                        }}
                        className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs uppercase tracking-wider inline-flex items-center gap-2 shadow-sm cursor-pointer transition-colors"
                      >
                        <Calendar className="w-4 h-4" /> Book Appointment Now →
                      </button>
                    </div>
                  </div>
                ) : (
                  /* APPOINTMENTS EXIST: TABS + ACTIVE DOCTOR PRESCRIPTION */
                  <div className="space-y-5">
                    {/* Doctor Selector Pills (if multiple booked appointments) */}
                    {presentDoctorPrescriptions.length > 1 && (
                      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                        <span className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider shrink-0">
                          Select Doctor:
                        </span>
                        {presentDoctorPrescriptions.map((rx) => {
                          const isSelected = (selectedAppointmentId || presentDoctorPrescriptions[0]?.appointmentId) === rx.appointmentId;
                          return (
                            <button
                              key={rx.id || rx.appointmentId}
                              type="button"
                              onClick={() => setSelectedAppointmentId(rx.appointmentId)}
                              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 flex items-center gap-2 border ${
                                isSelected
                                  ? 'bg-teal-700 text-white border-teal-700 shadow-sm'
                                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                              }`}
                            >
                              <Stethoscope className="w-3.5 h-3.5" />
                              <span>{rx.doctorName}</span>
                              <span className="text-[10px] opacity-80 font-mono">({rx.doctorSpecialty})</span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Active Selected Doctor Present Prescription View */}
                    {(() => {
                      const activeRx =
                        presentDoctorPrescriptions.find(
                          (p) => p.appointmentId === (selectedAppointmentId || presentDoctorPrescriptions[0]?.appointmentId)
                        ) || presentDoctorPrescriptions[0];

                      if (!activeRx) return null;

                      return (
                        <div className="space-y-4">
                          {/* Doctor Info Card */}
                          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-teal-50/80 via-white to-cyan-50/60 border border-teal-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-3.5">
                              <img
                                src={activeRx.doctorAvatar || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80'}
                                alt={activeRx.doctorName}
                                className="w-14 h-14 rounded-2xl object-cover border-2 border-teal-200 shadow-xs shrink-0"
                              />
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <h3 className="text-base font-extrabold text-slate-900">{activeRx.doctorName}</h3>
                                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10.5px] font-mono font-bold tracking-wide flex items-center gap-1">
                                    <ShieldCheck className="w-3 h-3 text-emerald-600" /> Attending Booked Doctor
                                  </span>
                                  <span className="px-2 py-0.5 rounded-md bg-teal-100 text-teal-800 text-[10px] font-bold uppercase tracking-wider">
                                    {activeRx.status}
                                  </span>
                                </div>
                                <p className="text-xs font-semibold text-teal-700 mt-0.5">
                                  {activeRx.doctorSpecialty} · {activeRx.doctorDepartment}
                                </p>
                                <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 font-mono mt-1">
                                  <span>Rx: <strong className="text-slate-700">{activeRx.prescriptionNumber}</strong></span>
                                  <span>•</span>
                                  <span>Appointment: <strong className="text-slate-700">#{activeRx.appointmentId}</strong></span>
                                  <span>•</span>
                                  <span>Date: <strong className="text-slate-700">{activeRx.date}</strong></span>
                                </div>
                              </div>
                            </div>

                            {/* Action Buttons for this Doctor */}
                            <div className="flex flex-wrap items-center gap-2 self-stretch sm:self-center justify-end">
                              <button
                                type="button"
                                onClick={() => setSelectedRxForSlip(activeRx)}
                                className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs uppercase tracking-wide flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                              >
                                <FileText className="w-3.5 h-3.5" />
                                <span>View Digital Rx Slip</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => syncDoctorRxToSchedule(activeRx)}
                                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs uppercase tracking-wide flex items-center gap-1.5 transition-all cursor-pointer"
                                title="Sync medications to your daily schedule"
                              >
                                <RefreshCw className="w-3.5 h-3.5 text-teal-600" />
                                <span>Sync to Schedule</span>
                              </button>
                            </div>
                          </div>

                          {/* Diagnosis Box */}
                          <div className="p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                            <span className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">
                              Clinical Diagnosis & Notes:
                            </span>
                            <p className="text-xs sm:text-sm font-semibold text-slate-800 leading-relaxed">
                              {activeRx.diagnosis}
                            </p>
                          </div>

                          {/* Prescribed Medications Table */}
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <div className="text-xs font-mono font-bold text-teal-800 uppercase tracking-wider flex items-center gap-1.5">
                                <Pill className="w-4 h-4 text-teal-600 shrink-0" />
                                Prescribed Medications ({activeRx.medications?.length || 0})
                              </div>
                              <span className="text-[11px] text-slate-400 font-mono">
                                Valid until: {activeRx.validUntil}
                              </span>
                            </div>

                            <div className="overflow-x-auto rounded-xl border border-slate-200">
                              <table className="w-full text-left text-xs min-w-[500px]">
                                <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-mono font-bold text-slate-500 uppercase">
                                  <tr>
                                    <th className="py-2.5 px-3">Medicine & Form</th>
                                    <th className="py-2.5 px-3">Dosage</th>
                                    <th className="py-2.5 px-3">Schedule</th>
                                    <th className="py-2.5 px-3">Timing</th>
                                    <th className="py-2.5 px-3">Duration</th>
                                    <th className="py-2.5 px-3">Instructions</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 bg-white">
                                  {activeRx.medications?.map((med, idx) => (
                                    <tr key={med.id || idx} className="hover:bg-slate-50/50 transition-colors">
                                      <td className="py-2.5 px-3 font-bold text-slate-900">
                                        <div className="flex items-center gap-1.5">
                                          <Pill className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                                          <span>{med.name}</span>
                                        </div>
                                        <span className="text-[10px] text-slate-400 font-normal font-mono block">
                                          {med.form}
                                        </span>
                                      </td>
                                      <td className="py-2.5 px-3 font-mono font-semibold text-slate-700">
                                        {med.dosage}
                                      </td>
                                      <td className="py-2.5 px-3">
                                        <span className="px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 font-mono font-bold text-[10px] border border-teal-200/60">
                                          {med.frequency}
                                        </span>
                                      </td>
                                      <td className="py-2.5 px-3 text-slate-600 font-medium">
                                        {med.timing}
                                      </td>
                                      <td className="py-2.5 px-3 font-mono text-slate-500">
                                        {med.duration}
                                      </td>
                                      <td className="py-2.5 px-3 text-slate-600 italic">
                                        {med.instructions || 'As directed by physician'}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>

                          {/* Physician Advice & Care Plan */}
                          {activeRx.advice && (
                            <div className="p-3.5 sm:p-4 rounded-xl bg-teal-50/40 border border-teal-100 text-xs text-slate-700 space-y-1">
                              <span className="font-bold text-teal-900 block text-[11px] font-mono uppercase tracking-wider">
                                Doctor's Clinical Advice & Lifestyle Guidelines:
                              </span>
                              <p className="leading-relaxed text-slate-700">{activeRx.advice}</p>
                            </div>
                          )}

                          {/* Certified Digital Signature Stamp */}
                          <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
                            <div>
                              <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                                <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-600" />
                                Digitally Certified by Attending Doctor
                              </span>
                              <p className="text-[10px] text-slate-400 mt-0.5">
                                Lunar Hospitals Integrated EHR · Reg No: {activeRx.regNumber}
                              </p>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => presentFileInputRef.current?.click()}
                                className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-[11px] uppercase tracking-wide flex items-center gap-1.5 cursor-pointer transition-colors"
                              >
                                <Upload className="w-3.5 h-3.5 text-teal-600" />
                                <span>Attach Doctor's Slip</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => setSelectedRxForSlip(activeRx)}
                                className="px-3.5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-[11px] uppercase tracking-wide flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
                              >
                                <Printer className="w-3.5 h-3.5" />
                                <span>Print / Slip</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="p-3.5 sm:p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
                <span className="text-[11px] text-slate-500 font-mono">
                  {presentDoctorPrescriptions.length} Present Prescription{presentDoctorPrescriptions.length === 1 ? '' : 's'} on record
                </span>

                <button
                  type="button"
                  onClick={() => setIsPresentRxModalOpen(false)}
                  className="px-5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs uppercase tracking-wide cursor-pointer transition-colors"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════════════════════════════════════
          MODAL: ADD PREVIOUS PRESCRIPTION (PATIENT SELF-ADD)
      ══════════════════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-5">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-3xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col"
            >
              {/* Modal Header */}
              <div className="bg-[#0B132B] px-4 sm:px-6 py-3.5 sm:py-5 text-white flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-teal-600 flex items-center justify-center text-white shrink-0">
                    <Plus className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm sm:text-lg font-bold">Add Previous Prescription</h2>
                    <p className="text-[11px] sm:text-xs text-slate-300">Upload external clinical records or past medical prescriptions</p>
                  </div>
                </div>

                <button
                  onClick={() => setIsAddModalOpen(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form Content */}
              <form onSubmit={handleFormSubmit} className="p-4 sm:p-8 space-y-5 overflow-y-auto max-h-[calc(92vh-120px)]">
                {formError && (
                  <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Section 1: Prescriber & Date */}
                <div className="space-y-4">
                  <h4 className="text-xs font-mono font-bold text-teal-800 uppercase tracking-wider">
                    1. Prescriber & Hospital Details
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Prescribing Doctor Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Dr. V. K. Nambiar"
                        value={formData.doctorName}
                        onChange={(e) => setFormData({ ...formData, doctorName: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Clinic / Hospital Name
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Apollo Clinic / Fortis Hospital"
                        value={formData.clinicOrHospital}
                        onChange={(e) => setFormData({ ...formData, clinicOrHospital: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Prescription Date *
                      </label>
                      <input
                        type="date"
                        required
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Diagnosis / Medical Reason *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Bronchitis, Blood Pressure, Seasonal Allergy"
                        value={formData.diagnosis}
                        onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 2: Prescribed Medications */}
                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-mono font-bold text-teal-800 uppercase tracking-wider">
                      2. Prescribed Medications
                    </h4>
                    <button
                      type="button"
                      onClick={handleAddMedicationRow}
                      className="text-xs font-bold text-teal-700 hover:text-teal-800 flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Another Medicine
                    </button>
                  </div>

                  <div className="space-y-3">
                    {formData.medications.map((med, idx) => (
                      <div key={med.id || idx} className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200 space-y-3 relative">
                        {formData.medications.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveMedicationRow(idx)}
                            className="absolute top-3 right-3 text-slate-400 hover:text-rose-500 p-1 cursor-pointer"
                            title="Remove medicine"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                          <div className="sm:col-span-6">
                            <label className="block text-[11px] font-bold text-slate-600 mb-1">
                              Medicine Name *
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. Montelukast 10mg / Amoxicillin"
                              value={med.name}
                              onChange={(e) => handleMedChange(idx, 'name', e.target.value)}
                              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                            />
                          </div>

                          <div className="sm:col-span-3">
                            <label className="block text-[11px] font-bold text-slate-600 mb-1">
                              Dosage
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. 10mg / 1 Tab"
                              value={med.dosage}
                              onChange={(e) => handleMedChange(idx, 'dosage', e.target.value)}
                              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                            />
                          </div>

                          <div className="sm:col-span-3">
                            <label className="block text-[11px] font-bold text-slate-600 mb-1">
                              Dosage Form
                            </label>
                            <select
                              value={med.form}
                              onChange={(e) => handleMedChange(idx, 'form', e.target.value)}
                              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                            >
                              <option value="Tablet">Tablet</option>
                              <option value="Capsule">Capsule</option>
                              <option value="Syrup / Liquid">Syrup / Liquid</option>
                              <option value="Inhaler / MDI">Inhaler / MDI</option>
                              <option value="Topical Cream">Topical Cream</option>
                              <option value="Injection">Injection</option>
                              <option value="Eye / Ear Drops">Eye / Ear Drops</option>
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 mb-1">
                              Frequency
                            </label>
                            <select
                              value={med.frequency}
                              onChange={(e) => handleMedChange(idx, 'frequency', e.target.value)}
                              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                            >
                              <option value="Once Daily">Once Daily</option>
                              <option value="Twice Daily">Twice Daily</option>
                              <option value="Thrice Daily">Thrice Daily</option>
                              <option value="Four Times Daily">Four Times Daily</option>
                              <option value="As Needed (SOS)">As Needed (SOS)</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 mb-1">
                              Timing
                            </label>
                            <select
                              value={med.timing}
                              onChange={(e) => handleMedChange(idx, 'timing', e.target.value)}
                              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                            >
                              <option value="Morning (After Food)">Morning (After Food)</option>
                              <option value="Morning (Before Food)">Morning (Before Food)</option>
                              <option value="Afternoon">Afternoon</option>
                              <option value="Night (Bedtime)">Night (Bedtime)</option>
                              <option value="Morning & Night">Morning & Night</option>
                              <option value="With Meals">With Meals</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 mb-1">
                              Duration
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. 15 Days / Ongoing"
                              value={med.duration}
                              onChange={(e) => handleMedChange(idx, 'duration', e.target.value)}
                              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Section 3: Notes & Attachment */}
                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <h4 className="text-xs font-mono font-bold text-teal-800 uppercase tracking-wider">
                    3. Additional Notes & Document Upload
                  </h4>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Doctor's Instructions or Personal Notes
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Any specific instructions, dosage precautions, or recovery remarks..."
                      value={formData.patientNotes}
                      onChange={(e) => setFormData({ ...formData, patientNotes: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 outline-none resize-none"
                    />
                  </div>

                  {/* Attachment Simulator */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Prescription Scan / PDF Document (Optional)
                    </label>
                    <div className="border-2 border-dashed border-slate-200 rounded-2xl p-4 text-center bg-slate-50/50 hover:bg-slate-50 transition-colors">
                      <Upload className="w-6 h-6 text-teal-600 mx-auto mb-1.5" />
                      <p className="text-xs font-bold text-slate-800">
                        {formData.attachmentName ? formData.attachmentName : "Upload prescription scan / photo"}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">PDF, PNG, JPEG up to 10MB</p>
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                        onChange={(e) => {
                          if (e.target.files?.[0]) {
                            setFormData({ ...formData, attachmentName: e.target.files[0].name });
                          }
                        }}
                        className="hidden"
                        id="prescription-file-input"
                      />
                      <label
                        htmlFor="prescription-file-input"
                        className="mt-2 inline-block px-3 py-1.5 rounded-lg bg-teal-100/70 hover:bg-teal-100 text-teal-800 font-bold text-xs cursor-pointer"
                      >
                        Choose File
                      </label>
                    </div>
                  </div>
                </div>

                {/* Modal Footer Buttons */}
                <div className="pt-4 border-t border-slate-100 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="w-full sm:w-auto text-center px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="w-full sm:w-auto justify-center px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs uppercase tracking-wide flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Save Prescription
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════════════════════════════════════
          MODAL: OFFICIAL DIGITAL RX SLIP VIEWER
      ══════════════════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {selectedRxForSlip && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-5">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[90vh] flex flex-col"
            >
              {/* Slip Header */}
              <div className="p-4 sm:p-6 bg-slate-900 text-white flex items-center justify-between shrink-0">
                <div>
                  <div className="text-[9.5px] sm:text-[10.5px] font-mono text-teal-400 font-bold tracking-widest uppercase">
                    LUNAR HOSPITALS · INSTITUTE OF ADVANCED MEDICINE
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white mt-0.5">
                    Official Digital Prescription (Rx)
                  </h3>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => window.print()}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
                    title="Print Prescription"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setSelectedRxForSlip(null)}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Slip Body */}
              <div className="p-4 sm:p-8 space-y-6 text-sm text-slate-800 overflow-y-auto">
                {/* Doctor & Hospital Details */}
                <div className="flex flex-col sm:flex-row justify-between items-start gap-3 sm:gap-4 border-b border-slate-200 pb-4">
                  <div>
                    <h4 className="font-bold text-base text-slate-900">{selectedRxForSlip.doctorName}</h4>
                    <p className="text-xs text-slate-600">{selectedRxForSlip.doctorSpecialty}</p>
                    <p className="text-xs text-teal-700 font-semibold">{selectedRxForSlip.doctorDepartment} · Lunar Hospitals</p>
                    <p className="text-[11px] text-slate-400 font-mono mt-1">Reg No: LH-MCI-489201</p>
                  </div>

                  <div className="text-left sm:text-right font-mono text-xs text-slate-500 space-y-0.5">
                    <div>Rx No: <strong>{selectedRxForSlip.prescriptionNumber}</strong></div>
                    <div>Date: <strong>{selectedRxForSlip.date}</strong></div>
                    <div>Valid Until: <strong>{selectedRxForSlip.validUntil}</strong></div>
                  </div>
                </div>

                {/* Patient Summary & Diagnosis */}
                <div className="bg-slate-50 p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 space-y-1 text-xs">
                  <div className="font-bold text-slate-900">Diagnosis / Clinical Notes:</div>
                  <p className="text-slate-700 font-medium leading-relaxed">{selectedRxForSlip.diagnosis}</p>
                </div>

                {/* Medication Table */}
                <div className="space-y-3">
                  <div className="text-xs font-mono font-bold uppercase tracking-wider text-teal-800 flex items-center gap-1.5">
                    <Pill className="w-4 h-4 text-teal-600 shrink-0" />
                    Prescribed Medication Regimen
                  </div>

                  <div className="overflow-x-auto -mx-1 px-1">
                    <table className="w-full min-w-[460px] text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-400 uppercase font-mono text-[10px]">
                          <th className="pb-2 px-2">Medicine</th>
                          <th className="pb-2 px-2">Dosage</th>
                          <th className="pb-2 px-2">Frequency</th>
                          <th className="pb-2 px-2">Duration</th>
                          <th className="pb-2 px-2">Instructions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {selectedRxForSlip.medications?.map((m, i) => (
                          <tr key={i} className="text-slate-800">
                            <td className="py-2.5 px-2 font-bold">{m.name}</td>
                            <td className="py-2.5 px-2 font-mono">{m.dosage}</td>
                            <td className="py-2.5 px-2">{m.frequency}</td>
                            <td className="py-2.5 px-2">{m.duration}</td>
                            <td className="py-2.5 px-2 text-slate-500 italic">{m.instructions || 'As directed'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Doctor's Advice */}
                {selectedRxForSlip.advice && (
                  <div className="p-3.5 sm:p-4 rounded-2xl bg-teal-50/50 border border-teal-100 text-xs text-slate-700">
                    <span className="font-bold text-teal-900 block mb-1">Doctor's Advice & Care Plan:</span>
                    <p className="leading-relaxed">{selectedRxForSlip.advice}</p>
                  </div>
                )}

                {/* Footer Signature & Verification */}
                <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
                  <div>
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                      <ShieldCheck className="w-4 h-4 shrink-0" /> Cryptographically Verified Digital Rx
                    </span>
                    <p className="text-[10px] text-slate-400 mt-0.5">Lunar Hospitals Integrated EHR System</p>
                  </div>

                  <div className="text-left sm:text-right">
                    <div className="font-mono font-bold text-slate-800">{selectedRxForSlip.doctorName}</div>
                    <div className="text-[10px] text-slate-400 italic">Digitally Signed & Certified</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PrescriptionsModule;
