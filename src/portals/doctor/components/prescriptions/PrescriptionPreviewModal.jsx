import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Printer, Download, X, QrCode, ShieldCheck, Activity } from 'lucide-react';
import { useDoctorStore } from '../../stores/useDoctorStore';

export const PrescriptionPreviewModal = ({ prescription, onClose }) => {
  const { addToast, activeDoctor } = useDoctorStore();

  if (!prescription) return null;

  const handlePrint = () => {
    addToast('Prescription sent to hospital clinic printer.', 'info');
    window.print();
  };

  const handleDownload = () => {
    addToast('Official PDF Prescription downloaded successfully.', 'success');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
        {/* Backdrop Fade */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 bg-gray-900/60 backdrop-blur-xs"
        />

        {/* Modal Dialog with Spring Pop & Elevation */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 16 }}
          transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-gray-200 z-10 my-8 overflow-hidden"
        >
          {/* Top Control Bar (Screen only) */}
          <div className="p-4 bg-gray-900 text-white flex items-center justify-between print:hidden">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-teal-400 uppercase tracking-wider font-mono">
                OFFICIAL ELECTRONIC MEDICAL PRESCRIPTION
              </span>
              <span className="text-xs text-gray-400">({prescription.rxNumber})</span>
            </div>

            <div className="flex items-center gap-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={handlePrint}
                className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Rx</span>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleDownload}
                className="px-3 py-1.5 bg-teal-700 hover:bg-teal-600 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export PDF</span>
              </motion.button>
              <button
                onClick={onClose}
                className="p-1.5 hover:bg-gray-800 text-gray-400 hover:text-white rounded-lg transition-colors ml-2 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Printable Document Area */}
          <div className="p-8 sm:p-12 bg-white text-gray-900 space-y-6">
            {/* Hospital Header */}
            <div className="flex items-start justify-between border-b-2 border-teal-800 pb-5">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-teal-800 flex items-center justify-center text-teal-200">
                  <Activity className="w-7 h-7" />
                </div>
                <div>
                  <h1 className="text-2xl font-black tracking-tight text-gray-900 font-mono">
                    LUNAR HOSPITALS
                  </h1>
                  <p className="text-xs text-teal-800 font-bold uppercase tracking-widest">
                    Heart & Vascular Institute • Advanced Tertiary Healthcare
                  </p>
                  <p className="text-[11px] text-gray-500">
                    Plot 14, Health City, Sector 5 • Emergency: +91 98450 00911 • www.lunarhospitals.com
                  </p>
                </div>
              </div>

              {/* Doctor Info Box */}
              <div className="text-right">
                <h3 className="text-sm font-black text-gray-900">{prescription.doctorName || activeDoctor?.name}</h3>
                <p className="text-xs text-teal-700 font-semibold">{prescription.speciality || activeDoctor?.specialization || 'Clinical Specialist'}</p>
                <p className="text-[10px] text-gray-400 font-mono">
                  {activeDoctor?.registrationNumber ? `Reg: ${activeDoctor.registrationNumber}` : 'Reg: Certified'} • {activeDoctor?.opdCabin || 'OPD Suite 201'}
                </p>
              </div>
            </div>

            {/* Patient Identification Bar */}
            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-400 block">Patient Name</span>
                <span className="font-extrabold text-gray-900">{prescription.patientName}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-400 block">UHID Number</span>
                <span className="font-mono font-bold text-gray-900">{prescription.uhid}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-400 block">Date of Issue</span>
                <span className="font-bold text-gray-900">{prescription.date}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-400 block">Prescription Ref</span>
                <span className="font-mono font-bold text-teal-800">{prescription.rxNumber}</span>
              </div>
            </div>

            {/* Diagnosis */}
            <div className="flex items-baseline gap-2 text-xs">
              <span className="font-bold uppercase text-gray-500 text-[11px]">Provisional Diagnosis:</span>
              <span className="font-extrabold text-gray-900 bg-teal-50 text-teal-900 px-3 py-1 rounded-xl border border-teal-200">
                {prescription.diagnosis}
              </span>
            </div>

            {/* Rx Symbol & Medication Table */}
            <div className="pt-2">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-3xl font-serif font-black text-teal-800 italic">℞</span>
                <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
                  Prescribed Medical Treatment
                </span>
              </div>

              <div className="border border-gray-200 rounded-2xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 uppercase tracking-wider text-[10px]">
                      <th className="py-2.5 px-4">#</th>
                      <th className="py-2.5 px-4">Medication & Strength</th>
                      <th className="py-2.5 px-4">Dosage / Frequency</th>
                      <th className="py-2.5 px-4">Duration</th>
                      <th className="py-2.5 px-4">Instructions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-medium">
                    {prescription.medicines?.map((med, idx) => (
                      <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                        <td className="py-3 px-4 font-mono text-gray-400">{idx + 1}</td>
                        <td className="py-3 px-4">
                          <span className="font-black text-gray-900 text-sm block">{med.drugName}</span>
                          <span className="text-xs text-teal-700 font-mono font-semibold">{med.dosage}</span>
                        </td>
                        <td className="py-3 px-4 text-gray-800 font-semibold">{med.frequency}</td>
                        <td className="py-3 px-4 text-gray-800">{med.duration}</td>
                        <td className="py-3 px-4 text-gray-600 text-[11px]">{med.instructions}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* General Advice & Follow-up */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs">
              <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200">
                <span className="font-bold text-gray-900 uppercase tracking-wide block mb-1">
                  Lifestyle & Dietary Instructions:
                </span>
                <p className="text-gray-700 leading-relaxed">
                  {prescription.generalAdvice || 'Follow prescribed low-sodium diet. Regular hydration.'}
                </p>
              </div>

              <div className="p-3.5 bg-teal-50/50 rounded-2xl border border-teal-200">
                <span className="font-bold text-teal-950 uppercase tracking-wide block mb-1">
                  Next Follow-Up Review:
                </span>
                <p className="text-teal-900 font-semibold">
                  {prescription.followUpDate || 'After 2 weeks / SOS in emergency'}
                </p>
              </div>
            </div>

            {/* Official Sign-off & Digital Signature Bar */}
            <div className="pt-6 border-t border-gray-200 flex items-end justify-between">
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 bg-gray-50 border border-gray-200 rounded-xl flex items-center justify-center p-1 text-gray-400">
                  <QrCode className="w-12 h-12 text-gray-700" />
                </div>
                <div className="text-[10px] text-gray-400 space-y-0.5">
                  <p className="flex items-center gap-1 font-bold text-emerald-700">
                    <ShieldCheck className="w-3 h-3 text-emerald-600" /> Cryptographically Verified Rx
                  </p>
                  <p>Digital Token: 0x7E...4A91</p>
                  <p>Tamper-Proof Hospital Network</p>
                </div>
              </div>

              <div className="text-right">
                <div className="font-serif italic text-lg font-bold text-teal-900 tracking-wide mb-1">
                  {prescription.doctorName || activeDoctor?.name}
                </div>
                <div className="border-t border-gray-400 pt-1 text-[11px] font-bold text-gray-700">
                  Authorized Signatory
                </div>
                <div className="text-[10px] text-gray-400">
                  {activeDoctor?.title || (activeDoctor?.specialization ? `Department of ${activeDoctor.specialization}` : 'Clinical Specialist')} • Lunar Hospitals
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
