import React, { useState, useEffect, useMemo } from 'react';
import {
  BedDouble,
  User,
  Clock,
  Sparkles,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  LogOut,
  X
} from 'lucide-react';
import { useHMS } from '../context/HMSContext.jsx';
import { formatPersonName } from '../../../utils/format.jsx';

export const WardBedManagementView = () => {
  const {
    wardBeds = [],
    patients = [],
    allPatients = [],
    loadingPatients = false,
    patientsError = null,
    loadingBeds = false,
    bedsError = null,
    bedsApiMissing = true,
    fetchBedOccupancyData,
    allocateBed,
    releaseBed,
    updateBedStatus
  } = useHMS();

  const [selectedWard, setSelectedWard] = useState('All');
  const [assignModalBedId, setAssignModalBedId] = useState(null);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [releaseConfirmBed, setReleaseConfirmBed] = useState(null);

  const [submittingBedId, setSubmittingBedId] = useState(null);
  const [modalError, setModalError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);

  useEffect(() => {
    if (typeof fetchBedOccupancyData === 'function') {
      fetchBedOccupancyData().catch(() => {});
    }
  }, [fetchBedOccupancyData]);

  // Derive ward tabs dynamically from actual bed records (always keeping 'All')
  const wards = useMemo(() => {
    const dynamicWards = Array.from(
      new Set((wardBeds || []).map((b) => b?.ward).filter(Boolean))
    );
    return ['All', ...dynamicWards];
  }, [wardBeds]);

  // Reset selectedWard back to 'All' if that ward no longer exists in wardBeds
  useEffect(() => {
    if (selectedWard !== 'All' && !wards.includes(selectedWard)) {
      setSelectedWard('All');
    }
  }, [wards, selectedWard]);

  const filteredBeds = useMemo(
    () =>
      (wardBeds || []).filter(
        (b) => selectedWard === 'All' || b.ward === selectedWard
      ),
    [wardBeds, selectedWard]
  );

  const occupiedPatientIds = useMemo(() => {
    const ids = new Set();
    (wardBeds || []).forEach((b) => {
      if (b?.status === 'Occupied' && b?.patientId) {
        ids.add(String(b.patientId));
      }
    });
    return ids;
  }, [wardBeds]);

  const patientPool = useMemo(
    () => (allPatients && allPatients.length > 0 ? allPatients : patients) || [],
    [allPatients, patients]
  );

  const availablePatients = useMemo(
    () =>
      patientPool.filter((p) => {
        if (!p || p.status === 'Discharged' || p.wardBed) return false;
        const ids = [p.id, p.PatientId, p.patientId, p.userId]
          .filter(Boolean)
          .map(String);
        return !ids.some((id) => occupiedPatientIds.has(id));
      }),
    [patientPool, occupiedPatientIds]
  );

  const getPatientForBed = (bed) => {
    if (!bed || !bed.patientId) return null;
    const bid = String(bed.patientId);
    return patientPool.find(
      (p) =>
        String(p.id) === bid ||
        String(p.PatientId) === bid ||
        String(p.userId) === bid
    );
  };

  const assignModalBed = useMemo(
    () => (wardBeds || []).find((b) => String(b.id) === String(assignModalBedId)) || null,
    [wardBeds, assignModalBedId]
  );

  const totalBeds = wardBeds.length;
  const occupiedBeds = wardBeds.filter((b) => b.status === 'Occupied').length;
  const availableBeds = wardBeds.filter((b) => b.status === 'Available').length;
  const cleaningBeds = wardBeds.filter((b) => b.status === 'Cleaning').length;

  const isLoading = loadingBeds;
  const activeApiError = bedsError;

  const handleRefresh = async () => {
    if (isLoading) return;
    setActionError(null);
    if (typeof fetchBedOccupancyData === 'function') {
      try {
        await fetchBedOccupancyData();
      } catch {
        // Error state is handled by context
      }
    }
  };

  const openAssignModal = (bed) => {
    if (!bed || bed.status !== 'Available' || submittingBedId) return;
    setModalError(null);
    setActionError(null);
    setAssignModalBedId(bed.id);
    setSelectedPatientId(availablePatients.length > 0 ? String(availablePatients[0].id || availablePatients[0].PatientId || '') : '');
  };

  const closeAssignModal = () => {
    if (submittingBedId) return;
    setAssignModalBedId(null);
    setSelectedPatientId('');
    setModalError(null);
  };

  const handleAllocate = async () => {
    if (submittingBedId) return;
    setModalError(null);
    setActionError(null);

    if (!assignModalBed || assignModalBed.status !== 'Available') {
      setModalError('Selected bed is not available for assignment.');
      return;
    }
    if (!selectedPatientId) {
      setModalError('Please select a patient before confirming bed allocation.');
      return;
    }

    const chosenPatient = availablePatients.find(
      (p) =>
        String(p.id) === String(selectedPatientId) ||
        String(p.PatientId) === String(selectedPatientId) ||
        String(p.userId) === String(selectedPatientId)
    );
    if (!chosenPatient) {
      setModalError('Selected patient is invalid or already assigned to a bed.');
      return;
    }

    setSubmittingBedId(assignModalBed.id);
    try {
      const result = await allocateBed(assignModalBed.id, selectedPatientId);
      const patientLabel = formatPersonName(
        chosenPatient.name || chosenPatient.fullName || chosenPatient.FullName || result?.patientName || 'Patient'
      );
      setActionSuccess(
        `${patientLabel} assigned to ${assignModalBed.ward} - ${assignModalBed.bedNumber}.`
      );
      setAssignModalBedId(null);
      setSelectedPatientId('');
    } catch (err) {
      setModalError(err?.message || 'Failed to assign patient to bed.');
    } finally {
      setSubmittingBedId(null);
    }
  };

  const openReleaseConfirm = (bed) => {
    if (!bed || bed.status !== 'Occupied' || submittingBedId) return;
    setModalError(null);
    setActionError(null);
    setReleaseConfirmBed(bed);
  };

  const closeReleaseConfirm = () => {
    if (submittingBedId) return;
    setReleaseConfirmBed(null);
    setModalError(null);
  };

  const handleConfirmRelease = async () => {
    if (!releaseConfirmBed || submittingBedId) return;
    setModalError(null);
    setActionError(null);
    setSubmittingBedId(releaseConfirmBed.id);

    try {
      await releaseBed(releaseConfirmBed.id);
      setActionSuccess(
        `${releaseConfirmBed.ward} - ${releaseConfirmBed.bedNumber} released and marked for cleaning.`
      );
      setReleaseConfirmBed(null);
    } catch (err) {
      setModalError(err?.message || 'Failed to release bed.');
    } finally {
      setSubmittingBedId(null);
    }
  };

  const handleMarkCleanAndReady = async (bed) => {
    if (!bed || bed.status !== 'Cleaning' || submittingBedId) return;
    setActionError(null);
    setSubmittingBedId(bed.id);

    try {
      await updateBedStatus(bed.id, 'Available');
      setActionSuccess(
        `${bed.ward} - ${bed.bedNumber} marked clean and ready for patient assignment.`
      );
    } catch (err) {
      setActionError(err?.message || 'Failed to update bed status.');
    } finally {
      setSubmittingBedId(null);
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

        <div className="flex flex-wrap items-center gap-2">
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

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isLoading || Boolean(submittingBedId)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-teal-700 bg-white border border-teal-200 rounded-xl hover:bg-teal-50 transition-colors shadow-2xs cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            title="Refresh live patient and bed occupancy data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>{isLoading ? 'Syncing...' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* Action Success Banner */}
      {actionSuccess && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900"
        >
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-medium">{actionSuccess}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionSuccess(null)}
            aria-label="Dismiss success notice"
            className="p-1 text-emerald-700 hover:bg-emerald-100 rounded-md transition-colors cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* API Error / Action Error Banner */}
      {(activeApiError || actionError) && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-900"
        >
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>
              <strong>API Error:</strong> {actionError || activeApiError}
            </span>
          </div>
          {activeApiError ? (
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isLoading}
              className="px-2.5 py-1 text-xs font-bold text-rose-900 bg-rose-100 hover:bg-rose-200 rounded-md transition-colors cursor-pointer shrink-0 disabled:opacity-50"
            >
              Retry
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setActionError(null)}
              aria-label="Dismiss error notice"
              className="p-1 text-rose-700 hover:bg-rose-100 rounded-md transition-colors cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Missing Backend Ward/Bed API Notice */}
      {bedsApiMissing && (
        <div className="flex items-start gap-2.5 p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-semibold">
              Backend Ward & Bed Endpoints Not Yet Available
            </p>
            <p className="text-[11px] text-amber-800 leading-relaxed">
              Patient records are connected to{' '}
              <span className="font-mono bg-amber-100/80 px-1 py-0.2 rounded border border-amber-200">
                GET /api/v1/superadmin/patients
              </span>
              . Dedicated ward/bed endpoints (list wards/beds, assign bed, release bed, and cleaning status updates) are currently missing on the backend server (HTTP 404).
            </p>
          </div>
        </div>
      )}

      {/* Ward Filter Buttons */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
        {wards.map((w) => {
          const isSelected = selectedWard === w;
          const count = w === 'All' ? wardBeds.length : wardBeds.filter((b) => b.ward === w).length;
          return (
            <button
              key={w}
              type="button"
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

      {/* Loading / Empty / Bed Grid Layout */}
      {isLoading && wardBeds.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-2xs">
          <RefreshCw className="w-8 h-8 text-teal-600 animate-spin mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-800">Loading Ward & Bed Occupancy...</h3>
          <p className="text-xs text-slate-500 mt-1">
            Synchronizing inpatient registry from Lunar Hospitals API.
          </p>
        </div>
      ) : filteredBeds.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-2xs">
          <BedDouble className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <h3 className="text-sm font-bold text-slate-800">
            {wardBeds.length === 0
              ? 'No Ward or Bed Records Available'
              : `No Beds Found in ${selectedWard}`}
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            {wardBeds.length === 0
              ? 'No live ward or bed records were returned. Once backend ward & bed APIs are deployed, hospital beds will appear here automatically.'
              : 'Try selecting another ward or view all wards.'}
          </p>
          {wardBeds.length > 0 && selectedWard !== 'All' ? (
            <button
              type="button"
              onClick={() => setSelectedWard('All')}
              className="mt-3 px-3 py-1.5 text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors cursor-pointer"
            >
              Show All Wards
            </button>
          ) : (
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isLoading}
              className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Refresh Data</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {filteredBeds.map((bed) => {
            const isOccupied = bed.status === 'Occupied';
            const isAvailable = bed.status === 'Available';
            const isCleaning = bed.status === 'Cleaning';
            const isBusy = String(submittingBedId) === String(bed.id);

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
                        const pDisplayName = formatPersonName(
                          pRecord?.name || pRecord?.fullName || bed.patientName || 'Admitted Patient'
                        );
                        const pDisplayId =
                          pRecord?.mrn ||
                          pRecord?.PatientMRN ||
                          bed.patientMrn ||
                          (bed.patientId ? `ID: #${bed.patientId}` : null);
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
                      type="button"
                      disabled={Boolean(submittingBedId)}
                      onClick={() => openAssignModal(bed)}
                      className="w-full py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-md transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      + Assign Patient
                    </button>
                  )}

                  {isOccupied && (
                    <button
                      type="button"
                      disabled={Boolean(submittingBedId)}
                      onClick={() => openReleaseConfirm(bed)}
                      className="w-full py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-md transition-colors flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <LogOut className="w-3 h-3" />
                      <span>Release Bed</span>
                    </button>
                  )}

                  {isCleaning && (
                    <button
                      type="button"
                      disabled={Boolean(submittingBedId)}
                      onClick={() => handleMarkCleanAndReady(bed)}
                      className="w-full py-1.5 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-md transition-colors flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isBusy && <RefreshCw className="w-3 h-3 animate-spin" />}
                      <span>{isBusy ? 'Updating...' : 'Mark Clean & Ready'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bed Assignment Modal */}
      {assignModalBed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 p-4 sm:p-5 w-full max-w-md space-y-4 my-auto max-h-[calc(100dvh-2rem)] overflow-y-auto">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Assign Inpatient to Ward Bed
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {assignModalBed.ward} · <span className="font-mono font-semibold text-teal-700">{assignModalBed.bedNumber}</span>
                </p>
              </div>
              <button
                type="button"
                disabled={Boolean(submittingBedId)}
                onClick={closeAssignModal}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer disabled:opacity-50"
                aria-label="Close assignment modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Select an admitted or waiting patient without an allocated bed:
            </p>

            {modalError && (
              <div role="alert" className="p-2.5 rounded-lg bg-rose-50 text-rose-700 text-xs border border-rose-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            {isLoading && availablePatients.length === 0 ? (
              <div className="p-3 rounded-lg bg-slate-50 text-slate-600 text-xs border border-slate-200 flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-teal-600" />
                <span>Loading eligible patients from backend...</span>
              </div>
            ) : availablePatients.length === 0 ? (
              <div className="p-3 rounded-lg bg-amber-50 text-amber-800 text-xs border border-amber-200">
                No unassigned active patients found in the registry.
              </div>
            ) : (
              <div className="space-y-2">
                <label htmlFor="assign-bed-patient-select" className="text-xs font-semibold text-slate-700 block">
                  Select Patient
                </label>
                <select
                  id="assign-bed-patient-select"
                  value={selectedPatientId}
                  disabled={Boolean(submittingBedId)}
                  onChange={(e) => {
                    setSelectedPatientId(e.target.value);
                    setModalError(null);
                  }}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20 disabled:opacity-60"
                >
                  <option value="">-- Select a patient --</option>
                  {availablePatients.map((p) => {
                    const pid = String(p.id || p.PatientId || p.userId || '');
                    const pname = formatPersonName(p.name || p.fullName || p.FullName || 'Patient');
                    const pmrn = p.mrn || p.PatientMRN || 'MRN';
                    return (
                      <option key={pid} value={pid}>
                        {pname} ({pmrn}) · {p.department || 'General'}
                      </option>
                    );
                  })}
                </select>
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={Boolean(submittingBedId)}
                onClick={closeAssignModal}
                className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={availablePatients.length === 0 || !selectedPatientId || Boolean(submittingBedId)}
                onClick={handleAllocate}
                className="px-4 py-2 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                {submittingBedId === assignModalBed.id && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                <span>{submittingBedId === assignModalBed.id ? 'Assigning...' : 'Confirm Bed Allocation'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Release Bed Confirmation Modal */}
      {releaseConfirmBed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 sm:p-6 w-full max-w-md space-y-4 my-auto max-h-[calc(100dvh-2rem)] overflow-y-auto">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                <LogOut className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-900">
                  Release Occupied Bed
                </h3>
                <p className="text-xs text-slate-500 truncate">
                  {releaseConfirmBed.ward} · <span className="font-mono font-semibold">{releaseConfirmBed.bedNumber}</span>
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to release bed{' '}
              <span className="font-semibold text-slate-900">
                {releaseConfirmBed.ward} - {releaseConfirmBed.bedNumber}
              </span>
              {releaseConfirmBed.patientName ? (
                <>
                  {' '}currently assigned to{' '}
                  <span className="font-semibold text-slate-900">
                    {formatPersonName(releaseConfirmBed.patientName)}
                  </span>
                </>
              ) : null}
              ?
            </p>

            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200/80 text-[11px] text-amber-800 space-y-1">
              <p className="font-semibold flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>Sanitization Queue Notice</span>
              </p>
              <p className="text-slate-600 leading-normal">
                Releasing this bed will unassign the patient and move the bed to Cleaning status until marked clean and ready.
              </p>
            </div>

            {modalError && (
              <div role="alert" className="p-2.5 rounded-lg bg-rose-50 text-rose-700 text-xs border border-rose-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 text-xs">
              <button
                type="button"
                onClick={closeReleaseConfirm}
                disabled={Boolean(submittingBedId)}
                className="px-4 py-2 font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRelease}
                disabled={Boolean(submittingBedId)}
                className="px-4 py-2 font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {submittingBedId === releaseConfirmBed.id && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                <span>{submittingBedId === releaseConfirmBed.id ? 'Releasing...' : 'Confirm Release'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
