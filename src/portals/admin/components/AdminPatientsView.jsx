import React, { useState, useEffect } from 'react';
import { UserPlus, Search, Users2, BedDouble, Download, AlertCircle, RefreshCw, Pencil, X, HeartPulse, CheckCircle2 } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import adminService from '../services/adminService';
import { usePagedList } from '../hooks/usePagedList';
import { extractApiError } from '../../superadmin/context/HMSContext.jsx';
import { Pagination } from '../../superadmin/components/Pagination.jsx';
import { PhoneInput } from '../../superadmin/components/PhoneInput.jsx';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const selectCls =
  'px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600';
const RELATIONSHIPS = ['Spouse', 'Father', 'Mother', 'Son', 'Daughter', 'Brother', 'Sister', 'Legal Guardian', 'Friend / Caregiver', 'Other Relative'];

// Input styling copied from the Super Admin PatientRegistrationModal so Edit and Register look the same.
export const fieldCls = (err, bg = 'bg-slate-50') =>
  `w-full px-3 py-2 text-xs ${bg} border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 ${
    err ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus:border-teal-600'
  }`;
export const labelCls = 'block text-xs font-semibold text-slate-700 mb-1';
export const Req = () => <span className="text-rose-500">*</span>;
export const digits10 = (v) => (v || '').replace(/\D/g, '').slice(-10);

