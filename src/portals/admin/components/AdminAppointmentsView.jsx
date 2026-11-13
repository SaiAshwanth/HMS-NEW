import React, { useState } from 'react';
import { formatPersonName, formatDoctorDisplayName } from '../../../utils/format.jsx';
import {
  CalendarCheck,
  Search,
  Filter,
  Clock,
  User,
  Stethoscope,
  Building,
  CheckCircle2,
  AlertCircle,
  Plus,
  CalendarPlus,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { useUIStore } from '../../../stores/uiStore';

export const AdminAppointmentsView = () => {
  const { appointments } = useAdmin();
  const { openAppointmentModal } = useUIStore();
  const [searchQuery, setSearchQuery] = useState(''); // local: each page searches on its own
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedDept, setSelectedDept] = useState('All');

  const statuses = ['All', 'Scheduled', 'In-Consultation', 'Completed', 'Cancelled'];
  const departments = ['All', ...new Set(appointments.map((a) => a.department).filter(Boolean))];

  const filteredAppointments = appointments.filter((a) => {
    const q = searchQuery.toLowerCase().trim();
    const patientName = (a.patientName || '').toLowerCase();
    const doctorName = (a.doctorName || '').toLowerCase();
    const aptNum = (a.appointmentNumber || '').toLowerCase();
    const dept = (a.department || '').toLowerCase();

    const matchesSearch =
      !q || patientName.includes(q) || doctorName.includes(q) || aptNum.includes(q) || dept.includes(q);

    const matchesStatus = selectedStatus === 'All' || a.status === selectedStatus;
    const matchesDept = selectedDept === 'All' || a.department === selectedDept;

    return matchesSearch && matchesStatus && matchesDept;
  });

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900">OPD & Clinical Appointments</h1>
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
              {appointments.length} Consultations Scheduled Today
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Active outpatient queues, assigned consulting physicians, time slots, and token numbers.
          </p>
        </div>
        {/* Opens the same Book Appointment popup as the landing page */}
        <button
          onClick={() => openAppointmentModal()}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors shadow-sm cursor-pointer self-start sm:self-auto shrink-0"
        >
          <CalendarPlus className="w-4 h-4" />
          <span>Book Appointment</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by patient, doctor, token, or appointment #..."
              className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {/* Status Filter */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
            >
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s === 'All' ? 'All Statuses' : s}
                </option>
              ))}
            </select>

            {/* Department Filter */}
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-600"
            >
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d === 'All' ? 'All Departments' : d}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Appointments Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4">Token / Apt ID</th>
                <th className="py-3 px-4">Patient Name</th>
                <th className="py-3 px-4">Doctor & Department</th>
                <th className="py-3 px-3">Time Slot</th>
                <th className="py-3 px-3">Visit Type</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-4">Clinical Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredAppointments.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    No appointments found.
                  </td>
                </tr>
              )}
              {filteredAppointments.map((apt) => (
                <tr key={apt.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4 font-mono">
                    <span className="font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200 mr-2">
                      #{apt.tokenNumber || '—'}
                    </span>
                    <span className="text-slate-500 text-[11px]">{apt.appointmentNumber}</span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900">{formatPersonName(apt.patientName)}</div>
                    <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                      ID: #{apt.patientId}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                      <Stethoscope className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                      <span>{formatDoctorDisplayName(apt.doctorName)}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{apt.department}</div>
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="font-mono text-slate-700 flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>{apt.timeSlot}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{apt.date}</div>
                  </td>
                  <td className="py-3.5 px-3">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px]">
                      {apt.type || '—'}
                    </span>
                  </td>
                  <td className="py-3.5 px-3">
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full inline-block ${
                        apt.status === 'In-Consultation'
                          ? 'bg-teal-100 text-teal-800'
                          : apt.status === 'Scheduled'
                          ? 'bg-amber-100 text-amber-800'
                          : apt.status === 'Completed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {apt.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-500 text-[11px] max-w-[200px] truncate">
                    {apt.notes || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminAppointmentsView;
