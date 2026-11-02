import React, { useState, useEffect, useMemo } from 'react';
import { UserPlus, Search, Users2, BedDouble, Download, AlertCircle, RefreshCw, Pencil, X } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import adminService from '../services/adminService';
import { extractApiError } from '../../superadmin/context/HMSContext.jsx';
import { HOSPITAL_DEPARTMENTS } from '../../superadmin/data/mockData.js';
import { Pagination } from '../../superadmin/components/Pagination.jsx';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const selectCls =
  'px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600';
const inputCls =
  'w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600';

const EDIT_FIELDS = [
  ['fullName', 'Full Name', 'text', true],
  ['dateOfBirth', 'Date of Birth', 'date', true],
  ['phone', 'Phone (+91)', 'tel', true],
  ['email', 'Email', 'email', false],
  ['address', 'Address', 'text', true],
  ['relativeName', 'Relative Name', 'text', false],
  ['relativeRelationship', 'Relationship', 'text', false],
  ['relativePhone', 'Relative Phone', 'tel', false],
];

// Sends the full profile on save, since the backend clears fields left out of a PUT.
const EditPatientModal = ({ patient, onClose }) => {
  const { fetchPatients, showToast, logAudit } = useAdmin();
  const [form, setForm] = useState(() => ({
    fullName: patient.name || '',
    gender: patient.gender === 'Unspecified' ? '' : patient.gender,
    dateOfBirth: (patient.DateOfBirth || '').slice(0, 10),
    phone: patient.phone || '',
    email: patient.email || '',
    address: patient.address || '',
    bloodGroup: patient.bloodGroup || '',
    relativeName: patient.relative?.name || '',
    relativeRelationship: patient.relative?.relationship || '',
    relativePhone: patient.relative?.phone || '',
  }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const fieldError = (key) => fieldErrors[key] && <p className="text-[11px] font-normal text-rose-600 mt-1">{fieldErrors[key]}</p>;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setFieldErrors({});
    const payload = Object.fromEntries(
      Object.entries(form).map(([k, v]) => [k, v.trim() || (k === 'email' ? '' : null)])
    );
    try {
      await adminService.updatePatient(patient.PatientId, payload);
    } catch (err) {
      const parsed = extractApiError(err, 'Could not update patient.');
      setError(parsed.message);
      setFieldErrors(parsed.fieldErrors);
      setSaving(false);
      return;
    }
    logAudit('Patient', 'Patient Updated', `Updated record of ${payload.fullName} (${patient.mrn}).`);
    showToast('Patient Updated', `${payload.fullName}'s record was saved.`);
    fetchPatients();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" onClick={onClose}>
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-xl shadow-xl border border-slate-200"
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Edit Patient</h2>
            <p className="text-[11px] font-mono text-teal-700">{patient.mrn}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="p-1 rounded hover:bg-slate-100 cursor-pointer">
            <X className="w-4 h-4 text-slate-500" />
          </button>
        </div>

        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {EDIT_FIELDS.map(([key, label, type, required]) => (
            <label key={key} className={`text-[11px] font-semibold text-slate-600 ${key === 'address' ? 'sm:col-span-2' : ''}`}>
              {label}{required && ' *'}
              <input type={type} value={form[key]} onChange={set(key)} required={required} className={`${inputCls} mt-1`} />
              {fieldError(key)}
            </label>
          ))}
          <label className="text-[11px] font-semibold text-slate-600">
            Gender *
            <select value={form.gender} onChange={set('gender')} required className={`${inputCls} mt-1`}>
              <option value="">Select</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
            {fieldError('gender')}
          </label>
          <label className="text-[11px] font-semibold text-slate-600">
            Blood Group
            <select value={form.bloodGroup} onChange={set('bloodGroup')} className={`${inputCls} mt-1`}>
              <option value="">Optional / Unspecified</option>
              {BLOOD_GROUPS.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
            {fieldError('bloodGroup')}
          </label>
        </div>

        {error && (
          <div className="mx-5 mb-3 p-2.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex justify-end gap-2 px-5 py-3.5 border-t border-slate-200 bg-slate-50">
          <button type="button" onClick={onClose} className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 cursor-pointer">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="px-4 py-1.5 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-lg cursor-pointer disabled:opacity-50">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

// Same table as the Super Admin Patient Management view, plus registration and editing.
export const AdminPatientsView = () => {
  const {
    patients,
    loadingPatients,
    patientsError,
    fetchPatients,
    setSelectedPatient,
    setIsPatientModalOpen,
    searchQuery,
    setSearchQuery,
  } = useAdmin();

  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedBloodGroup, setSelectedBloodGroup] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [editingPatient, setEditingPatient] = useState(null);

  // Pagination state (10 records per page by default)
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredPatients = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return patients.filter((p) => {
      const matchesSearch =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.mrn?.toLowerCase().includes(q) ||
        p.phone?.toLowerCase().includes(q) ||
        p.relative?.name?.toLowerCase().includes(q) ||
        p.department?.toLowerCase().includes(q);
      const matchesDept = selectedDept === 'All' || p.department === selectedDept;
      const matchesBloodGroup =
        selectedBloodGroup === 'All' ||
        (selectedBloodGroup === 'None' ? !p.bloodGroup : p.bloodGroup === selectedBloodGroup);
      const matchesStatus = selectedStatus === 'All' || p.status === selectedStatus;
      return matchesSearch && matchesDept && matchesBloodGroup && matchesStatus;
    });
  }, [patients, searchQuery, selectedDept, selectedBloodGroup, selectedStatus]);

  // Pagination: reset to page 1 when filters change, clamp when the list shrinks
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedDept, selectedBloodGroup, selectedStatus]);

  const totalPages = Math.max(1, Math.ceil(filteredPatients.length / pageSize));
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [totalPages, currentPage]);

  const pageStart = (currentPage - 1) * pageSize;
  const paginatedPatients = filteredPatients.slice(pageStart, pageStart + pageSize);

  const exportCSV = () => {
    const headers = 'MRN,Name,Gender,Age,Phone (+91),Relative Name,Relationship,Relative Phone,Blood Group,Department,Status\n';
    const rows = filteredPatients.map((p) =>
      `"${p.mrn}","${p.name}","${p.gender}",${p.age},"${p.phone}","${p.relative?.name}","${p.relative?.relationship}","${p.relative?.phone}","${p.bloodGroup || 'Unspecified'}","${p.department}","${p.status}"`
    ).join('\n');
    const url = URL.createObjectURL(new Blob([headers + rows], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `lunar-hospitals-patients-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900">Patient Management & Electronic Records</h1>
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200">
              {patients.length} Total Patients · Lunar Hospitals
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Admin intake console: Attendant verification, optional blood group registries, and bed allocations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={fetchPatients}
            disabled={loadingPatients}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-teal-700 bg-white border border-teal-300 hover:bg-teal-50 rounded-lg transition-colors shadow-2xs cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingPatients ? 'animate-spin' : ''}`} />
            <span>Refresh API</span>
          </button>
          <button
            onClick={exportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => setIsPatientModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors shadow-sm cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Register New Patient</span>
          </button>
        </div>
      </div>

      {/* Live API Notice */}
      {patientsError && (
        <div className="p-3.5 rounded-xl border border-amber-200 bg-amber-50 text-amber-900 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <span className="font-bold">Live API Notice:</span> {patientsError}{' '}
              <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-amber-100 border border-amber-200">
                GET /api/v1/admin-profile/patients
              </span>
            </span>
          </div>
          <button
            onClick={fetchPatients}
            className="px-2.5 py-1 text-xs font-semibold text-amber-800 bg-amber-100 hover:bg-amber-200 rounded border border-amber-300 transition-colors cursor-pointer shrink-0"
          >
            Retry API
          </button>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs">
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, MRN, phone (+91), or attendant..."
              className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <select value={selectedDept} onChange={(e) => setSelectedDept(e.target.value)} className={selectCls}>
              <option value="All">All Specialities</option>
              {HOSPITAL_DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <select value={selectedBloodGroup} onChange={(e) => setSelectedBloodGroup(e.target.value)} className={selectCls}>
              <option value="All">All Blood Groups</option>
              <option value="None">Optional / Unspecified</option>
              {BLOOD_GROUPS.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
            <select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)} className={selectCls}>
              <option value="All">All Statuses</option>
              <option value="Active OPD">Active OPD</option>
              <option value="Admitted">Admitted (IPD)</option>
              <option value="Critical">Critical (ICU/ER)</option>
              <option value="Discharged">Discharged</option>
            </select>
          </div>
        </div>
      </div>

      {/* Patients Data Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4">MRN</th>
                <th className="py-3 px-4">Patient</th>
                <th className="py-3 px-4">Attendant / Relative</th>
                <th className="py-3 px-3">Blood Group</th>
                <th className="py-3 px-4">Department & Doctor</th>
                <th className="py-3 px-3">Admission & Bed</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loadingPatients && patients.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    <RefreshCw className="w-6 h-6 text-teal-600 animate-spin mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-700">Fetching Patient Records...</p>
                  </td>
                </tr>
              ) : filteredPatients.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    <AlertCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-700">No matching patient records found</p>
                    <p className="text-xs text-slate-400 mt-0.5">Try searching with a different name or phone number.</p>
                  </td>
                </tr>
              ) : (
                paginatedPatients.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <span className="font-mono text-[11px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200 whitespace-nowrap">
                        {p.mrn}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{p.name}</div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                        <span>{p.gender}</span>
                        <span>·</span>
                        <span className="whitespace-nowrap">{p.age} yrs</span>
                        <span>·</span>
                        <span className="font-mono">{p.phone}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5 font-medium text-slate-800">
                        <Users2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                        <span>{p.relative?.name || '—'}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        <span className="font-semibold text-slate-600">{p.relative?.relationship}</span>
                        {p.relative?.phone && <span> · <span className="font-mono text-slate-600">{p.relative.phone}</span></span>}
                      </div>
                    </td>

                    <td className="py-3.5 px-3">
                      {p.bloodGroup ? (
                        <span className="font-mono font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200 text-xs">
                          {p.bloodGroup}
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">Optional / Not Given</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-800 truncate max-w-[180px]">
                        {p.assignedDoctorName || 'Duty Resident Assigned'}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate max-w-[180px]">{p.department}</div>
                    </td>

                    <td className="py-3.5 px-3">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full inline-block ${
                          p.status === 'Critical'
                            ? 'bg-rose-100 text-rose-800'
                            : p.status === 'Admitted'
                            ? 'bg-amber-100 text-amber-800'
                            : p.status === 'Discharged'
                            ? 'bg-slate-100 text-slate-600'
                            : 'bg-teal-100 text-teal-800'
                        }`}
                      >
                        {p.status}
                      </span>
                      {p.wardBed && (
                        <div className="text-[10px] text-slate-600 font-mono mt-0.5 flex items-center gap-1">
                          <BedDouble className="w-3 h-3 text-teal-600" />
                          <span>{p.wardBed}</span>
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        onClick={() => setSelectedPatient(p)}
                        className="px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                      >
                        View
                      </button>
                      <button
                        onClick={() => setEditingPatient(p)}
                        disabled={!p.UserId}
                        title={p.UserId ? undefined : 'Guest patient (no login): cannot be edited'}
                        className="ml-1.5 inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-md transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-teal-50"
                      >
                        <Pencil className="w-3 h-3" />
                        Edit
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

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

      {editingPatient && <EditPatientModal patient={editingPatient} onClose={() => setEditingPatient(null)} />}
    </div>
  );
};

export default AdminPatientsView;
