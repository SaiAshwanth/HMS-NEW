import React, { useState, useEffect } from 'react';
import {
  Stethoscope,
  Search,
  Filter,
  RefreshCw,
  LayoutGrid,
  List,
  Eye,
  Calendar,
  Clock,
  Award,
  DollarSign,
  AlertCircle,
  Building,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { Pagination } from '../../superadmin/components/Pagination.jsx';
import { DoctorAvailabilityModal } from '../../../components/doctors/DoctorAvailabilityModal';

export const AdminDoctorsView = () => {
  const [availabilityDoctor, setAvailabilityDoctor] = useState(null);
  const {
    doctors,
    loadingDoctors,
    doctorsError,
    doctorsStatus,
    fetchDoctors,
    setSelectedDoctor,
    formatINR,
    searchQuery,
    setSearchQuery,
  } = useAdmin();

  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [viewMode, setViewMode] = useState('grid');

  // Pagination state (10 records per page by default)
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const specialties = [
    'All',
    ...new Set(
      doctors
        .map((d) => d.Specialization || d.specialization || d.specialty || d.Specialty)
        .filter(Boolean)
    ),
  ];

  const filteredDoctors = doctors.filter((doc) => {
    const q = searchQuery.toLowerCase().trim();
    const docName = (
      doc.DoctorName ||
      doc.doctorName ||
      doc.name ||
      (doc.FirstName ? `${doc.FirstName} ${doc.LastName || ''}`.trim() : '')
    ).toLowerCase();
    const specialty = (
      doc.Specialization ||
      doc.specialization ||
      doc.specialty ||
      doc.Specialty ||
      ''
    ).toLowerCase();
    const days = (doc.WorkingDays || doc.workingDays || doc.availableDays || '').toString().toLowerCase();
    const id = String(doc.DoctorId || doc.doctorId || doc.id || doc.Id || '').toLowerCase();

    const matchesSearch =
      !q || docName.includes(q) || specialty.includes(q) || days.includes(q) || id.includes(q);

    const docSpecialty = doc.Specialization || doc.specialization || doc.specialty || doc.Specialty || '';
    const matchesSpecialty = selectedSpecialty === 'All' || docSpecialty === selectedSpecialty;

    return matchesSearch && matchesSpecialty;
  });

  // Pagination: reset to page 1 when filters change, clamp when the list shrinks
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedSpecialty]);

  const totalPages = Math.max(1, Math.ceil(filteredDoctors.length / pageSize));
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [totalPages, currentPage]);

  const pageStart = (currentPage - 1) * pageSize;
  const paginatedDoctors = filteredDoctors.slice(pageStart, pageStart + pageSize);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900">Medical Specialists & Physicians</h1>
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200">
              {doctors.length} Doctors · GET /admin-profile/doctors
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Attending clinical faculty, consultation tariffs (₹ INR), OPD shift schedules, and specializations.
          </p>
        </div>

        <button
          onClick={fetchDoctors}
          disabled={loadingDoctors}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-teal-700 bg-white border border-teal-300 hover:bg-teal-50 rounded-lg transition-colors shadow-2xs self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loadingDoctors ? 'animate-spin' : ''}`} />
          <span>Refresh API</span>
        </button>
      </div>

      {/* Filter and Search Controls */}
      <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by doctor name, specialization, or working days..."
              className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {/* Specialization Filter */}
            <select
              value={selectedSpecialty}
              onChange={(e) => setSelectedSpecialty(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
            >
              {specialties.map((s) => (
                <option key={s} value={s}>
                  {s === 'All' ? 'All Specializations' : s}
                </option>
              ))}
            </select>

            {/* View Toggle */}
            <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50 p-0.5 ml-auto md:ml-0">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded ${
                  viewMode === 'grid' ? 'bg-white shadow-2xs text-teal-700' : 'text-slate-400 hover:text-slate-700'
                }`}
                title="Grid View"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded ${
                  viewMode === 'table' ? 'bg-white shadow-2xs text-teal-700' : 'text-slate-400 hover:text-slate-700'
                }`}
                title="Table View"
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Render */}
      {loadingDoctors ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-2xs">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-3 border-teal-600 border-t-transparent mb-3"></div>
          <h3 className="text-sm font-bold text-slate-800">Fetching Doctor Roster...</h3>
          <p className="text-xs text-slate-500 mt-1">Connecting to GET /admin-profile/doctors</p>
        </div>
      ) : doctorsError ? (
        <div className="bg-white rounded-xl border border-rose-200 p-8 text-center shadow-2xs">
          <AlertCircle className="w-8 h-8 mx-auto text-rose-500 mb-2" />
          <h3 className="text-sm font-bold text-slate-900">Failed to Load Doctor Roster</h3>
          <p className="text-xs text-rose-600 mt-1 max-w-md mx-auto">{doctorsError}</p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <button
              onClick={fetchDoctors}
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold rounded-lg transition-colors"
            >
              Retry API Request
            </button>
          </div>
        </div>
      ) : filteredDoctors.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-2xs">
          <Stethoscope className="w-8 h-8 mx-auto text-slate-300 mb-2" />
          <h3 className="text-sm font-bold text-slate-800">No Doctors Found</h3>
          <p className="text-xs text-slate-500 mt-1">
            {searchQuery
              ? `No doctors match "${searchQuery}". Try a different search term.`
              : 'There are currently no doctors on the roster.'}
          </p>
          {searchQuery && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedSpecialty('All');
              }}
              className="mt-3 text-xs font-semibold text-teal-700 hover:text-teal-900"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid Card View */
        <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginatedDoctors.map((doc, i) => {
            const idx = pageStart + i;
            const docName =
              doc.DoctorName ||
              doc.doctorName ||
              doc.name ||
              (doc.FirstName ? `${doc.FirstName} ${doc.LastName || ''}`.trim() : null) ||
              `Doctor #${doc.DoctorId || doc.doctorId || doc.id || idx + 1}`;
            const specialty =
              doc.Specialization || doc.specialization || doc.specialty || doc.Specialty || 'Not specified';
            const fee = doc.Fee ?? doc.fee ?? doc.consultationFee ?? 0;
            const exp =
              doc.ExperienceYears ??
              doc.experienceYears ??
              doc.yearsOfExperience ??
              doc.experience ??
              0;
            const hasDoctorId = Boolean(doc.DoctorId || doc.doctorId);
            const activeDoctorId = doc.DoctorId || doc.doctorId;
            const activeUserId = doc.userId || doc.UserId;

            return (
              <div
                key={activeDoctorId || doc.id || idx}
                onClick={() => setSelectedDoctor(doc)}
                className={`bg-white rounded-xl border p-4 shadow-2xs hover:shadow-xs transition-all cursor-pointer flex flex-col justify-between ${
                  hasDoctorId ? 'border-slate-200 hover:border-teal-300' : 'border-amber-200 bg-amber-50/10'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 border ${
                        hasDoctorId ? 'bg-teal-50 text-teal-800 border-teal-200' : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}>
                        Dr
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-slate-900 truncate">{docName}</h4>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          {hasDoctorId ? (
                            <span className="text-[11px] font-mono font-bold text-emerald-800">
                              Doc #{activeDoctorId}
                            </span>
                          ) : (
                            <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-1 py-0.2 rounded border border-amber-200">
                              No Profile
                            </span>
                          )}
                          {activeUserId && (
                            <span className="text-[10px] font-mono text-slate-400">
                              (User #{activeUserId})
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200 shrink-0">
                      {formatINR(fee)}
                    </span>
                  </div>

                  <div className="mt-3 inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-700">
                    {specialty}
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-600 mt-3 pt-3 border-t border-slate-100">
                    <div className="flex items-center gap-2">
                      <Award className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="text-[11px]">{exp} Years Clinical Experience</span>
                    </div>
                    {doc.WorkingDays && (
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="text-[11px] font-medium">{doc.WorkingDays}</span>
                      </div>
                    )}
                    {doc.ShiftTiming && (
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="text-[11px] font-mono">{doc.ShiftTiming}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setAvailabilityDoctor(doc);
                    }}
                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-teal-700 hover:text-teal-900 bg-teal-50 hover:bg-teal-100 rounded-md border border-teal-200 transition-colors cursor-pointer"
                    title="Manage Availability Schedule (API)"
                  >
                    <Calendar className="w-3 h-3 text-teal-600" />
                    <span>Availability</span>
                  </button>
                  <span className="font-semibold text-teal-700 hover:text-teal-900 flex items-center gap-1">
                    Profile Details →
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Pagination for Grid View */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <Pagination
            currentPage={currentPage}
            totalRecords={filteredDoctors.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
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
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                  <th className="py-3 px-4">Doctor ID</th>
                  <th className="py-3 px-4">Physician Name</th>
                  <th className="py-3 px-3">Specialization</th>
                  <th className="py-3 px-3">Experience</th>
                  <th className="py-3 px-3">Duty Schedule</th>
                  <th className="py-3 px-3">Consultation Tariff</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {paginatedDoctors.map((doc, i) => {
                  const idx = pageStart + i;
                  const docName =
                    doc.DoctorName ||
                    doc.doctorName ||
                    doc.name ||
                    (doc.FirstName ? `${doc.FirstName} ${doc.LastName || ''}`.trim() : null) ||
                    `Doctor #${doc.DoctorId || doc.doctorId || doc.id || idx + 1}`;
                  const specialty =
                    doc.Specialization || doc.specialization || doc.specialty || doc.Specialty || 'Not specified';
                  const fee = doc.Fee ?? doc.fee ?? doc.consultationFee ?? 0;
                  const exp =
                    doc.ExperienceYears ??
                    doc.experienceYears ??
                    doc.yearsOfExperience ??
                    doc.experience ??
                    0;
                  const hasDoctorId = Boolean(doc.DoctorId || doc.doctorId);
                  const activeDoctorId = doc.DoctorId || doc.doctorId;
                  const activeUserId = doc.userId || doc.UserId;

                  return (
                    <tr
                      key={activeDoctorId || doc.id || idx}
                      onClick={() => setSelectedDoctor(doc)}
                      className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                    >
                      <td className="py-3.5 px-4 font-mono font-semibold text-slate-800">
                        {hasDoctorId ? (
                          <div className="space-y-0.5">
                            <span className="font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 inline-block text-[11px]">
                              Doc #{activeDoctorId}
                            </span>
                            {activeUserId && (
                              <div className="text-[10px] text-slate-400">
                                User #{activeUserId}
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="space-y-0.5">
                            <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 inline-block">
                              No Profile
                            </span>
                            {activeUserId && (
                              <div className="text-[10px] text-slate-400">
                                User #{activeUserId}
                              </div>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{docName}</div>
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium text-[11px]">
                          {specialty}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-slate-700">
                        {exp} years
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="font-medium text-slate-800">{doc.WorkingDays || 'Full Week'}</div>
                        <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                          {doc.ShiftTiming || 'Not specified'}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 font-mono font-bold text-teal-800">
                        {formatINR(fee)}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setAvailabilityDoctor(doc);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-teal-700 hover:text-teal-900 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-md transition-colors cursor-pointer"
                            title="Manage Availability Schedule"
                          >
                            <Calendar className="w-3 h-3 text-teal-600" />
                            <span>Availability</span>
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedDoctor(doc);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                          >
                            <Eye className="w-3 h-3" />
                            <span>View</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination for Table View */}
          <Pagination
            currentPage={currentPage}
            totalRecords={filteredDoctors.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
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

export default AdminDoctorsView;