// Sends the full profile on save, since the backend clears fields left out of a PUT.
const EditPatientModal = ({ patient, onClose }) => {
  const { fetchPatients, showToast, logAudit } = useAdmin();
  const [form, setForm] = useState(() => ({
    fullName: patient.name || '',
    gender: patient.gender === 'Unspecified' ? '' : patient.gender,
    dateOfBirth: (patient.DateOfBirth || '').slice(0, 10),
    phone: digits10(patient.phone),
    email: patient.email || '',
    address: patient.address || '',
    bloodGroup: patient.bloodGroup || '',
    relativeName: patient.relative?.name || '',
    relativeRelationship: patient.relative?.relationship || '',
    relativePhone: digits10(patient.relative?.phone),
  }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const setDigits = (key) => (d) => setForm((f) => ({ ...f, [key]: d }));
  const fieldError = (key) => fieldErrors[key] && <p className="text-[11px] text-rose-500 mt-1">{fieldErrors[key]}</p>;
  const relationships = RELATIONSHIPS.includes(form.relativeRelationship) || !form.relativeRelationship
    ? RELATIONSHIPS
    : [form.relativeRelationship, ...RELATIONSHIPS];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setFieldErrors({});
    const payload = Object.fromEntries(
      Object.entries(form).map(([k, v]) => [k, v.trim() || null]) // empty optional fields go as null, not ""
    );
    // The API now requires firstName (it no longer splits fullName); an empty lastName is left out
    const [firstName, ...rest] = payload.fullName.split(/\s+/);
    payload.firstName = firstName;
    if (rest.length) payload.lastName = rest.join(' ');
    // The form doesn't edit these, but the PUT clears any optional field left out.
    ['height', 'weight', 'allergies'].forEach((k) => {
      if (patient[k] != null) payload[k] = patient[k];
    });
    try {
      await adminService.updatePatient(patient.PatientId, payload);
    } catch (err) {
      const parsed = extractApiError(err, 'Could not update patient.');
      // List every field error in the banner: some API fields have no input to show them under
      const details = Object.values(parsed.fieldErrors).join('; ');
      setError(details ? `${parsed.message} ${details}` : parsed.message);
      const { firstName: fnErr, lastName: lnErr, ...others } = parsed.fieldErrors;
      setFieldErrors({ ...others, ...((fnErr || lnErr) && { fullName: fnErr || lnErr }) });
      setSaving(false);
      return;
    }
    logAudit('Patient', 'Patient Updated', `Updated record of ${payload.fullName} (${patient.mrn}).`);
    showToast('Patient Updated', `${payload.fullName}'s record was saved.`);
    fetchPatients();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-6">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-teal-600 flex items-center justify-center text-white">
              <Pencil className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white leading-tight">Edit Patient · Lunar Hospitals</h2>
              <p className="text-xs text-slate-300 font-mono">{patient.mrn}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[82vh] overflow-y-auto">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Section 1: Patient Personal Details */}
          <div>
            <div className="flex items-center gap-2 pb-2 mb-3 border-b border-slate-100">
              <span className="text-xs font-bold text-teal-800 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-teal-600"></span>
                1. Patient Personal Details
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
              <div className="sm:col-span-2">
                <label className={labelCls}>Full Name <Req /></label>
                <input type="text" required value={form.fullName} onChange={set('fullName')} className={fieldCls(fieldErrors.fullName)} />
                {fieldError('fullName')}
              </div>

              <div>
                <label className={labelCls}>Gender <Req /></label>
                <select required value={form.gender} onChange={set('gender')} className={fieldCls(fieldErrors.gender)}>
                  <option value="">Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
                {fieldError('gender')}
              </div>

              <div>
                <label className={labelCls}>Date of Birth <Req /></label>
                <input
                  type="date"
                  required
                  value={form.dateOfBirth}
                  max={new Date().toISOString().split('T')[0]}
                  onChange={set('dateOfBirth')}
                  className={`${fieldCls(fieldErrors.dateOfBirth)} font-mono`}
                />
                {fieldError('dateOfBirth')}
              </div>

              <div>
                <label className={labelCls}>Contact Phone Number (+91) <Req /></label>
                <PhoneInput name="phone" value={form.phone} onChange={setDigits('phone')} error={fieldErrors.phone} />
                {fieldError('phone')}
              </div>

              <div>
                <label className={labelCls}>Email Address</label>
                <input type="email" maxLength={150} value={form.email} onChange={set('email')} className={fieldCls(fieldErrors.email)} />
                {fieldError('email')}
              </div>

              <div className="sm:col-span-3">
                <label className={labelCls}>Residential Address (India) <Req /></label>
                <input type="text" required value={form.address} onChange={set('address')} className={fieldCls(fieldErrors.address)} />
                {fieldError('address')}
              </div>
            </div>
          </div>

          {/* Section 2: Relative / Attendant */}
          <div className="p-4 bg-teal-50/50 rounded-xl border border-teal-100">
            <div className="flex items-center gap-2 pb-2 mb-3 border-b border-teal-200/60">
              <Users2 className="w-4 h-4 text-teal-700" />
              <span className="text-xs font-bold text-teal-900 uppercase tracking-wider">
                2. Accompanying Relative / Attendant Details
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">Relative Person Name</label>
                <input type="text" value={form.relativeName} onChange={set('relativeName')} className={fieldCls(fieldErrors.relativeName, 'bg-white')} />
                {fieldError('relativeName')}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">Relationship to Patient</label>
                <select value={form.relativeRelationship} onChange={set('relativeRelationship')} className={fieldCls(fieldErrors.relativeRelationship, 'bg-white')}>
                  <option value="">Select</option>
                  {relationships.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
                {fieldError('relativeRelationship')}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">Relative Phone (+91)</label>
                <PhoneInput
                  name="relativePhone"
                  value={form.relativePhone}
                  onChange={setDigits('relativePhone')}
                  error={fieldErrors.relativePhone}
                  bgClassName="bg-white"
                />
                {fieldError('relativePhone')}
              </div>
            </div>
          </div>

          {/* Section 3: Blood Group */}
          <div>
            <div className="flex items-center gap-2 pb-2 mb-3 border-b border-slate-100">
              <HeartPulse className="w-4 h-4 text-teal-700" />
              <span className="text-xs font-bold text-teal-800 uppercase tracking-wider">3. Blood Group</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="p-3 bg-amber-50/50 rounded-lg border border-amber-200/60">
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-800">Blood Group</label>
                  <span className="text-[10px] uppercase font-bold text-amber-700 bg-amber-100 px-1.5 py-0.2 rounded">Optional</span>
                </div>
                <select
                  value={form.bloodGroup}
                  onChange={set('bloodGroup')}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600 font-semibold text-slate-800"
                >
                  <option value="">-- Leave Optional / Not Tested --</option>
                  {BLOOD_GROUPS.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
                {fieldError('bloodGroup')}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Patient Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Same table as the Super Admin Patient Management view, plus registration and editing.
export const AdminPatientsView = () => {
  const {
    patients,
    patientsTotal,
    loadingPatients,
    patientsError,
    fetchPatients,
    setSelectedPatient,
    setIsPatientModalOpen,
    searchQuery,
    setSearchQuery,
    showToast,
  } = useAdmin();

  const [selectedBloodGroup, setSelectedBloodGroup] = useState('');
  const [editingPatient, setEditingPatient] = useState(null);

  // Pagination state (10 records per page by default)
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Search, filter and paging run on the server across every patient
  const {
    items: paginatedPatients,
    total: totalMatches,
    loading: loadingPage,
    error: pageError,
    reload,
  } = usePagedList(adminService.getPatientsPage, {
    page: currentPage,
    pageSize,
    search: searchQuery.trim(),
    filters: { BloodGroup: selectedBloodGroup },
  });

  // Refetch the page whenever the full list reloads (Refresh, register, edit)
  useEffect(() => {
    reload();
  }, [patients, reload]);

  // Pagination: reset to page 1 when filters change, clamp when the list shrinks
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedBloodGroup]);

  const totalPages = Math.max(1, Math.ceil(totalMatches / pageSize));
  useEffect(() => {
    if (!loadingPage && currentPage > totalPages) setCurrentPage(totalPages);
  }, [loadingPage, totalPages, currentPage]);

  const loading = loadingPatients || loadingPage;
  const listError = pageError || patientsError;

  // ponytail: exports every patient (pages fetched on click), not just the current search
  const [exporting, setExporting] = useState(false);
  const exportCSV = async () => {
    setExporting(true);
    let all;
    try {
      all = await adminService.getAllPatients();
    } catch (err) {
      showToast('Export Failed', err.response?.data?.message || err.message || 'Could not load patients.', 'warning');
      return;
    } finally {
      setExporting(false);
    }
    const headers = 'MRN,Name,Gender,Age,Phone (+91),Relative Name,Relationship,Relative Phone,Blood Group,Department,Status\n';
    const rows = all.map((p) =>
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
              {patientsTotal} Total Patients · Lunar Hospitals
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Admin intake console: Attendant verification, optional blood group registries, and bed allocations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={fetchPatients}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-teal-700 bg-white border border-teal-300 hover:bg-teal-50 rounded-lg transition-colors shadow-2xs cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh API</span>
          </button>
          <button
            onClick={exportCSV}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>{exporting ? 'Exporting...' : 'Export CSV'}</span>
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
      {listError && (
        <div className="p-3.5 rounded-xl border border-amber-200 bg-amber-50 text-amber-900 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <span className="font-bold">Live API Notice:</span> {listError}{' '}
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
            <select value={selectedBloodGroup} onChange={(e) => setSelectedBloodGroup(e.target.value)} className={selectCls}>
              <option value="">All Blood Groups</option>
              {BLOOD_GROUPS.map((b) => <option key={b} value={b}>{b}</option>)}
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
                <th className="py-3 px-3">Admission & Bed</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading && paginatedPatients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    <RefreshCw className="w-6 h-6 text-teal-600 animate-spin mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-700">Fetching Patient Records...</p>
                  </td>
                </tr>
              ) : paginatedPatients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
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
                      <div className="font-bold text-slate-900 capitalize">{p.name}</div>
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
                        <span className="capitalize">{p.relative?.name || '—'}</span>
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
                        disabled={p.isGuest}
                        title={!p.isGuest ? undefined : 'Guest patient (no login): cannot be edited'}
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
          totalRecords={totalMatches}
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
