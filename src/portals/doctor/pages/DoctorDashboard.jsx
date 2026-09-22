import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useDoctorStore } from '../stores/useDoctorStore';
import { DoctorLayout } from '../components/layout/DoctorLayout';
import { DoctorLogin } from './DoctorLogin';
import { SchedulePage } from './SchedulePage';
import { ConsultationPage } from './ConsultationPage';
import { PrescriptionsPage } from './PrescriptionsPage';
import { AdmittedPatientsPage } from './AdmittedPatientsPage';
import { MedicalRecordsPage } from './MedicalRecordsPage';
import { ReportsPage } from './ReportsPage';
import { ProfilePage } from './ProfilePage';
import { AppointmentDetailsModal } from '../components/appointments/AppointmentDetailsModal';
import { RescheduleModal } from '../components/appointments/RescheduleModal';
import { PrescriptionFormModal } from '../components/prescriptions/PrescriptionFormModal';
import { LabOrderModal } from '../components/consultation/LabOrderModal';
import doctorBannerImg from '../assets/doctor_banner.jpg';
import {
  CalendarDays,
  Clock,
  Stethoscope,
  FileText,
  CheckCircle2,
  Calendar,
  ChevronRight,
  UserPlus,
  TestTube2,
  Image as ImageIcon,
  MoreVertical,
  Heart,
  Users,
  ShieldCheck,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
} from 'lucide-react';

