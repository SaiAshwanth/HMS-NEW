import React, { useState } from 'react';
import { useDoctorStore } from '../stores/useDoctorStore';
import { StatusBadge } from '../components/common/StatusBadge';
import { RescheduleModal } from '../components/appointments/RescheduleModal';
import { AppointmentDetailsModal } from '../components/appointments/AppointmentDetailsModal';
import {
  Calendar,
  ListFilter,
  Search,
  Clock,
  User,
  Stethoscope,
  ChevronLeft,
  ChevronRight,
  Filter,
  CalendarDays,
  Plus,
  CheckCircle2,
  Phone,
  AlertTriangle,
} from 'lucide-react';

export const SchedulePage = () => {
  const {
    appointments,
    updateAppointmentStatus,
    startConsultationForPatient,
  } = useDoctorStore();

  const [viewMode, setViewMode] = useState('list'); // 'list' or 'calendar'
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDate, setSelectedDate] = useState('2026-09-22');

  // Modals state
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [detailsTarget, setDetailsTarget] = useState(null);

  // Filter appointments
  const filteredAppointments = appointments.filter((apt) => {
    const matchesSearch =
      apt.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      apt.uhid.toLowerCase().includes(searchQuery.toLowerCase()) ||
      apt.tokenNumber.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === 'All'
        ? true
        : statusFilter === 'Active'
        ? apt.status === 'Waiting' || apt.status === 'In-Room' || apt.status === 'Confirmed'
        : apt.status === statusFilter;

    const matchesType = typeFilter === 'All' ? true : apt.type.includes(typeFilter);
    const matchesDate = !selectedDate || apt.appointmentDate === selectedDate;

    return matchesSearch && matchesStatus && matchesType && matchesDate;
  });

  const handleStartConsult = (apt) => {
    startConsultationForPatient(apt.patientId);
  };

  return (
    <div className="space-y-6">
      {/* Top Title & View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">
              My Schedule & Appointments
            </h1>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
              {filteredAppointments.length} Bookings
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Outpatient consultations, clinical follow-ups, and scheduled procedures
          </p>
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center gap-2">
          <div className="bg-gray-100 p-1 rounded-xl flex items-center gap-1 border border-gray-200">
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                viewMode === 'list'
                  ? 'bg-white text-gray-900 shadow-xs'
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              <ListFilter className="w-3.5 h-3.5" />
              <span>List View</span>
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                viewMode === 'calendar'
                  ? 'bg-white text-gray-900 shadow-xs'
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Calendar Grid</span>
            </button>
          </div>
        </div>
      </div>

      {/* Date Bar & Filters */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs space-y-3">
        {/* Date Selector */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedDate('2026-09-21')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                selectedDate === '2026-09-21'
                  ? 'bg-teal-700 text-white border-teal-700'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
              }`}
            >
              Yesterday
            </button>
            <button
              onClick={() => setSelectedDate('2026-09-22')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                selectedDate === '2026-09-22'
                  ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
              }`}
            >
              Today ({new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short' })})
            </button>
            <button
              onClick={() => setSelectedDate('2026-09-23')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                selectedDate === '2026-09-23'
                  ? 'bg-teal-700 text-white border-teal-700'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
              }`}
            >
              Tomorrow ({new Date(Date.now() + 86400000).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })})
            </button>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-1.5 rounded-xl text-xs border border-gray-200 text-gray-700 font-semibold focus:outline-none focus:ring-1 focus:ring-teal-700"
            />
          </div>

          {/* Search box */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by patient, UHID, token..."
              className="w-full pl-8 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-700"
            />
          </div>
        </div>

        {/* Status Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-bold text-gray-400 uppercase mr-1">Status:</span>
          {['All', 'Active', 'Waiting', 'In-Room', 'Confirmed', 'Completed', 'Rescheduled'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`text-xs font-bold px-3 py-1 rounded-xl transition-all ${
                statusFilter === status
                  ? 'bg-[#0D2E24] text-white shadow-xs'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Main View Display */}
      {viewMode === 'list' ? (
        /* List View */
        <div className="space-y-3">
          {filteredAppointments.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
              <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-gray-800">No appointments found</h3>
              <p className="text-xs text-gray-400 mt-1">
                Try clearing filters or changing the selected date.
              </p>
            </div>
          ) : (
            filteredAppointments.map((apt) => {
              const isWaiting = apt.status === 'Waiting';
              const isInRoom = apt.status === 'In-Room';

              return (
                <div
                  key={apt.id}
                  className={`bg-white rounded-2xl border p-4 sm:p-5 transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isInRoom
                      ? 'border-teal-300 shadow-md ring-1 ring-teal-500/20 bg-teal-50/20'
                      : 'border-gray-100 shadow-xs hover:border-teal-200 hover:shadow-sm'
                  }`}
                >
                  {/* Left: Token & Patient Info */}
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      className={`w-12 h-12 rounded-2xl shrink-0 flex flex-col items-center justify-center font-mono font-black text-sm border ${
                        isInRoom
                          ? 'bg-teal-700 text-white border-teal-700 animate-pulse'
                          : isWaiting
                          ? 'bg-amber-50 text-amber-900 border-amber-200'
                          : 'bg-gray-50 text-gray-700 border-gray-200'
                      }`}
                    >
                      <span className="text-[9px] uppercase tracking-wider font-sans font-bold leading-none">
                        Token
                      </span>
                      <span>{apt.tokenNumber}</span>
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-extrabold text-sm text-gray-900 truncate">
                          {apt.patientName}
                        </h3>
                        <span className="text-xs text-gray-400">•</span>
                        <span className="text-xs text-gray-500">
                          {apt.age}y / {apt.gender}
                        </span>
                        <StatusBadge status={apt.status} size="xs" />
                      </div>

                      <div className="flex items-center gap-3 text-xs text-gray-500 mt-1 flex-wrap">
                        <span className="font-mono text-gray-600 font-semibold">
                          {apt.uhid}
                        </span>
                        <span className="text-gray-300">|</span>
                        <span className="flex items-center gap-1 font-bold text-gray-700">
                          <Clock className="w-3 h-3 text-teal-700" />
                          {apt.slotTime}
                        </span>
                        <span className="text-gray-300">|</span>
                        <span className="text-teal-800 font-semibold">{apt.type}</span>
                      </div>

                      {/* Complaint Preview */}
                      <p className="text-xs text-gray-600 mt-2 line-clamp-1 italic bg-gray-50/60 px-2.5 py-1 rounded-lg border border-gray-100">
                        "{apt.chiefComplaints}"
                      </p>
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <button
                      onClick={() => setDetailsTarget(apt)}
                      className="px-3 py-1.5 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
                    >
                      View Details
                    </button>

                    <button
                      onClick={() => setRescheduleTarget(apt)}
                      className="px-3 py-1.5 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl transition-colors border border-gray-200"
                    >
                      Reschedule
                    </button>

                    {apt.status !== 'Completed' && (
                      <button
                        onClick={() => handleStartConsult(apt)}
                        className={`px-4 py-2 text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 ${
                          isInRoom
                            ? 'bg-teal-700 hover:bg-teal-800 text-white shadow-teal-700/20'
                            : 'bg-[#0D2E24] hover:bg-[#123e31] text-white'
                        }`}
                      >
                        <Stethoscope className="w-3.5 h-3.5 text-[#A7F3D0]" />
                        <span>{isInRoom ? 'Continue Consult' : 'Start Consult'}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        /* Calendar Grid View */
        <div className="bg-white rounded-3xl border border-gray-200 p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-teal-700" />
              <span>Daily Slot Timetable — {selectedDate}</span>
            </h3>
            <span className="text-xs text-gray-500">OPD Clinic Suite 302</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredAppointments.map((apt) => (
              <div
                key={apt.id}
                onClick={() => setDetailsTarget(apt)}
                className="p-3.5 rounded-2xl border border-gray-200 hover:border-teal-300 hover:shadow-sm transition-all cursor-pointer bg-[#fcfdfd] space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-lg border border-teal-200">
                    {apt.slotTime}
                  </span>
                  <StatusBadge status={apt.status} size="xs" />
                </div>

                <div>
                  <h4 className="font-extrabold text-xs text-gray-900">
                    {apt.patientName} ({apt.age}y)
                  </h4>
                  <p className="text-[11px] text-gray-500">{apt.type}</p>
                </div>

                <div className="text-[10px] text-gray-400 font-mono flex items-center justify-between pt-1 border-t border-gray-100">
                  <span>{apt.uhid}</span>
                  <span className="font-bold text-gray-700">{apt.tokenNumber}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modals */}
      {rescheduleTarget && (
        <RescheduleModal
          appointment={rescheduleTarget}
          onClose={() => setRescheduleTarget(null)}
        />
      )}

      {detailsTarget && (
        <AppointmentDetailsModal
          appointment={detailsTarget}
          onClose={() => setDetailsTarget(null)}
          onReschedule={(apt) => setRescheduleTarget(apt)}
        />
      )}
    </div>
  );
};
