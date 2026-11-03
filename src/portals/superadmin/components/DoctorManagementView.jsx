import React, { useState, useEffect, useMemo } from 'react';
import {
  Stethoscope,
  GraduationCap,
  Award,
  Phone,
  Mail,
  Building,
  DollarSign,
  Search,
  Filter,
  Plus,
  Clock,
  CheckCircle2,
  Trash2,
  UserCheck,
  UserX,
  Calendar,
  RefreshCw,
  AlertCircle,
  Edit2
} from 'lucide-react';
import { useHMS, sortDoctorsLatestFirst } from '../context/HMSContext.jsx';
import { HOSPITAL_DEPARTMENTS } from '../data/mockData.js';
import { Pagination } from './Pagination.jsx';

export const DoctorManagementView = () => {
  const {
    doctors,
    loadingDoctors,
    doctorsError,
    fetchDoctors,
    doctorPaginationMeta,
    searchQuery,
    setSearchQuery,
    setIsDoctorModalOpen,
    setSelectedDoctorForDetail,
    setDoctorToEdit,
    deactivateDoctor,
    formatINR
  } = useHMS();

  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [viewMode, setViewMode] = useState('table');

  // Deactivation confirmation modal state
  const [deactivateDoctorTarget, setDeactivateDoctorTarget] = useState(null);
  const [isDeactivating, setIsDeactivating] = useState(false);

  // Pagination state (10 records per page by default)
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Fetch paginated doctors from API whenever page or pageSize changes
  useEffect(() => {
    fetchDoctors({ page: currentPage, pageSize });
  }, [currentPage, pageSize, fetchDoctors]);

  const specialties = ['All', ...HOSPITAL_DEPARTMENTS];

  const filteredDoctors = useMemo(() => {
    return doctors.filter((doc) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        doc.name?.toLowerCase().includes(q) ||
        doc.specialty?.toLowerCase().includes(q) ||
        doc.qualification?.toLowerCase().includes(q) ||
        doc.phone?.toLowerCase().includes(q) ||
        doc.email?.toLowerCase().includes(q) ||
        doc.doctorCode?.toLowerCase().includes(q);

      const matchesSpecialty = selectedSpecialty === 'All' || doc.specialty === selectedSpecialty;

      return matchesSearch && matchesSpecialty;
    });
  }, [doctors, searchQuery, selectedSpecialty]);

  // Reset to page 1 whenever search query or filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedSpecialty]);

  const hasActiveFilters = Boolean(
    searchQuery || selectedSpecialty !== 'All'
  );

  const totalRecords = hasActiveFilters
    ? filteredDoctors.length
    : (doctorPaginationMeta?.total || doctors.length);

  const totalPages = Math.max(
    1,
    hasActiveFilters
      ? Math.ceil(totalRecords / pageSize)
      : (doctorPaginationMeta?.totalPages || Math.ceil(totalRecords / pageSize))
  );

  // Automatically adjust current page if total pages decreases
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  // Paginated doctors
  const paginatedDoctors = filteredDoctors;

  // Handle doctor deactivation
  const handleConfirmDeactivation = async () => {
    if (!deactivateDoctorTarget || isDeactivating) return;
    setIsDeactivating(true);
    try {
      await deactivateDoctor(deactivateDoctorTarget.id || deactivateDoctorTarget.DoctorId);
      setDeactivateDoctorTarget(null);
    } catch {
      // Error notification handled by deactivateDoctor in HMSContext
    } finally {
      setIsDeactivating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900">Doctor & Medical Specialist Roster</h1>
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200">
              {doctorPaginationMeta?.total || doctors.length} Physicians · Lunar Hospitals
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Specialist assignments, council registrations (NMC/KMC), consultation fees (₹ INR), and roster management.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => fetchDoctors({ page: currentPage, pageSize })}
            disabled={loadingDoctors}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-white border border-teal-200 text-teal-700 hover:bg-teal-50 transition-colors shadow-2xs cursor-pointer disabled:opacity-50"
            title="Fetch real-time records from GET /api/v1/doctor-profiles"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingDoctors ? 'animate-spin' : ''}`} />
            <span>Refresh API</span>
          </button>

          <button
            onClick={() => {
              setDoctorToEdit(null);
              setIsDoctorModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Register New Doctor</span>
          </button>
        </div>
      </div>

      {/* Backend API Error Notice */}
      {doctorsError && (
        <div className="p-3.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-900 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>
              <strong>Live API Notice:</strong> {doctorsError.message || 'Unable to sync with doctor roster backend.'}{' '}
              <span className="font-mono text-[11px] bg-rose-100/80 px-1 py-0.5 rounded border border-rose-200">
                GET /api/v1/doctor-profiles
              </span>
            </span>
          </div>
          <button
            onClick={() => fetchDoctors({ page: currentPage, pageSize })}
            disabled={loadingDoctors}
            className="px-2.5 py-1 text-xs font-semibold text-rose-800 bg-rose-100 hover:bg-rose-200 rounded border border-rose-300 transition-colors cursor-pointer shrink-0"
          >
            Retry API
          </button>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="p-3.5 sm:p-4 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative w-full md:max-w-md min-w-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, doctor code, specialty, phone (+91)..."
              className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <select
              value={selectedSpecialty}
              onChange={(e) => setSelectedSpecialty(e.target.value)}
              className="w-full sm:w-auto flex-1 sm:flex-none px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 cursor-pointer"
            >
              {specialties.map((s) => (
                <option key={s} value={s}>
                  {s === 'All' ? 'All Specialities' : s}
                </option>
              ))}
            </select>

            <div className="flex items-center rounded-lg border border-slate-200 p-0.5 bg-slate-50">
              <button
                onClick={() => setViewMode('table')}
                className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer ${
                  viewMode === 'table' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Table
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer ${
                  viewMode === 'grid' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Cards
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content: Loading Skeleton, Empty State, or Grid/Table View */}
      {loadingDoctors && doctors.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-2xs">
          <RefreshCw className="w-8 h-8 text-teal-600 animate-spin mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-800">Connecting to Live Doctor Registry...</h3>
          <p className="text-xs text-slate-400 mt-1 font-mono">GET /api/v1/doctor-profiles</p>
        </div>
      ) : filteredDoctors.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-2xs">
          <AlertCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <h3 className="text-sm font-bold text-slate-800">
            {searchQuery || selectedSpecialty !== 'All'
              ? 'No matching doctor records found'
              : 'No registered doctors found in database'}
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            {searchQuery || selectedSpecialty !== 'All'
              ? 'Try adjusting your search criteria or clear the active filters.'
              : 'Use the "Register New Doctor" button to add doctor profiles.'}
          </p>
          {!searchQuery && selectedSpecialty === 'All' && (
            <div className="flex items-center justify-center gap-2 mt-4">
              <button
                onClick={fetchDoctors}
                disabled={loadingDoctors}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingDoctors ? 'animate-spin' : ''}`} />
                <span>Refresh API</span>
              </button>
              <button
                onClick={() => {
                  setDoctorToEdit(null);
                  setIsDoctorModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-teal-600 text-white hover:bg-teal-700 transition-colors shadow-xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Register First Doctor</span>
              </button>
            </div>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid / Cards View */
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {paginatedDoctors.map((doc) => (
              <div
                key={doc.id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-700 to-teal-500 flex items-center justify-center font-bold text-white text-xs shadow-xs">
                        Dr
                      </div>
                      <div>
                        <h3
                          onClick={() => setSelectedDoctorForDetail(doc)}
                          className="text-sm font-bold text-slate-900 hover:text-teal-700 cursor-pointer"
                        >
                          {doc.name}
                        </h3>
                        <div className="text-[11px] font-medium text-teal-800">{doc.specialty}</div>
                      </div>
                    </div>

                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200">
                      {doc.doctorCode}
                    </span>
                  </div>

                  {/* Doctor Code Badge & Gender */}
                  {doc.gender && (
                    <div className="flex items-center gap-1.5 mb-3">
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                        {doc.gender}
                      </span>
                    </div>
                  )}

                  {/* Credentials & Details */}
                  <div className="space-y-2 py-3 border-y border-slate-100 text-xs">
                    <div className="flex items-start gap-2">
                      <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[10px] text-slate-400 block">Qualification</span>
                        <span className="font-medium text-slate-800 leading-tight">{doc.qualification}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="text-slate-500">Experience:</span>
                      <span className="font-bold text-slate-800 font-mono">{doc.experience} Years</span>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">Consultation Fee:</span>
                      <span className="font-bold text-teal-800 font-mono text-sm">{formatINR(doc.consultationFee)}</span>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">OPD Cabin:</span>
                      <span className="font-medium text-slate-700">{doc.roomNumber}</span>
                    </div>
                  </div>

                  {/* Contact Info (Indian +91) */}
                  <div className="pt-3 space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span className="font-mono text-slate-800 text-[11px]">{doc.phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-slate-800 text-[11px] truncate">{doc.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-slate-600 text-[11px] font-mono">{doc.opdTimings}</span>
                    </div>
                  </div>
                </div>

                {/* Card Action Buttons (Standardized: Details, Edit, Deactivate) */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end gap-1.5">
                  <button
                    onClick={() => setSelectedDoctorForDetail(doc)}
                    className="flex-1 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors text-center cursor-pointer"
                  >
                    Details
                  </button>
                  <button
                    onClick={() => {
                      setDoctorToEdit(doc);
                      setIsDoctorModalOpen(true);
                    }}
                    className="inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => setDeactivateDoctorTarget(doc)}
                    className="inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors cursor-pointer"
                  >
                    <UserX className="w-3.5 h-3.5" />
                    <span>Deactivate</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination for Grid View */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
            <Pagination
              currentPage={currentPage}
              totalRecords={totalRecords}
              pageSize={pageSize}
              onPageChange={(newPage) => {
                setCurrentPage(newPage);
              }}
              onPageSizeChange={(newSize) => {
                setPageSize(newSize);
                setCurrentPage(1);
              }}
              recordLabel="doctors"
              className="border-t-0"
            />
          </div>
        </div>
      ) : (
        /* Table View */
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto min-w-0">
            <table className="w-full min-w-[850px] text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                  <th className="py-3 px-4 w-[110px]">Code</th>
                  <th className="py-3 px-4 min-w-[200px]">Doctor</th>
                  <th className="py-3 px-3 min-w-[150px]">Specialty</th>
                  <th className="py-3 px-3 min-w-[100px]">Experience</th>
                  <th className="py-3 px-4 min-w-[170px]">Phone & Email</th>
                  <th className="py-3 px-3 min-w-[130px]">Fee (₹) / Room</th>
                  <th className="py-3 px-4 text-right min-w-[210px]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {paginatedDoctors.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* Code Column */}
                    <td className="py-3.5 px-4">
                      <span className="font-mono text-[11px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200 whitespace-nowrap">
                        {doc.doctorCode}
                      </span>
                    </td>

                    {/* Doctor Column (shows Name, Gender, and Qualification) */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span
                          onClick={() => setSelectedDoctorForDetail(doc)}
                          className="font-bold text-slate-900 hover:text-teal-700 cursor-pointer"
                        >
                          {doc.name}
                        </span>
                        {doc.gender && (
                          <span className="text-[10px] font-semibold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                            {doc.gender}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] font-medium text-slate-500 mt-0.5 truncate max-w-[220px]" title={doc.qualification}>
                        {doc.qualification}
                      </div>
                    </td>

                    {/* Specialty Column */}
                    <td className="py-3.5 px-3">
                      <span className="text-slate-800 font-medium max-w-[160px] truncate block" title={doc.specialty}>
                        {doc.specialty}
                      </span>
                    </td>

                    {/* Experience Column */}
                    <td className="py-3.5 px-3">
                      <span className="font-mono font-bold text-slate-800">{doc.experience} yrs</span>
                    </td>

                    {/* Phone & Email Column */}
                    <td className="py-3.5 px-4">
                      <div className="font-mono text-[11px] text-slate-800">{doc.phone}</div>
                      <div className="text-[11px] text-slate-500 truncate max-w-[180px]">{doc.email}</div>
                    </td>

                    {/* Fee / Room Column */}
                    <td className="py-3.5 px-3">
                      <div className="font-mono font-bold text-teal-800">{formatINR(doc.consultationFee)}</div>
                      <div className="text-[10px] text-slate-500 truncate max-w-[140px]">{doc.roomNumber}</div>
                    </td>

                    {/* Actions Column (Standardized with Patient Management: Details, Edit, Deactivate) */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedDoctorForDetail(doc)}
                          className="px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                        >
                          Details
                        </button>
                        <button
                          onClick={() => {
                            setDoctorToEdit(doc);
                            setIsDoctorModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 rounded-md transition-colors cursor-pointer"
                        >
                          <Edit2 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => setDeactivateDoctorTarget(doc)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-md transition-colors cursor-pointer"
                        >
                          <UserX className="w-3 h-3" />
                          <span>Deactivate</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination for Table View */}
          <Pagination
            currentPage={currentPage}
            totalRecords={totalRecords}
            pageSize={pageSize}
            onPageChange={(newPage) => {
              setCurrentPage(newPage);
            }}
            onPageSizeChange={(newSize) => {
              setPageSize(newSize);
              setCurrentPage(1);
            }}
            recordLabel="doctors"
          />
        </div>
      )}

      {/* Doctor Deactivation Confirmation Popup */}
      {deactivateDoctorTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-4 sm:p-6 w-full max-w-md space-y-4 max-h-[calc(100dvh-2rem)] flex flex-col overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 shrink-0">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                <UserX className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-900">
                  Deactivate Doctor
                </h3>
                <p className="text-xs text-slate-500 truncate">
                  {deactivateDoctorTarget.name} · {deactivateDoctorTarget.specialty}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed overflow-y-auto flex-1 min-h-0">
              Are you sure you want to deactivate {deactivateDoctorTarget.name.startsWith('Dr.') ? deactivateDoctorTarget.name : `Dr. ${deactivateDoctorTarget.name}`}?
            </p>

            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200/80 text-[11px] text-amber-800 space-y-1">
              <p className="font-semibold flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>Roster & Access Update Notice</span>
              </p>
              <p className="text-slate-600 leading-normal">
                This will set the doctor's roster status to Inactive and suspend portal login access while preserving all clinical appointment history, patients, and credentials.
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 text-xs shrink-0">
              <button
                type="button"
                onClick={() => setDeactivateDoctorTarget(null)}
                disabled={isDeactivating}
                className="px-4 py-2 font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeactivation}
                disabled={isDeactivating}
                className="px-4 py-2 font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isDeactivating && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                <span>{isDeactivating ? 'Deactivating...' : 'Confirm Deactivation'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorManagementView;
