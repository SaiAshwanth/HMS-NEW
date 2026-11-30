import React, { useState } from 'react';
import {
  BedDouble,
  User,
  Clock,
  Sparkles,
  CheckCircle,
  AlertCircle,
  Plus,
  RefreshCw,
  LogOut
} from 'lucide-react';
import { useHMS } from '../context/HMSContext.jsx';

export const WardBedManagementView = () => {
  const {
    wardBeds,
    patients,
    allPatients,
    allocateBed,
    releaseBed,
    updateBedStatus
  } = useHMS();

  const [selectedWard, setSelectedWard] = useState('All');
  const [assignModalBedId, setAssignModalBedId] = useState(null);
  const [selectedPatientId, setSelectedPatientId] = useState('');

  const wards = ['All', 'ICU', 'Emergency', 'General Ward A', 'General Ward B', 'Pediatrics'];

  const filteredBeds = wardBeds.filter(
    (b) => selectedWard === 'All' || b.ward === selectedWard
  );

  const patientPool = (allPatients && allPatients.length > 0) ? allPatients : patients;
  const availablePatients = patientPool.filter(
    (p) => p.status !== 'Discharged' && !p.wardBed
  );

  const getPatientForBed = (bed) => {
    if (!bed || !bed.patientId) return null;
    const bid = String(bed.patientId);
    return patientPool.find((p) => String(p.id) === bid || String(p.PatientId) === bid || String(p.userId) === bid);
  };

  const totalBeds = wardBeds.length;
  const occupiedBeds = wardBeds.filter((b) => b.status === 'Occupied').length;
  const availableBeds = wardBeds.filter((b) => b.status === 'Available').length;
  const cleaningBeds = wardBeds.filter((b) => b.status === 'Cleaning').length;

  const handleAllocate = () => {
    if (assignModalBedId && selectedPatientId) {
      allocateBed(assignModalBedId, selectedPatientId);
      setAssignModalBedId(null);
      setSelectedPatientId('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 break-words">Ward & Bed Occupancy Management</h1>
            <span className="text-[11px] sm:text-xs font-mono font-semibold px-2 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200 shrink-0">
              {occupiedBeds}/{totalBeds} Occupied
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time inpatient facility management: ICU suites, emergency triage bays, and general clinical wards.
          </p>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs bg-white p-2 sm:px-3 sm:py-2 rounded-xl border border-slate-200 shadow-2xs">
          <span className="flex items-center gap-1.5 font-medium text-slate-700">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0"></span> Available ({availableBeds})
          </span>
          <span className="flex items-center gap-1.5 font-medium text-slate-700">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0"></span> Occupied ({occupiedBeds})
          </span>
          <span className="flex items-center gap-1.5 font-medium text-slate-700">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0"></span> Cleaning ({cleaningBeds})
          </span>
        </div>
      </div>

      {/* Ward Filter Buttons */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
        {wards.map((w) => {
          const isSelected = selectedWard === w;
          const count = w === 'All' ? wardBeds.length : wardBeds.filter((b) => b.ward === w).length;
          return (
            <button
              key={w}
              onClick={() => setSelectedWard(w)}
              className={`px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-teal-600 text-white border-teal-600 shadow-2xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {w} ({count})
            </button>
          );
        })}
      </div>

      {/* Bed Grid Layout */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {filteredBeds.map((bed) => {
          const isOccupied = bed.status === 'Occupied';
          const isAvailable = bed.status === 'Available';
          const isCleaning = bed.status === 'Cleaning';

          return (
            <div
              key={bed.id}
              className={`p-4 rounded-xl border transition-all ${
                isOccupied
                  ? 'bg-rose-50/40 border-rose-200'
                  : isAvailable
                  ? 'bg-white border-slate-200 hover:border-emerald-300'
                  : 'bg-amber-50/40 border-amber-200'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    {bed.ward}
                  </span>
                  <div className="text-base font-bold font-mono text-slate-900 flex items-center gap-1.5 mt-0.5">
                    <BedDouble className="w-4 h-4 text-teal-700" />
                    <span>{bed.bedNumber}</span>
                  </div>
                </div>

                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                    isOccupied
                      ? 'bg-rose-100 text-rose-800'
                      : isAvailable
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {bed.status}
                </span>
              </div>

              {/* Patient / Occupancy Information */}
              <div className="mt-4 pt-3 border-t border-slate-200/60 min-h-[56px] text-xs">
                {isOccupied ? (
                  <div className="space-y-1">
                    {(() => {
                      const pRecord = getPatientForBed(bed);
                      const pDisplayName = pRecord?.name || pRecord?.fullName || bed.patientName || 'Admitted Patient';
                      const pDisplayId = pRecord?.mrn || pRecord?.PatientMRN || (bed.patientId ? `ID: #${bed.patientId}` : null);
                      return (
                        <>
                          <div className="font-semibold text-slate-900 flex items-center justify-between gap-1.5">
                            <span className="flex items-center gap-1.5 truncate">
                              <User className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                              <span className="truncate">{pDisplayName}</span>
                            </span>
                            {pDisplayId && (
                              <span className="font-mono text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded shrink-0">
                                {pDisplayId}
                              </span>
                            )}
                          </div>
                          {bed.admittedAt && (
                            <div className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                              <Clock className="w-3 h-3 text-slate-400" />
                              <span>Admitted: {bed.admittedAt}</span>
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>
                ) : isCleaning ? (
                  <div className="text-[11px] text-amber-800 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Sanitization & linen change in progress</span>
                  </div>
                ) : (
                  <div className="text-[11px] text-emerald-700 flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>Bed sanitized & ready for patient</span>
                  </div>
                )}
              </div>

              {/* Bed Actions */}
              <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between gap-1 text-xs">
                {isAvailable && (
                  <button
                    onClick={() => {
                      setAssignModalBedId(bed.id);
                      if (availablePatients.length > 0) {
                        setSelectedPatientId(availablePatients[0].id);
                      }
                    }}
                    className="w-full py-1 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-md transition-colors"
                  >
                    + Assign Patient
                  </button>
                )}

                {isOccupied && (
                  <button
                    onClick={() => releaseBed(bed.id)}
                    className="w-full py-1 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-md transition-colors flex items-center justify-center gap-1"
                  >
                    <LogOut className="w-3 h-3" />
                    <span>Release Bed</span>
                  </button>
                )}

                {isCleaning && (
                  <button
                    onClick={() => updateBedStatus(bed.id, 'Available')}
                    className="w-full py-1 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-md transition-colors"
                  >
                    Mark Clean & Ready
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bed Assignment Modal */}
      {assignModalBedId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 p-4 sm:p-5 w-full max-w-md space-y-4 my-auto max-h-[calc(100dvh-2rem)] overflow-y-auto">
            <h3 className="text-sm font-bold text-slate-900">
              Assign Inpatient to Ward Bed
            </h3>
            <p className="text-xs text-slate-500">
              Select an admitted or waiting patient without an allocated bed:
            </p>

            {availablePatients.length === 0 ? (
              <div className="p-3 rounded-lg bg-amber-50 text-amber-800 text-xs border border-amber-200">
                All currently registered patients already have beds or are discharged.
              </div>
            ) : (
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700 block">
                  Select Patient
                </label>
                <select
                  value={selectedPatientId}
                  onChange={(e) => setSelectedPatientId(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                >
                  {availablePatients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.mrn}) · {p.department}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setAssignModalBedId(null)}
                className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                disabled={availablePatients.length === 0}
                onClick={handleAllocate}
                className="px-4 py-2 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 disabled:opacity-50 rounded-lg cursor-pointer"
              >
                Confirm Bed Allocation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