export const DoctorDashboard = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    isAuthenticated,
    activeDoctor,
    activeTab,
    setActiveTab,
    appointments,
    startConsultationForPatient,
    addToast,
  } = useDoctorStore();

  // Modals state
  const [selectedAppointmentForDetails, setSelectedAppointmentForDetails] = useState(null);
  const [selectedAppointmentForReschedule, setSelectedAppointmentForReschedule] = useState(null);
  const [isPrescriptionModalOpen, setIsPrescriptionModalOpen] = useState(false);
  const [isLabOrderModalOpen, setIsLabOrderModalOpen] = useState(false);

  // Appointments table filter tab
  const [appointmentFilter, setAppointmentFilter] = useState('Today');

  // Sync tab with URL search parameter (?tab=...)
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && tabParam !== activeTab) {
      setActiveTab(tabParam);
    }
  }, [searchParams, activeTab, setActiveTab]);

  const handleTabChange = (newTab) => {
    setActiveTab(newTab);
    setSearchParams({ tab: newTab });
  };

  // If unauthenticated, show Doctor Login
  if (!isAuthenticated) {
    return <DoctorLogin />;
  }

  // Dashboard Overview Sub-Component
  const renderDashboardOverview = () => {
    // Filter appointments according to selected tab
    const filteredAppointments = appointments.filter((apt) => {
      if (appointmentFilter === 'Today') return true;
      if (appointmentFilter === 'Upcoming') return apt.status === 'Waiting' || apt.status === 'In Consultation';
      if (appointmentFilter === 'Completed') return apt.status === 'Completed';
      if (appointmentFilter === 'Cancelled') return apt.status === 'Cancelled';
      return true;
    });

    // Recent 3 patients for the bottom cards
    const recentPatients = [
      {
        id: 'p-00456',
        name: 'Sneha Patel',
        uhid: 'P-00456',
        age: 32,
        gender: 'F',
        type: 'Follow-up',
        time: '10:30 AM',
        department: 'General Medicine',
        avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=120&q=80',
      },
      {
        id: 'p-00342',
        name: 'Vikram Singh',
        uhid: 'P-00342',
        age: 45,
        gender: 'M',
        type: 'Consultation',
        time: '10:00 AM',
        department: 'Orthopedics',
        avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=120&q=80',
      },
      {
        id: 'p-00217',
        name: 'Ananya Reddy',
        uhid: 'P-00217',
        age: 28,
        gender: 'F',
        type: 'Follow-up',
        time: '09:30 AM',
        department: 'Cardiology',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80',
      },
    ];

    return (
      <div className="space-y-6 pb-12">
        {/* Top Greeting Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            {/* Golden Sun Icon */}
            <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center shrink-0 shadow-xs border border-amber-100/80">
              <span className="text-2xl select-none">☀️</span>
            </div>
            <div>
              <h1 className="text-2xl sm:text-[28px] font-black tracking-tight text-[#0F172A]">
                Good Morning, {activeDoctor.name || 'Dr. Priya Sharma'}
              </h1>
              <p className="text-xs text-[#64748B] font-medium mt-0.5">
                Here's what's happening at your clinic today
              </p>
            </div>
          </div>

          {/* Right Date Badge */}
          <div className="flex items-center gap-3 self-start sm:self-auto bg-white px-4 py-2 rounded-2xl border border-[#E5EDF6] shadow-xs">
            <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center text-[#1E6BFF]">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#0F172A] leading-tight">
                Monday, 22 September 2025
              </p>
              <p className="text-[11px] text-[#64748B] font-medium leading-tight">
                Have a great day!
              </p>
            </div>
          </div>
        </div>

        {/* 4 Metric KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {/* Card 1: Today's Appointments */}
          <motion.div
            whileHover={{ y: -3 }}
            className="bg-white rounded-2xl p-5 border border-[#E5EDF6] shadow-[0_4px_20px_rgba(0,0,0,0.02)] relative group transition-all"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-11 h-11 rounded-2xl bg-[#EEF4FF] text-[#1E6BFF] flex items-center justify-center shadow-xs">
                <CalendarDays className="w-5 h-5" />
              </div>
              <button
                onClick={() => handleTabChange('schedule')}
                className="w-7 h-7 rounded-full bg-blue-50/70 hover:bg-blue-100 text-[#1E6BFF] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <span className="text-xs font-semibold text-[#64748B] block">
              Today's Appointments
            </span>
            <div className="flex items-baseline gap-2 mt-1 mb-2">
              <span className="text-3xl font-black text-[#0F172A] tracking-tight">
                12
              </span>
              <span className="text-xs font-semibold text-[#64748B]">
                Appointments
              </span>
            </div>
            <div className="flex items-center gap-1 text-xs font-bold text-[#10B981]">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>20%</span>
              <span className="text-[#64748B] font-normal text-[11px]">from yesterday</span>
            </div>
          </motion.div>

          {/* Card 2: Total Patients */}
          <motion.div
            whileHover={{ y: -3 }}
            className="bg-white rounded-2xl p-5 border border-[#E5EDF6] shadow-[0_4px_20px_rgba(0,0,0,0.02)] relative group transition-all"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-11 h-11 rounded-2xl bg-[#E6F8F6] text-[#0D9488] flex items-center justify-center shadow-xs">
                <Users className="w-5 h-5" />
              </div>
              <button
                onClick={() => handleTabChange('emr')}
                className="w-7 h-7 rounded-full bg-teal-50/70 hover:bg-teal-100 text-[#0D9488] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <span className="text-xs font-semibold text-[#64748B] block">
              Total Patients
            </span>
            <div className="flex items-baseline gap-2 mt-1 mb-2">
              <span className="text-3xl font-black text-[#0F172A] tracking-tight">
                248
              </span>
              <span className="text-xs font-semibold text-[#64748B]">
                Patients
              </span>
            </div>
            <div className="flex items-center gap-1 text-xs font-bold text-[#10B981]">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>12%</span>
              <span className="text-[#64748B] font-normal text-[11px]">from last week</span>
            </div>
          </motion.div>

          {/* Card 3: Pending Consultations */}
          <motion.div
            whileHover={{ y: -3 }}
            className="bg-white rounded-2xl p-5 border border-[#E5EDF6] shadow-[0_4px_20px_rgba(0,0,0,0.02)] relative group transition-all"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-11 h-11 rounded-2xl bg-[#F3EEFF] text-[#7C3AED] flex items-center justify-center shadow-xs">
                <Stethoscope className="w-5 h-5" />
              </div>
              <button
                onClick={() => handleTabChange('consultation')}
                className="w-7 h-7 rounded-full bg-purple-50/70 hover:bg-purple-100 text-[#7C3AED] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <span className="text-xs font-semibold text-[#64748B] block">
              Pending Consultations
            </span>
            <div className="flex items-baseline gap-2 mt-1 mb-2">
              <span className="text-3xl font-black text-[#0F172A] tracking-tight">
                05
              </span>
              <span className="text-xs font-semibold text-[#64748B]">
                Pending
              </span>
            </div>
            <div className="flex items-center gap-1 text-xs font-bold text-[#EF4444]">
              <ArrowDownRight className="w-3.5 h-3.5" />
              <span>2%</span>
              <span className="text-[#64748B] font-normal text-[11px]">from yesterday</span>
            </div>
          </motion.div>

          {/* Card 4: Completed Consultations */}
          <motion.div
            whileHover={{ y: -3 }}
            className="bg-white rounded-2xl p-5 border border-[#E5EDF6] shadow-[0_4px_20px_rgba(0,0,0,0.02)] relative group transition-all"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-11 h-11 rounded-2xl bg-[#ECFDF5] text-[#10B981] flex items-center justify-center shadow-xs">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <button
                onClick={() => handleTabChange('schedule')}
                className="w-7 h-7 rounded-full bg-emerald-50/70 hover:bg-emerald-100 text-[#10B981] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <span className="text-xs font-semibold text-[#64748B] block">
              Completed Consultations
            </span>
            <div className="flex items-baseline gap-2 mt-1 mb-2">
              <span className="text-3xl font-black text-[#0F172A] tracking-tight">
                18
              </span>
              <span className="text-xs font-semibold text-[#64748B]">
                Completed
              </span>
            </div>
            <div className="flex items-center gap-1 text-xs font-bold text-[#10B981]">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>15%</span>
              <span className="text-[#64748B] font-normal text-[11px]">from yesterday</span>
            </div>
          </motion.div>
        </div>

        {/* Main Content: 2-Column Split matching the MediCare HMS screenshot */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Left Column (8 cols): Today's Appointments Table & Recent Patients */}
          <div className="xl:col-span-8 space-y-6">
            {/* Today's Appointments Table Card */}
            <div className="bg-white rounded-3xl p-6 border border-[#E5EDF6] shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
              {/* Header with Title and Filter Tabs */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-gray-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center text-[#1E6BFF]">
                    <CalendarDays className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-extrabold text-[#0F172A]">
                    Today's Appointments
                  </h3>
                </div>

                {/* Filter Tabs matching the screenshot pills */}
                <div className="flex items-center gap-1.5 bg-[#F8FAFC] p-1 rounded-xl border border-[#E2E8F0] self-start sm:self-auto text-xs font-semibold">
                  {['Today', 'Upcoming', 'Completed', 'Cancelled'].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setAppointmentFilter(tab)}
                      className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                        appointmentFilter === tab
                          ? 'bg-[#1E6BFF] text-white shadow-xs font-bold'
                          : 'text-[#64748B] hover:text-[#0F172A] hover:bg-white/80'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto mt-2">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-[#94A3B8] font-bold text-[11px] uppercase tracking-wider border-b border-gray-100">
                      <th className="py-3 px-3">Patient</th>
                      <th className="py-3 px-3">Patient ID</th>
                      <th className="py-3 px-3">Time</th>
                      <th className="py-3 px-3">Consultation Type</th>
                      <th className="py-3 px-3">Department</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3 text-center">Action</th>
                      <th className="py-3 px-2 text-right"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100/80">
                    {filteredAppointments.map((apt) => {
                      const isWaiting = apt.status === 'Waiting';
                      const isInConsultation = apt.status === 'In Consultation' || apt.status === 'In-Room';
                      const isCompleted = apt.status === 'Completed';
                      const isCancelled = apt.status === 'Cancelled';

                      return (
                        <tr
                          key={apt.id}
                          className="hover:bg-[#F8FAFC]/80 transition-colors group"
                        >
                          {/* Patient Avatar + Name */}
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-2.5">
                              <img
                                src={apt.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80'}
                                alt={apt.patientName}
                                className="w-8 h-8 rounded-full object-cover border border-gray-200 shrink-0"
                              />
                              <span className="font-bold text-[#0F172A]">
                                {apt.patientName}
                              </span>
                            </div>
                          </td>

                          {/* Patient ID */}
                          <td className="py-3 px-3 font-medium text-[#64748B]">
                            {apt.tokenNumber || apt.uhid}
                          </td>

                          {/* Time */}
                          <td className="py-3 px-3 font-semibold text-[#0F172A]">
                            {apt.slotTime || apt.appointmentTime}
                          </td>

                          {/* Consultation Type */}
                          <td className="py-3 px-3 font-medium text-[#64748B]">
                            {apt.type}
                          </td>

                          {/* Department */}
                          <td className="py-3 px-3 font-medium text-[#64748B]">
                            {apt.department || 'General Medicine'}
                          </td>

                          {/* Status Pill */}
                          <td className="py-3 px-3">
                            {isWaiting && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-600 border border-amber-200/80">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                Waiting
                              </span>
                            )}
                            {isInConsultation && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-[#1E6BFF] border border-blue-200/80">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#1E6BFF] animate-pulse" />
                                In Consultation
                              </span>
                            )}
                            {isCompleted && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-[#10B981] border border-emerald-200/80">
                                Completed
                              </span>
                            )}
                            {isCancelled && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-600 border border-rose-200/80">
                                Cancelled
                              </span>
                            )}
                          </td>

                          {/* Action Button */}
                          <td className="py-3 px-3 text-center">
                            {isWaiting || isInConsultation ? (
                              <button
                                onClick={() => startConsultationForPatient(apt.patientId)}
                                className="inline-flex items-center gap-1 px-3.5 py-1.5 bg-[#1E6BFF] hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
                              >
                                <span>Start Consultation</span>
                                <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                            ) : (
                              <button
                                onClick={() => setSelectedAppointmentForDetails(apt)}
                                className="inline-flex items-center px-3.5 py-1.5 bg-white hover:bg-gray-50 border border-[#E2E8F0] text-[#1E6BFF] rounded-xl text-xs font-bold transition-all shadow-2xs cursor-pointer"
                              >
                                View Details
                              </button>
                            )}
                          </td>

                          {/* 3 Dots Menu */}
                          <td className="py-3 px-2 text-right">
                            <button
                              onClick={() => setSelectedAppointmentForDetails(apt)}
                              className="p-1 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recent Patients Section */}
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-[#0F172A]">
                  Recent Patients
                </h3>
                <button
                  onClick={() => handleTabChange('emr')}
                  className="text-xs font-bold text-[#1E6BFF] hover:text-blue-800 flex items-center gap-1 cursor-pointer"
                >
                  <span>View All</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* 3 Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {recentPatients.map((patient) => (
                  <div
                    key={patient.id}
                    onClick={() => startConsultationForPatient(patient.id)}
                    className="bg-white rounded-2xl p-4 border border-[#E5EDF6] hover:border-[#1E6BFF]/40 shadow-[0_4px_20px_rgba(0,0,0,0.02)] hover:shadow-md transition-all cursor-pointer flex items-center justify-between gap-3 group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative shrink-0">
                        <img
                          src={patient.avatar}
                          alt={patient.name}
                          className="w-11 h-11 rounded-full object-cover border border-gray-200"
                        />
                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#10B981] border-2 border-white" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-extrabold text-xs text-[#0F172A] truncate group-hover:text-[#1E6BFF] transition-colors">
                          {patient.name}
                        </h4>
                        <p className="text-[11px] text-[#64748B] font-medium">
                          {patient.uhid} • {patient.age} yrs • {patient.gender}
                        </p>
                        <p className="text-[11px] text-[#1E6BFF] font-semibold mt-0.5">
                          {patient.type} • {patient.time}
                        </p>
                        <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-[#EFF6FF] text-[#1E6BFF] text-[10px] font-bold">
                          {patient.department}
                        </span>
                      </div>
                    </div>

                    <button className="w-7 h-7 rounded-full bg-blue-50 text-[#1E6BFF] group-hover:bg-[#1E6BFF] group-hover:text-white flex items-center justify-center transition-all shrink-0">
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column (4 cols): Promotional Banner, Quick Actions, Donut Chart, Quote */}
          <div className="xl:col-span-4 space-y-6">
            {/* Promotional Banner Card: "Your Health Our Priority" */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#BAE6FD]/40 via-[#E0F2FE] to-[#D1FAE5]/40 border border-[#BAE6FD]/70 p-6 shadow-xs">
              <div className="relative z-10 max-w-[65%] space-y-3">
                <div className="w-8 h-8 rounded-full bg-[#10B981] text-white flex items-center justify-center shadow-sm">
                  <Heart className="w-4 h-4 fill-current" />
                </div>
                <div>
                  <h3 className="text-base font-black text-[#0F172A] leading-tight">
                    Your Health Our Priority
                  </h3>
                  <p className="text-xs text-[#64748B] font-medium mt-1 leading-relaxed">
                    Advanced care. Better outcomes. Together.
                  </p>
                </div>
                <button
                  onClick={() => handleTabChange('reports')}
                  className="px-3.5 py-1.5 bg-white hover:bg-gray-50 text-[#0F172A] text-xs font-bold rounded-full shadow-xs border border-gray-200/80 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <span>View Patient Insights</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* 3D Doctor Illustration in Right Corner */}
              <div className="absolute right-0 bottom-0 w-36 sm:w-40 pointer-events-none select-none">
                <img
                  src={doctorBannerImg}
                  alt="Doctor Illustration"
                  className="w-full h-auto object-contain drop-shadow-md"
                />
              </div>
            </div>

            {/* Quick Actions Card */}
            <div className="bg-white rounded-3xl p-5 border border-[#E5EDF6] shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-3">
              <h3 className="text-sm font-extrabold text-[#0F172A] px-1">
                Quick Actions
              </h3>

              <div className="space-y-1.5">
                {/* Action 1: Add New Patient */}
                <button
                  onClick={() => {
                    handleTabChange('consultation');
                    addToast('Ready to register new patient for consultation.', 'info');
                  }}
                  className="w-full flex items-center justify-between p-2.5 rounded-2xl hover:bg-[#F8FAFC] transition-colors group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#EEF4FF] text-[#1E6BFF] flex items-center justify-center shadow-xs">
                      <UserPlus className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold text-[#0F172A] group-hover:text-[#1E6BFF] transition-colors">
                      Add New Patient
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-[#1E6BFF] transition-colors" />
                </button>

                {/* Action 2: Create Prescription */}
                <button
                  onClick={() => setIsPrescriptionModalOpen(true)}
                  className="w-full flex items-center justify-between p-2.5 rounded-2xl hover:bg-[#F8FAFC] transition-colors group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center shadow-xs">
                      <FileText className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold text-[#0F172A] group-hover:text-[#0284C7] transition-colors">
                      Create Prescription
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-[#0284C7] transition-colors" />
                </button>

                {/* Action 3: Order Lab Test */}
                <button
                  onClick={() => setIsLabOrderModalOpen(true)}
                  className="w-full flex items-center justify-between p-2.5 rounded-2xl hover:bg-[#F8FAFC] transition-colors group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#F3EEFF] text-[#7C3AED] flex items-center justify-center shadow-xs">
                      <TestTube2 className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold text-[#0F172A] group-hover:text-[#7C3AED] transition-colors">
                      Order Lab Test
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-[#7C3AED] transition-colors" />
                </button>

                {/* Action 4: Request Radiology */}
                <button
                  onClick={() => {
                    handleTabChange('emr');
                    addToast('Radiology orders & imaging viewer opened.', 'info');
                  }}
                  className="w-full flex items-center justify-between p-2.5 rounded-2xl hover:bg-[#F8FAFC] transition-colors group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center shadow-xs">
                      <ImageIcon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold text-[#0F172A] group-hover:text-[#4F46E5] transition-colors">
                      Request Radiology
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-[#4F46E5] transition-colors" />
                </button>

                {/* Action 5: View Schedule */}
                <button
                  onClick={() => handleTabChange('schedule')}
                  className="w-full flex items-center justify-between p-2.5 rounded-2xl hover:bg-[#F8FAFC] transition-colors group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#EFF6FF] text-[#1E6BFF] flex items-center justify-center shadow-xs">
                      <CalendarDays className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold text-[#0F172A] group-hover:text-[#1E6BFF] transition-colors">
                      View Schedule
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-[#1E6BFF] transition-colors" />
                </button>
              </div>
            </div>

            {/* Today's Overview Donut Chart Card */}
            <div className="bg-white rounded-3xl p-5 border border-[#E5EDF6] shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-4">
              <h3 className="text-sm font-extrabold text-[#0F172A]">
                Today's Overview
              </h3>

              <div className="flex items-center justify-between gap-4 pt-1">
                {/* Donut Chart with SVG */}
                <div className="relative w-32 h-32 flex items-center justify-center shrink-0">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                    {/* Background circle */}
                    <path
                      className="text-gray-100"
                      strokeWidth="3.8"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    {/* Completed arc: 18/29 = 62% */}
                    <path
                      className="text-[#10B981]"
                      strokeDasharray="62, 100"
                      strokeWidth="3.8"
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    {/* In Progress arc: 5/29 = 17% */}
                    <path
                      className="text-[#1E6BFF]"
                      strokeDasharray="17, 100"
                      strokeDashoffset="-63"
                      strokeWidth="3.8"
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    {/* Pending arc: 5/29 = 17% */}
                    <path
                      className="text-[#F59E0B]"
                      strokeDasharray="17, 100"
                      strokeDashoffset="-81"
                      strokeWidth="3.8"
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>

                  {/* Center Text */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-base font-black text-[#0F172A] tracking-tight">
                      12/24
                    </span>
                    <span className="text-[9px] font-semibold text-[#64748B]">
                      Appointments
                    </span>
                  </div>
                </div>

                {/* Legend matching screenshot */}
                <div className="space-y-2 text-xs flex-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                      <span className="text-[#64748B] font-medium">Completed</span>
                    </div>
                    <span className="font-bold text-[#0F172A]">18</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#1E6BFF]" />
                      <span className="text-[#64748B] font-medium">In Progress</span>
                    </div>
                    <span className="font-bold text-[#0F172A]">5</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
                      <span className="text-[#64748B] font-medium">Pending</span>
                    </div>
                    <span className="font-bold text-[#0F172A]">5</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#EF4444]" />
                      <span className="text-[#64748B] font-medium">Cancelled</span>
                    </div>
                    <span className="font-bold text-[#0F172A]">1</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Motivational Quote Card */}
            <div className="bg-white rounded-3xl p-5 border border-[#E5EDF6] shadow-[0_4px_20px_rgba(0,0,0,0.02)] flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center shrink-0 shadow-2xs">
                <Heart className="w-5 h-5 fill-current" />
              </div>
              <div className="space-y-1">
                <p className="text-xs text-[#475569] font-medium italic leading-relaxed">
                  "Small steps in patient care lead to big changes in lives."
                </p>
                <p className="text-[10px] font-bold text-[#94A3B8]">
                  — MediCare HMS
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Modal: View Details */}
        {selectedAppointmentForDetails && (
          <AppointmentDetailsModal
            appointment={selectedAppointmentForDetails}
            onClose={() => setSelectedAppointmentForDetails(null)}
            onReschedule={(apt) => {
              setSelectedAppointmentForDetails(null);
              setSelectedAppointmentForReschedule(apt);
            }}
          />
        )}

        {/* Modal: Reschedule */}
        {selectedAppointmentForReschedule && (
          <RescheduleModal
            appointment={selectedAppointmentForReschedule}
            onClose={() => setSelectedAppointmentForReschedule(null)}
          />
        )}

        {/* Modal: Prescription Creator */}
        {isPrescriptionModalOpen && (
          <PrescriptionFormModal
            onClose={() => setIsPrescriptionModalOpen(false)}
          />
        )}

        {/* Modal: Lab Order */}
        {isLabOrderModalOpen && (
          <LabOrderModal
            onClose={() => setIsLabOrderModalOpen(false)}
            onSave={(tests, priority, notes) => {
              addToast(`Diagnostic order placed for ${tests.length} test(s).`, 'success');
              setIsLabOrderModalOpen(false);
            }}
          />
        )}
      </div>
    );
  };

  return (
    <DoctorLayout>
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
        >
          {activeTab === 'dashboard' && renderDashboardOverview()}
          {activeTab === 'schedule' && <SchedulePage />}
          {activeTab === 'consultation' && <ConsultationPage />}
          {activeTab === 'prescriptions' && <PrescriptionsPage />}
          {activeTab === 'ipd' && <AdmittedPatientsPage />}
          {activeTab === 'emr' && <MedicalRecordsPage />}
          {activeTab === 'reports' && <ReportsPage />}
          {activeTab === 'profile' && <ProfilePage />}
        </motion.div>
      </AnimatePresence>
    </DoctorLayout>
  );
};

export default DoctorDashboard;