import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDoctorStore } from '../../stores/useDoctorStore';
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
  Hash,
} from 'lucide-react';

export const PrescriptionFormModal = ({ onClose, defaultPatient, editPrescription }) => {
  const { createPrescription, updatePrescription, appointments, activeDoctor } = useDoctorStore();

  const isEdit = Boolean(editPrescription);

  // Patient Fields
  const [patientId, setPatientId] = useState(
    editPrescription?.patientId || defaultPatient?.patientId || ''
  );
  const [patientName, setPatientName] = useState(
    editPrescription?.patientName || defaultPatient?.patientName || ''
  );
  const [uhid, setUhid] = useState(
    editPrescription?.uhid || defaultPatient?.uhid || `LH-2026-${Math.floor(1000 + Math.random() * 9000)}`
  );
  const [age, setAge] = useState(
    editPrescription?.age || defaultPatient?.age || 45
  );
  const [gender, setGender] = useState(
    editPrescription?.gender || defaultPatient?.gender || 'Male'
  );
  const [phone, setPhone] = useState(
    editPrescription?.phone || defaultPatient?.phone || '+91 98450 12345'
  );

  // Clinical Fields
  const [category, setCategory] = useState(
    editPrescription?.category || 'Cardiology'
  );
  const [diagnosis, setDiagnosis] = useState(
    editPrescription?.diagnosis || defaultPatient?.chiefComplaints || 'Essential Hypertension (ICD-10: I10)'
  );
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
      setPatientName(apt.patientName || '');
      setUhid(apt.uhid || `LH-2026-${Math.floor(1000 + Math.random() * 9000)}`);
      setAge(apt.age || 45);
      setGender(apt.gender || 'Male');
      setPhone(apt.phone || '+91 98450 12345');
      if (apt.chiefComplaints) {
        setDiagnosis(apt.chiefComplaints);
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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!patientName.trim()) return;

    const payload = {
      patientId: patientId || `p-${Date.now()}`,
      patientName: patientName.trim(),
      uhid: uhid.trim() || `LH-2026-GEN`,
      age: Number(age) || 40,
      gender: gender || 'Male',
      phone: phone || '+91 98450 00000',
      category: category || 'General Medicine',
      diagnosis: diagnosis.trim(),
      medicines: medicines.length > 0 ? medicines : [
        {
          drugName: 'Paracetamol',
          dosage: '650mg',
          frequency: '1-0-1 (Twice daily)',
          duration: '5 Days',
          instructions: 'Take after meals for discomfort',
        },
      ],
      generalAdvice: generalAdvice.trim(),
      investigations: investigations.trim(),
      followUpDate: followUpDate.trim() || '15 Days',
      status: 'Active',
    };

    if (isEdit) {
      updatePrescription(editPrescription.id, payload);
    } else {
      createPrescription(payload);
    }

    onClose();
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
                    {isEdit ? `Edit Prescription (${editPrescription.rxNumber})` : 'New Electronic Prescription'}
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

          {/* Scrollable Form Body */}
          <form id="rx-form" onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-5 flex-1">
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
                {/* Select from Queue */}
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                    Select from Patient Queue
                  </label>
                  <select
                    value={patientId}
                    onChange={handleSelectPatient}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-teal-700 focus:outline-none"
                  >
                    <option value="">-- Manual Entry / Walk-in Patient --</option>
                    {appointments.map((a) => (
                      <option key={a.id} value={a.patientId}>
                        {a.patientName} ({a.uhid}) - {a.slotTime || a.appointmentTime}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Patient Name */}
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                    Patient Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="e.g. Ramesh Chandra Verma"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-teal-700 focus:outline-none"
                  />
                </div>

                {/* UHID */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[10px] font-bold text-slate-600 uppercase">
                      UHID Number *
                    </label>
                    <button
                      type="button"
                      onClick={handleGenerateUhid}
                      className="text-[9px] font-bold text-teal-700 hover:underline"
                    >
                      Regen
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    value={uhid}
                    onChange={(e) => setUhid(e.target.value)}
                    placeholder="LH-2026-001234"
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
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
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
                    <option value="Cardiology">Cardiology</option>
                    <option value="Endocrine & Diabetes">Endocrine & Diabetes</option>
                    <option value="General Medicine">General Medicine</option>
                    <option value="Nephrology">Nephrology</option>
                    <option value="Orthopedics">Orthopedics</option>
                    <option value="Pulmonology">Pulmonology</option>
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

              <RxQuickAdd medicines={medicines} onChange={setMedicines} />
            </div>

            {/* 4. Lifestyle & Dietary Instructions */}
            <div className="space-y-2 pt-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 text-teal-700" />
                <span>4. Dietary & Lifestyle Instructions</span>
              </label>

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
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                form="rx-form"
                disabled={!patientName.trim()}
                className="px-5 py-2.5 bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs hover:shadow-md flex items-center gap-2 transition-all cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{isEdit ? 'Save Changes' : 'Issue Official Prescription'}</span>
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
