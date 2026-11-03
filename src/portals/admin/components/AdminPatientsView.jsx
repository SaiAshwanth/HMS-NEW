import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Filter,
  Phone,
  Mail,
  MapPin,
  Calendar,
  AlertCircle,
  RefreshCw,
  LayoutGrid,
  List,
  Eye,
  Shield,
  UserCheck,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { Pagination } from '../../superadmin/components/Pagination.jsx';

export const AdminPatientsView = () => {
  const {
    patients,
    loadingPatients,
    patientsError,
    patientsStatus,
    fetchPatients,
    setSelectedPatient,
    searchQuery,
    setSearchQuery,
  } = useAdmin();

  const [selectedBloodGroup, setSelectedBloodGroup] = useState('All');
  const [selectedGender, setSelectedGender] = useState('All');
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'grid'

  // Pagination state (10 records per page by default)
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const bloodGroups = ['All', 'O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];
  const genders = ['All', 'Female', 'Male'];

  const filteredPatients = patients.filter((p) => {
    const q = searchQuery.toLowerCase().trim();
    const fullName = `${p.FirstName || ''} ${p.LastName || ''} ${p.name || ''}`.toLowerCase();
    const username = (p.Username || '').toLowerCase();
    const phone = (p.Phone || '').toLowerCase();
    const email = (p.Email || '').toLowerCase();
    const id = String(p.PatientId || p.UserId || p.id || '').toLowerCase();
    const address = (p.Address || '').toLowerCase();

    const matchesSearch =
      !q ||
      fullName.includes(q) ||
      username.includes(q) ||
      phone.includes(q) ||
      email.includes(q) ||
      id.includes(q) ||
      address.includes(q);

    const matchesBlood =
      selectedBloodGroup === 'All' || p.BloodGroup === selectedBloodGroup;
    const matchesGender =
      selectedGender === 'All' ||
      (p.Gender && p.Gender.toLowerCase() === selectedGender.toLowerCase());

    return matchesSearch && matchesBlood && matchesGender;
  });

  // Pagination: reset to page 1 when filters change, clamp when the list shrinks
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedBloodGroup, selectedGender]);

  const totalPages = Math.max(1, Math.ceil(filteredPatients.length / pageSize));
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [totalPages, currentPage]);

  const pageStart = (currentPage - 1) * pageSize;
  const paginatedPatients = filteredPatients.slice(pageStart, pageStart + pageSize);

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900">Patient Directory & Records</h1>
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200">
              {patients.length} Live Records · GET /admin-profile/patients
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Synchronized patient records with clinical demographics, contact details, and electronic files.
          </p>
        </div>

        <button
          onClick={fetchPatients}
          disabled={loadingPatients}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-teal-700 bg-white border border-teal-300 hover:bg-teal-50 rounded-lg transition-colors shadow-2xs self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loadingPatients ? 'animate-spin' : ''}`} />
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
              placeholder="Search by name, @username, phone, email, ID or address..."
              className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {/* Blood group filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-slate-500 font-medium hidden sm:inline">Blood:</span>
              <select
                value={selectedBloodGroup}
                onChange={(e) => setSelectedBloodGroup(e.target.value)}
                className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
              >
                {bloodGroups.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg === 'All' ? 'All Blood Groups' : bg}
                  </option>
                ))}
              </select>
            </div>

            {/* Gender filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-slate-500 font-medium hidden sm:inline">Gender:</span>
              <select
                value={selectedGender}
                onChange={(e) => setSelectedGender(e.target.value)}
                className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
              >
                {genders.map((g) => (
                  <option key={g} value={g}>
                    {g === 'All' ? 'All Genders' : g}
                  </option>
                ))}
              </select>
            </div>

            {/* View toggle */}
            <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50 p-0.5 ml-auto md:ml-0">
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded ${
                  viewMode === 'table' ? 'bg-white shadow-2xs text-teal-700' : 'text-slate-400 hover:text-slate-700'
                }`}
                title="Table View"
              >
                <List className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded ${
                  viewMode === 'grid' ? 'bg-white shadow-2xs text-teal-700' : 'text-slate-400 hover:text-slate-700'
                }`}
                title="Grid View"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content State Rendering */}
      {loadingPatients ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-2xs">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-3 border-teal-600 border-t-transparent mb-3"></div>
          <h3 className="text-sm font-bold text-slate-800">Fetching Patient Database...</h3>
          <p className="text-xs text-slate-500 mt-1">Connecting to GET /admin-profile/patients</p>
        </div>
      ) : patientsError ? (
        <div className="bg-white rounded-xl border border-rose-200 p-8 text-center shadow-2xs">
          <AlertCircle className="w-8 h-8 mx-auto text-rose-500 mb-2" />
          <h3 className="text-sm font-bold text-slate-900">Failed to Load Patients</h3>
          <p className="text-xs text-rose-600 mt-1 max-w-md mx-auto">{patientsError}</p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <button
              onClick={fetchPatients}
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold rounded-lg transition-colors"
            >
              Retry API Request
            </button>
          </div>
        </div>
      ) : filteredPatients.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-2xs">
          <Users className="w-8 h-8 mx-auto text-slate-300 mb-2" />
          <h3 className="text-sm font-bold text-slate-800">No Patient Records Found</h3>
          <p className="text-xs text-slate-500 mt-1">
            {searchQuery
              ? `No patients match "${searchQuery}". Try adjusting your filters.`
              : 'There are currently no patients registered in the database.'}
          </p>
          {searchQuery && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedBloodGroup('All');
                setSelectedGender('All');
              }}
              className="mt-3 text-xs font-semibold text-teal-700 hover:text-teal-900"
            >
              Clear all filters
            </button>
          )}
        </div>
      ) : viewMode === 'table' ? (
        /* Table View */
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                  <th className="py-3 px-4">Patient ID / User</th>
                  <th className="py-3 px-4">Full Name</th>
                  <th className="py-3 px-3">Contact</th>
                  <th className="py-3 px-3">Demographics</th>
                  <th className="py-3 px-3">Blood Group</th>
                  <th className="py-3 px-4">Residential Address</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {paginatedPatients.map((p, i) => {
                  const idx = pageStart + i;
                  const fullName =
                    p.FirstName || p.LastName
                      ? `${p.FirstName || ''} ${p.LastName || ''}`.trim()
                      : p.name || 'Unnamed Patient';
                  const patientId = p.PatientId || p.UserId || `PAT-${idx + 1}`;

                  return (
                    <tr
                      key={p.PatientId || p.UserId || idx}
                      onClick={() => setSelectedPatient(p)}
                      className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                    >
                      <td className="py-3.5 px-4 font-mono">
                        <div className="font-semibold text-slate-900">ID #{patientId}</div>
                        {p.Username && (
                          <div className="text-[11px] text-teal-700 font-sans mt-0.5">
                            @{p.Username}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-900">
                        {fullName}
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="text-slate-800 font-mono text-[11px] flex items-center gap-1.5">
                          <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{p.Phone || 'N/A'}</span>
                        </div>
                        {p.Email && (
                          <div className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5 truncate max-w-[180px]">
                            <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">{p.Email}</span>
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="text-slate-800 font-medium">{p.Gender || 'Unspecified'}</div>
                        <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                          {p.DateOfBirth || 'DOB Not Set'}
                        </div>
                      </td>
                      <td className="py-3.5 px-3">
                        {p.BloodGroup ? (
                          <span className="font-mono font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200 text-xs">
                            {p.BloodGroup}
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">Not set</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 text-[11px] max-w-[200px] truncate">
                        {p.Address || 'No address provided'}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPatient(p);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-teal-700 hover:text-teal-900 bg-teal-50 hover:bg-teal-100 rounded-md transition-colors cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Dossier</span>
                        </button>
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
            totalRecords={filteredPatients.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={(newSize) => {
              setPageSize(newSize);
              setCurrentPage(1);
            }}
            recordLabel="patients"
          />
        </div>
      ) : (
        /* Grid Card View */
        <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginatedPatients.map((p, i) => {
            const idx = pageStart + i;
            const fullName =
              p.FirstName || p.LastName
                ? `${p.FirstName || ''} ${p.LastName || ''}`.trim()
                : p.name || 'Unnamed Patient';
            const patientId = p.PatientId || p.UserId || `PAT-${idx + 1}`;

            return (
              <div
                key={p.PatientId || p.UserId || idx}
                onClick={() => setSelectedPatient(p)}
                className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs hover:border-teal-300 hover:shadow-xs transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">{fullName}</h4>
                      <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                        ID: {patientId} {p.Username && `· @${p.Username}`}
                      </div>
                    </div>
                    {p.BloodGroup && (
                      <span className="font-mono font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200 text-xs shrink-0">
                        {p.BloodGroup}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-600 mt-3 pt-3 border-t border-slate-100">
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="font-mono text-[11px]">{p.Phone || 'No phone'}</span>
                    </div>
                    {p.Email && (
                      <div className="flex items-center gap-2 truncate">
                        <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="text-[11px] truncate">{p.Email}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-[11px]">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{p.Gender || 'Unspecified'} · DOB: {p.DateOfBirth || 'N/A'}</span>
                    </div>
                    {p.Address && (
                      <div className="flex items-start gap-2 text-[11px] text-slate-500 line-clamp-2">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                        <span>{p.Address}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-2.5 border-t border-slate-100 flex justify-end">
                  <span className="text-xs font-semibold text-teal-700 hover:text-teal-900 flex items-center gap-1">
                    View Complete Record →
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
            totalRecords={filteredPatients.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={(newSize) => {
              setPageSize(newSize);
              setCurrentPage(1);
            }}
            recordLabel="patients"
            className="border-t-0"
          />
        </div>
        </div>
      )}
    </div>
  );
};

export default AdminPatientsView;
