import React, { useState } from 'react';
import { DoctorSidebar } from './DoctorSidebar';
import { DoctorHeader } from './DoctorHeader';
import { NotificationDrawer } from '../notifications/NotificationDrawer';
import { ToastContainer } from '../common/Toast';
import { useDoctorStore } from '../../stores/useDoctorStore';
import { AlertTriangle, ArrowRight, X } from 'lucide-react';

export const DoctorLayout = ({ children }) => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [dismissEmergencyBanner, setDismissEmergencyBanner] = useState(false);
  const { notifications, startConsultationForPatient } = useDoctorStore();

  const criticalEmergency = notifications.find(
    (n) => !n.read && n.priority === 'critical' && n.type === 'emergency'
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex font-sans text-slate-900 antialiased overflow-x-hidden relative selection:bg-teal-600 selection:text-white [background-image:radial-gradient(#E2E8F0_1px,transparent_1px)] [background-size:24px_24px]">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block w-64 shrink-0 h-screen sticky top-0 z-40 border-r border-slate-200/80 bg-white">
        <DoctorSidebar />
      </div>

      {/* Mobile Sidebar Overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={() => setIsMobileOpen(false)}
            className="fixed inset-0 bg-gray-900/50 backdrop-blur-xs"
          />
          <div className="relative w-72 max-w-[80vw] h-full bg-white z-10 shadow-2xl">
            <DoctorSidebar
              isMobileOpen={isMobileOpen}
              setIsMobileOpen={setIsMobileOpen}
            />
          </div>
        </div>
      )}

      {/* Main Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Critical Emergency Banner (if active) */}
        {criticalEmergency && !dismissEmergencyBanner && (
          <div className="bg-rose-600 text-white px-4 py-2 text-xs font-bold flex items-center justify-between shadow-md animate-pulse">
            <div className="flex items-center gap-2 truncate">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span className="truncate">{criticalEmergency.title} — {criticalEmergency.message}</span>
            </div>
            <div className="flex items-center gap-3 shrink-0 ml-2">
              {criticalEmergency.patientId && (
                <button
                  onClick={() => startConsultationForPatient(criticalEmergency.patientId)}
                  className="bg-white text-rose-700 hover:bg-rose-50 px-2.5 py-1 rounded-lg font-black text-[11px] uppercase tracking-wider flex items-center gap-1"
                >
                  <span>Attend Now</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              )}
              <button
                onClick={() => setDismissEmergencyBanner(true)}
                className="text-white/80 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Global Top Header */}
        <DoctorHeader onMobileMenuToggle={() => setIsMobileOpen(!isMobileOpen)} />

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Slide-out Notification Drawer */}
      <NotificationDrawer />

      {/* Global In-Portal Toasts */}
      <ToastContainer />
    </div>
  );
};
