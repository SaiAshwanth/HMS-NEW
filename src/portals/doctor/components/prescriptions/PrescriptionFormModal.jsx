import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDoctorStore } from '../../stores/useDoctorStore';
import { RxQuickAdd } from '../consultation/RxQuickAdd';
import { Pill, X, Check, FileText } from 'lucide-react';

export const PrescriptionFormModal = ({ onClose, defaultPatient }) => {
  const { createPrescription, appointments } = useDoctorStore();

  const [patientName, setPatientName] = useState(defaultPatient?.patientName || '');
  const [uhid, setUhid] = useState(defaultPatient?.uhid || '');
  const [patientId, setPatientId] = useState(defaultPatient?.patientId || 'p-101');
  const [diagnosis, setDiagnosis] = useState(defaultPatient?.chiefComplaints || 'Essential Hypertension');
  const [medicines, setMedicines] = useState([]);
  const [generalAdvice, setGeneralAdvice] = useState('Maintain low-salt diet. Hydrate adequately.');
  const [followUpDate, setFollowUpDate] = useState('4 Weeks (Review BP & lipid log)');

  const handleSelectPatient = (e) => {
    const pId = e.target.value;
    setPatientId(pId);
    const apt = appointments.find((a) => a.patientId === pId);
    if (apt) {
      setPatientName(apt.patientName);
      setUhid(apt.uhid);
      setDiagnosis(apt.chiefComplaints || 'Routine Follow-up');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!patientName.trim()) return;

    createPrescription({
      patientId,
      patientName,
      uhid: uhid || 'LH-2026-GEN',
      diagnosis,
      medicines,
      generalAdvice,
      followUpDate,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 bg-gray-900/40 backdrop-blur-xs"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 16 }}
          transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-gray-100 p-6 z-10 my-6 max-h-[92vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-800">
                <Pill className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-gray-900">
                  New Electronic Prescription
                </h3>
                <p className="text-xs text-gray-500">
                  Generate official prescription and store in patient EMR
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 pt-4">
            {/* Patient Selection Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">
                  Select from Queue
                </label>
                <select
                  value={patientId}
                  onChange={handleSelectPatient}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:ring-1 focus:ring-teal-700"
                >
                  <option value="">-- Manual Input --</option>
                  {appointments.map((a) => (
                    <option key={a.id} value={a.patientId}>
                      {a.patientName} ({a.uhid})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">
                  Patient Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="Patient name"
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 focus:ring-1 focus:ring-teal-700"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">
                  UHID / Hospital ID
                </label>
                <input
                  type="text"
                  value={uhid}
                  onChange={(e) => setUhid(e.target.value)}
                  placeholder="e.g. LH-2026-004812"
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs font-mono text-gray-800 focus:ring-1 focus:ring-teal-700"
                />
              </div>
            </div>

            {/* Diagnosis */}
            <div>
              <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">
                Clinical Diagnosis / Medical Indication *
              </label>
              <input
                type="text"
                required
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                placeholder="e.g. Atherosclerotic heart disease, Essential hypertension..."
                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 focus:ring-1 focus:ring-teal-700"
              />
            </div>

            {/* Medication Builder using RxQuickAdd */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Medications & Dosage Schedule:
              </label>
              <RxQuickAdd medicines={medicines} onChange={setMedicines} />
            </div>

            {/* Advice & Follow-up */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">
                  Dietary & Lifestyle Instructions:
                </label>
                <textarea
                  rows={2}
                  value={generalAdvice}
                  onChange={(e) => setGeneralAdvice(e.target.value)}
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:ring-1 focus:ring-teal-700"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">
                  Follow-Up Advice:
                </label>
                <input
                  type="text"
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  placeholder="e.g. Review after 15 days..."
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:ring-1 focus:ring-teal-700"
                />
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-end gap-2 pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={!patientName.trim() || medicines.length === 0}
                className="px-5 py-2 bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Issue Official Prescription</span>
              </motion.button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
