import React, { useState } from 'react';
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
  AlertCircle
} from 'lucide-react';
import { useHMS } from '../context/HMSContext.jsx';
import { HOSPITAL_DEPARTMENTS } from '../data/mockData.js';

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

  // Filter patients
  const filteredPatients = patients.filter((p) => {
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg sm:text-xl font-bold text-slate-900">Patient Management & Electronic Records</h1>
            <span className="text-[11px] sm:text-xs font-mono font-semibold px-2 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200">
              {patients.length} Total Patients · Lunar Hospitals
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Super Admin intake console: Accompanying attendant verification, optional blood group registries, and bed allocations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
          <button
            onClick={exportCSV}
            className="flex-1 sm:flex-none justify-center inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => setIsPatientModalOpen(true)}
            className="flex-1 sm:flex-none justify-center inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors shadow-sm cursor-pointer"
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

          <div className="grid grid-cols-1 sm:grid-cols-3 md:flex md:flex-wrap items-center gap-2 w-full md:w-auto">
            {/* Department Filter */}
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 w-full md:w-auto"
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
              className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 w-full md:w-auto"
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
              className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 w-full md:w-auto"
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

      {/* Mobile Card List View (<md screens) */}
      <div className="md:hidden space-y-3">
        {filteredPatients.length === 0 ? (
          <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-500">
            <AlertCircle className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700">No matching patient records found</p>
            <p className="text-xs text-slate-400 mt-0.5">Try searching with a different name or phone number.</p>
          </div>
        ) : (
          filteredPatients.map((p) => (
            <div
              key={p.id}
              className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 flex flex-wrap items-center gap-1.5">
                    <span className="text-sm truncate">{p.name}</span>
                    <span className="font-mono text-[9.5px] text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-200">
                      {p.mrn}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-1.5 mt-0.5">
                    <span>{p.gender}</span>
                    <span>·</span>
                    <span>{p.age} yrs</span>
                    <span>·</span>
                    <span className="font-mono">{p.phone}</span>
                  </div>
                </div>

                <span
                  className={`text-[9.5px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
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
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                <div className="flex items-center gap-1.5">
                  <Users2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  <span className="font-medium text-slate-800 truncate">{p.relative?.name}</span>
                  <span className="text-slate-400">({p.relative?.relationship})</span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="truncate">{p.department}</span>
                  {p.bloodGroup && (
                    <span className="font-mono font-bold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200 shrink-0">
                      {p.bloodGroup}
                    </span>
                  )}
                </div>
                {p.wardBed && (
                  <div className="text-[10.5px] text-slate-600 font-mono flex items-center gap-1">
                    <BedDouble className="w-3 h-3 text-teal-600 shrink-0" />
                    <span>{p.wardBed}</span>
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  onClick={() => setSelectedPatientForDetail(p)}
                  className="flex-1 text-center py-2 px-3 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  View Record
                </button>
                {p.status !== 'Discharged' && (
                  <button
                    onClick={() => dischargePatient(p.id)}
                    className="p-2 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded-lg border border-rose-200 transition-colors cursor-pointer shrink-0"
                    title="Discharge Patient"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Patients Data Table (hidden on mobile, visible md+) */}
      <div className="hidden md:block bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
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
                filteredPatients.map((p) => (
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
      </div>
    </div>
  );
};
