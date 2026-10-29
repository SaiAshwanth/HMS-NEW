import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  UserPlus,
  Search,
  Filter,
  Users2,
  HeartPulse,
  BedDouble,
  ChevronRight,
  Eye,
  LogOut,
  Download,
  AlertCircle,
  Edit2,
  X
} from 'lucide-react';
import { useHMS } from '../context/HMSContext.jsx';
import { HOSPITAL_DEPARTMENTS } from '../data/mockData.js';
import { Pagination } from './Pagination.jsx';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const inputCls =
  'w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600';

// ponytail: updates local context state only; wire to the backend once a patient update endpoint exists
const PatientEditModal = ({ patient, onClose }) => {
  const { updatePatient, doctors } = useHMS();
  const [form, setForm] = useState({
    name: patient.name || '',
    phone: patient.phone || '',
    email: patient.email || '',
    address: patient.address || '',
    relativeName: patient.relative?.name || '',
    relativeRelation: patient.relative?.relationship || '',
    relativePhone: patient.relative?.phone || '',
    bloodGroup: patient.bloodGroup || '',
    department: patient.department || '',
    assignedDoctorId: patient.assignedDoctorId ? String(patient.assignedDoctorId) : '',
    chiefComplaint: patient.chiefComplaint || '',
    allergies: patient.allergies || '',
  });
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const doctor = doctors.find((d) => String(d.id) === form.assignedDoctorId);
    updatePatient(patient.id, {
      name: form.name.trim(),
      fullName: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
      relative: {
        name: form.relativeName.trim(),
        relationship: form.relativeRelation.trim(),
        phone: form.relativePhone.trim(),
      },
      bloodGroup: form.bloodGroup || undefined,
      department: form.department,
      assignedDoctorId: doctor?.id ?? patient.assignedDoctorId,
      assignedDoctorName: doctor?.name ?? patient.assignedDoctorName,
      chiefComplaint: form.chiefComplaint.trim(),
      allergies: form.allergies.trim() || undefined,
    });
    onClose();
  };

  const field = (label, key, props = {}) => (
    <div className={props.wide ? 'sm:col-span-2' : ''}>
      <label className="block text-xs font-semibold text-slate-700 mb-1">{label}</label>
      <input value={form[key]} onChange={set(key)} required={props.required} type={props.type || 'text'} className={inputCls} />
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <form onSubmit={handleSubmit} className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-6">
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white">
          <div>
            <h3 className="text-base font-bold">Edit Patient</h3>
            <p className="text-xs text-slate-300 font-mono">{patient.mrn}</p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[70vh] overflow-y-auto">
          {field('Full Name *', 'name', { required: true })}
          {field('Contact Phone *', 'phone', { required: true })}
          {field('Email Address', 'email', { type: 'email' })}
          {field('Residential Address', 'address')}
          {field('Relative Name', 'relativeName')}
          {field('Relationship to Patient', 'relativeRelation')}
          {field('Relative Phone', 'relativePhone')}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Blood Group</label>
            <select value={form.bloodGroup} onChange={set('bloodGroup')} className={inputCls}>
              <option value="">Not Given</option>
              {BLOOD_GROUPS.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Department / Speciality</label>
            <select value={form.department} onChange={set('department')} className={inputCls}>
              {HOSPITAL_DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Attending Doctor</label>
            <select value={form.assignedDoctorId} onChange={set('assignedDoctorId')} className={inputCls}>
              <option value="">{patient.assignedDoctorName || 'Duty Resident Assigned'}</option>
              {doctors.map((d) => <option key={d.id} value={String(d.id)}>{d.name}</option>)}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Reason for Visit</label>
            <textarea rows={2} value={form.chiefComplaint} onChange={set('chiefComplaint')} className={inputCls} />
          </div>

          {field('Known Drug Allergies / Sensitivities', 'allergies', { wide: true })}
        </div>

        <div className="flex justify-end gap-2 px-6 py-3 bg-slate-50 border-t border-slate-200">
          <button type="button" onClick={onClose} className="px-4 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors">
            Cancel
          </button>
          <button type="submit" className="px-4 py-1.5 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors">
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
};

export const PatientManagementView = () => {
  const {
    patients,
    searchQuery,
    setSearchQuery,
    setIsPatientModalOpen,
    setSelectedPatientForDetail,
    dischargePatient
  } = useHMS();

  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedBloodGroup, setSelectedBloodGroup] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [patientToEdit, setPatientToEdit] = useState(null);

  // Pagination state (10 records per page by default)
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Filter patients
  const filteredPatients = useMemo(() => {
    return patients.filter((p) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.mrn?.toLowerCase().includes(q) ||
        p.phone?.toLowerCase().includes(q) ||
        p.relative?.name?.toLowerCase().includes(q) ||
        p.department?.toLowerCase().includes(q);

      const matchesDept = selectedDept === 'All' || p.department === selectedDept;

      const matchesBloodGroup =
        selectedBloodGroup === 'All'
          ? true
          : selectedBloodGroup === 'None'
          ? !p.bloodGroup
          : p.bloodGroup === selectedBloodGroup;

      const matchesStatus = selectedStatus === 'All' || p.status === selectedStatus;

      return matchesSearch && matchesDept && matchesBloodGroup && matchesStatus;
    });
  }, [patients, searchQuery, selectedDept, selectedBloodGroup, selectedStatus]);

  // Reset to page 1 whenever search query or filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedDept, selectedBloodGroup, selectedStatus]);

  const totalPages = Math.max(1, Math.ceil(filteredPatients.length / pageSize));

  // Automatically adjust current page if total pages decreases (e.g. after discharge)
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  // Slice paginated slice of patients
  const paginatedPatients = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredPatients.slice(startIndex, startIndex + pageSize);
  }, [filteredPatients, currentPage, pageSize]);

  const departments = ['All', ...HOSPITAL_DEPARTMENTS];

  const exportCSV = () => {
    const headers = 'MRN,Name,Gender,Age,Phone (+91),Relative Name,Relationship,Relative Phone,Blood Group,Department,Status\n';
    const rows = filteredPatients.map((p) =>
      `"${p.mrn}","${p.name}","${p.gender}",${p.age},"${p.phone}","${p.relative?.name}","${p.relative?.relationship}","${p.relative?.phone}","${p.bloodGroup || 'Unspecified'}","${p.department}","${p.status}"`
    ).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lunar-hospitals-patients-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900">Patient Management & Electronic Records</h1>
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200">
              {patients.length} Total Patients · Lunar Hospitals
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Super Admin intake console: Accompanying attendant verification, optional blood group registries, and bed allocations.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={exportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors shadow-2xs"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => setIsPatientModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors shadow-sm"
          >
            <UserPlus className="w-4 h-4" />
            <span>Register New Patient</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-3">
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
            {/* Department Filter */}
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
            >
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d === 'All' ? 'All Specialities' : d}
                </option>
              ))}
            </select>

            {/* Blood Group Filter */}
            <select
              value={selectedBloodGroup}
              onChange={(e) => setSelectedBloodGroup(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
            >
              <option value="All">All Blood Groups</option>
              <option value="None">Optional / Unspecified</option>
              <option value="A+">A+</option>
              <option value="A-">A-</option>
              <option value="B+">B+</option>
              <option value="B-">B-</option>
              <option value="AB+">AB+</option>
              <option value="AB-">AB-</option>
              <option value="O+">O+</option>
              <option value="O-">O-</option>
            </select>

            {/* Status Filter */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
            >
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
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4">Patient / MRN</th>
                <th className="py-3 px-4">Accompanying Attendant / Relative</th>
                <th className="py-3 px-3">Blood Group</th>
                <th className="py-3 px-4">Department & Doctor</th>
                <th className="py-3 px-3">Admission & Bed</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredPatients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    <AlertCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-700">No matching patient records found</p>
                    <p className="text-xs text-slate-400 mt-0.5">Try searching with a different name or phone number.</p>
                  </td>
                </tr>
              ) : (
                paginatedPatients.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 flex items-center gap-2">
                        <span>{p.name}</span>
                        <span className="font-mono text-[10px] text-teal-700 bg-teal-50 px-1.5 py-0.2 rounded border border-teal-200">
                          {p.mrn}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                        <span>{p.gender}</span>
                        <span>·</span>
                        <span>{p.age} yrs</span>
                        <span>·</span>
                        <span className="font-mono">{p.phone}</span>
                      </div>
                    </td>

                    {/* Accompanying Relative */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5 font-medium text-slate-800">
                        <Users2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                        <span>{p.relative?.name}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        <span className="font-semibold text-slate-600">{p.relative?.relationship}</span>
                        <span> · </span>
                        <span className="font-mono text-slate-600">{p.relative?.phone}</span>
                      </div>
                    </td>

                    {/* Blood Group */}
                    <td className="py-3.5 px-3">
                      {p.bloodGroup ? (
                        <div className="inline-flex items-center gap-1">
                          <span className="font-mono font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200 text-xs">
                            {p.bloodGroup}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">
                          Optional / Not Given
                        </span>
                      )}
                    </td>

                    {/* Department & Doctor */}
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-800 truncate max-w-[180px]">
                        {p.assignedDoctorName || 'Duty Resident Assigned'}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate max-w-[180px]">
                        {p.department}
                      </div>
                    </td>

                    {/* Admission & Bed */}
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

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedPatientForDetail(p)}
                          className="px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
                        >
                          View
                        </button>
                        <button
                          onClick={() => setPatientToEdit(p)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 rounded-md transition-colors"
                        >
                          <Edit2 className="w-3 h-3" />
                          Edit
                        </button>
                        {p.status !== 'Discharged' && (
                          <button
                            onClick={() => dischargePatient(p.id)}
                            className="p-1 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded-md transition-colors"
                            title="Discharge Patient"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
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

      {patientToEdit && <PatientEditModal patient={patientToEdit} onClose={() => setPatientToEdit(null)} />}
    </div>
  );
};
