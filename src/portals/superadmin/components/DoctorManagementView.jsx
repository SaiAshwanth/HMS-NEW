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
  Calendar,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { useHMS, sortDoctorsLatestFirst } from '../context/HMSContext.jsx';
import { HOSPITAL_DEPARTMENTS } from '../data/mockData.js';
import { DoctorAvailabilityModal } from '../../../components/doctors/DoctorAvailabilityModal';
import { Pagination } from './Pagination.jsx';

export const DoctorManagementView = () => {
  const [availabilityDoctor, setAvailabilityDoctor] = useState(null);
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
    updateDoctor,
    formatINR
  } = useHMS();

  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [viewMode, setViewMode] = useState('table');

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
      const matchesStatus = selectedStatus === 'All' || doc.status === selectedStatus;

      return matchesSearch && matchesSpecialty && matchesStatus;
    });
  }, [doctors, searchQuery, selectedSpecialty, selectedStatus]);

  // Reset to page 1 whenever search query or filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedSpecialty, selectedStatus]);

  const hasActiveFilters = Boolean(
    searchQuery || selectedSpecialty !== 'All' || selectedStatus !== 'All'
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

  // Automatically adjust current page if total pages decreases (e.g. after deletion)
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  // Paginated doctors: server already provides sliced records for currentPage
  const paginatedDoctors = filteredDoctors;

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
            Specialist assignments, council registrations (NMC/KMC), consultation fees (₹ INR), and on-duty availability.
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
            onClick={() => setIsDoctorModalOpen(true)}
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

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full sm:w-auto flex-1 sm:flex-none px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 cursor-pointer"
            >
              <option value="All">All Duty Statuses</option>
              <option value="On Duty">On Duty</option>
              <option value="Available">Available</option>
              <option value="In Surgery">In Surgery</option>
              <option value="On Leave">On Leave</option>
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
            {searchQuery || selectedSpecialty !== 'All' || selectedStatus !== 'All'
              ? 'No matching doctor records found'
              : 'No registered doctors found in database'}
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            {searchQuery || selectedSpecialty !== 'All' || selectedStatus !== 'All'
              ? 'Try adjusting your search criteria or clear the active filters.'
              : 'Use the "Register New Doctor" button to add doctor profiles.'}
          </p>
          {!searchQuery && selectedSpecialty === 'All' && selectedStatus === 'All' && (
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
                onClick={() => setIsDoctorModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-teal-600 text-white hover:bg-teal-700 transition-colors shadow-xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Register First Doctor</span>
              </button>
            </div>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {paginatedDoctors.map((doc) => (
            <div
              key={doc.id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between"
            >
              <div>
                {/* Header */}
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

                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      doc.status === 'On Duty'
                        ? 'bg-emerald-100 text-emerald-800'
                        : doc.status === 'In Surgery'
                        ? 'bg-purple-100 text-purple-800'
                        : doc.status === 'Available'
                        ? 'bg-sky-100 text-sky-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {doc.status}
                  </span>
                </div>

                {/* Doctor Code Badge & Gender */}
                <div className="flex items-center gap-1.5 mb-3">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200">
                    {doc.doctorCode}
                  </span>
                  {doc.gender && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                      {doc.gender}
                    </span>
                  )}
                </div>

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

              {/* Action Buttons */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-1.5">
                <button
                  onClick={() => setSelectedDoctorForDetail(doc)}
                  className="flex-1 py-1.5 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors text-center cursor-pointer"
                >
                  View Details
                </button>
                <button
                  onClick={() => setAvailabilityDoctor(doc)}
                  className="px-2.5 py-1.5 text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                  title="Manage Availability Schedule (API)"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Slots</span>
                </button>
                <button
                  onClick={() => {
                    const nextStatus =
                      doc.status === 'On Duty' ? 'Available' : doc.status === 'Available' ? 'In Surgery' : 'On Duty';
                    updateDoctor(doc.id, { status: nextStatus });
                  }}
                  className="px-2 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                >
                  {doc.status === 'On Duty' ? 'Available' : 'On Duty'}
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
            <table className="w-full min-w-[800px] text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Doctor</th>
                  <th className="py-3 px-3">Specialty</th>
                  <th className="py-3 px-3">Experience</th>
                  <th className="py-3 px-4">Phone & Email</th>
                  <th className="py-3 px-3">Fee (₹) / Room</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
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
                      <div className="text-[11px] font-medium text-slate-500 mt-0.5 truncate max-w-[200px]" title={doc.qualification}>
                        {doc.qualification}
                      </div>
                    </td>

                    {/* Specialty Column */}
                    <td className="py-3.5 px-3">
                      <span className="text-slate-800 font-medium max-w-[150px] truncate block" title={doc.specialty}>
                        {doc.specialty}
                      </span>
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="font-mono font-bold text-slate-800">{doc.experience} yrs</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-mono text-[11px] text-slate-800">{doc.phone}</div>
                      <div className="text-[11px] text-slate-500 truncate max-w-[160px]">{doc.email}</div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="font-mono font-bold text-teal-800">{formatINR(doc.consultationFee)}</div>
                      <div className="text-[10px] text-slate-500 truncate max-w-[120px]">{doc.roomNumber}</div>
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full inline-block ${
                          doc.status === 'On Duty'
                            ? 'bg-emerald-100 text-emerald-800'
                            : doc.status === 'In Surgery'
                            ? 'bg-purple-100 text-purple-800'
                            : doc.status === 'Available'
                            ? 'bg-sky-100 text-sky-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {doc.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setAvailabilityDoctor(doc)}
                          className="px-2.5 py-1 text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-md transition-colors cursor-pointer"
                          title="View & Edit Live Availability Schedule"
                        >
                          Availability
                        </button>
                        <button
                          onClick={() => setSelectedDoctorForDetail(doc)}
                          className="px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                        >
                          Details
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

      {/* Doctor Availability Schedule Modal */}
      <DoctorAvailabilityModal
        isOpen={Boolean(availabilityDoctor)}
        onClose={() => setAvailabilityDoctor(null)}
        doctor={availabilityDoctor}
      />
    </div>
  );
};

export default DoctorManagementView;
