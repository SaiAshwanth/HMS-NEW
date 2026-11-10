import React, { useState } from 'react';
import { useDoctorStore } from '../stores/useDoctorStore';
import { formatPersonName } from '../../../utils/format.jsx';
import { PrescriptionPreviewModal } from '../components/prescriptions/PrescriptionPreviewModal';
import { PrescriptionFormModal } from '../components/prescriptions/PrescriptionFormModal';
import {
  Pill,
  Search,
  Plus,
  Printer,
  FileText,
  Calendar,
  User,
  ArrowRight,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';

export const PrescriptionsPage = () => {
  const { prescriptions, createPrescription } = useDoctorStore();

  const [search, setSearch] = useState('');
  const [selectedRx, setSelectedRx] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const filteredPrescriptions = prescriptions.filter((rx) => {
    const q = search.toLowerCase();
    return (
      rx.patientName.toLowerCase().includes(q) ||
      rx.uhid.toLowerCase().includes(q) ||
      rx.rxNumber.toLowerCase().includes(q) ||
      rx.diagnosis.toLowerCase().includes(q) ||
      rx.medicines?.some((m) => m.drugName.toLowerCase().includes(q))
    );
  });

  const handleDuplicate = (rx) => {
    createPrescription({
      patientId: rx.patientId,
      patientName: rx.patientName,
      uhid: rx.uhid,
      diagnosis: `${rx.diagnosis} (Refill)`,
      medicines: rx.medicines,
      generalAdvice: rx.generalAdvice,
      followUpDate: '30 Days',
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">
              Prescription Management
            </h1>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
              {prescriptions.length} Records
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Electronic clinical prescriptions with verified formulary dosage and official digital letterhead
          </p>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="px-4 py-2.5 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-xl shadow-sm transition-all flex items-center gap-1.5 self-start sm:self-center"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Prescription</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs flex items-center justify-between gap-4">
        <div className="relative w-full max-w-md">
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by patient, UHID, Rx number, medicine name..."
            className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:bg-white"
          />
        </div>
        <span className="text-xs text-gray-400 hidden sm:inline">
          Showing {filteredPrescriptions.length} prescriptions
        </span>
      </div>

      {/* Prescriptions Grid / Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredPrescriptions.map((rx) => (
          <div
            key={rx.id}
            className="bg-white rounded-3xl p-5 border border-gray-200 hover:border-teal-300 hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              {/* Header */}
              <div className="flex items-start justify-between pb-3 border-b border-gray-100">
                <div>
                  <span className="text-[10px] font-mono font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-lg border border-teal-200">
                    {rx.rxNumber}
                  </span>
                  <h3 className="font-extrabold text-sm text-gray-900 mt-1.5">
                    {rx.patientName}
                  </h3>
                  <p className="text-[11px] text-gray-400 font-mono">{rx.uhid}</p>
                </div>
                <span className="text-[10px] text-gray-400 flex items-center gap-1 font-mono">
                  <Calendar className="w-3 h-3" />
                  {rx.date}
                </span>
              </div>

              {/* Diagnosis */}
              <div className="my-3">
                <span className="text-[10px] font-bold text-gray-400 uppercase block mb-1">
                  Diagnosis
                </span>
                <p className="text-xs font-semibold text-gray-800 line-clamp-1">
                  {rx.diagnosis}
                </p>
              </div>

              {/* Medicines preview */}
              <div className="space-y-1.5 mb-4">
                <span className="text-[10px] font-bold text-gray-400 uppercase block">
                  Prescribed Drugs ({rx.medicines?.length || 0})
                </span>
                <div className="space-y-1">
                  {rx.medicines?.slice(0, 3).map((m, idx) => (
                    <div
                      key={idx}
                      className="p-2 bg-gray-50/80 rounded-xl border border-gray-100 flex items-center justify-between text-xs"
                    >
                      <span className="font-bold text-gray-900">{m.drugName}</span>
                      <span className="text-[11px] font-mono text-teal-700 font-semibold">
                        {m.dosage} • {m.frequency}
                      </span>
                    </div>
                  ))}
                  {rx.medicines?.length > 3 && (
                    <p className="text-[10px] text-gray-400 text-center">
                      +{rx.medicines.length - 3} more medications
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
              <button
                onClick={() => handleDuplicate(rx)}
                className="text-xs font-bold text-gray-500 hover:text-gray-800 hover:bg-gray-100 px-2.5 py-1.5 rounded-lg transition-colors"
              >
                Re-order Refill
              </button>

              <button
                onClick={() => setSelectedRx(rx)}
                className="px-3.5 py-1.5 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>View & Print</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modals */}
      {selectedRx && (
        <PrescriptionPreviewModal
          prescription={selectedRx}
          onClose={() => setSelectedRx(null)}
        />
      )}

      {isCreateModalOpen && (
        <PrescriptionFormModal onClose={() => setIsCreateModalOpen(false)} />
      )}
    </div>
  );
};
