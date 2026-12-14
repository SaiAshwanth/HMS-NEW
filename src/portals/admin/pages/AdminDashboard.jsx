import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminProvider, useAdmin } from '../context/AdminContext';
import { AdminSidebar } from '../components/AdminSidebar';
import { AdminHeader } from '../components/AdminHeader';
import { AdminDashboardOverview } from '../components/AdminDashboardOverview';
import { AdminPatientsView } from '../components/AdminPatientsView';
import { AdminDoctorsView } from '../components/AdminDoctorsView';
import { AdminPharmacistsView } from '../components/AdminPharmacistsView';
import { AdminAppointmentsView } from '../components/AdminAppointmentsView';
import { AdminBillingView } from '../components/AdminBillingView';
import { AdminPharmacyView } from '../components/AdminPharmacyView';
import { AdminLaboratoryView } from '../components/AdminLaboratoryView';
import { AdminRadiologyView } from '../components/AdminRadiologyView';
import {
  AdminEmergencyView,
  AdminOperationTheatreView,
  AdminBloodBankView,
  AdminInsuranceView,
  AdminHRView,
  AdminAmbulanceView,
  AdminAssetsView,
  AdminHelpdeskView,
  AdminHousekeepingView,
  AdminDocumentsView,
  AdminNursingView,
  AdminDischargeView,
  AdminMortuaryView,
  AdminPayrollView,
} from '../components/AdminStaticModules';
import { AdminInventoryView } from '../components/AdminInventoryView';
import { AdminReportsView } from '../components/AdminReportsView';
import { AdminSettingsView } from '../components/AdminSettingsView';
import { AdminPatientDetailModal } from '../components/AdminPatientDetailModal';
import { AdminDoctorDetailModal } from '../components/AdminDoctorDetailModal';
import { AdminPharmacistDetailModal } from '../components/AdminPharmacistDetailModal';
import { AdminRegistrationModals } from '../components/AdminRegistrationModals';
// Admin Book Appointment popup (POST /admin/appointments)
import { AdminBookAppointmentModal } from '../components/AdminBookAppointmentModal';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

const AdminDashboardContent = () => {
  const { activeModule, toast, dismissToast } = useAdmin();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Guard: Admin is strictly restricted to Admin portal and authenticated session
  useEffect(() => {
    const token = sessionStorage.getItem('authToken');
    const raw = sessionStorage.getItem('authUser');
    let userRole = null;
    try {
      userRole = raw ? JSON.parse(raw)?.role : null;
    } catch {}

    if (!token) {
      navigate('/login', { replace: true });
    } else if (userRole && userRole !== 'admin') {
      const target =
        userRole === 'super_admin' || userRole === 'superadmin'
          ? '/portal/super_admin'
          : `/portal/${userRole}`;
      navigate(target, { replace: true });
    }
  }, [navigate]);

  const renderActiveModule = () => {
    switch (activeModule) {
      case 'dashboard':
        return <AdminDashboardOverview />;
      case 'patients':
        return <AdminPatientsView />;
      case 'doctors':
        return <AdminDoctorsView />;
      case 'pharmacists':
        return <AdminPharmacistsView />;
      case 'appointments':
        return <AdminAppointmentsView />;
      case 'billing':
        return <AdminBillingView />;
      case 'pharmacy':
        return <AdminPharmacyView />;
      case 'laboratory':
        return <AdminLaboratoryView />;
      case 'radiology':
        return <AdminRadiologyView />;
      case 'emergency':
        return <AdminEmergencyView />;
      case 'operation-theatre':
        return <AdminOperationTheatreView />;
      case 'nursing':
        return <AdminNursingView />;
      case 'discharge':
        return <AdminDischargeView />;
      case 'blood-bank':
        return <AdminBloodBankView />;
      case 'insurance':
        return <AdminInsuranceView />;
      case 'hr':
        return <AdminHRView />;
      case 'payroll':
        return <AdminPayrollView />;
      case 'ambulance':
        return <AdminAmbulanceView />;
      case 'assets':
        return <AdminAssetsView />;
      case 'helpdesk':
        return <AdminHelpdeskView />;
      case 'housekeeping':
        return <AdminHousekeepingView />;
      case 'mortuary':
        return <AdminMortuaryView />;
      case 'documents':
        return <AdminDocumentsView />;
      case 'inventory':
        return <AdminInventoryView />;
      case 'reports':
        return <AdminReportsView />;
      case 'settings':
        return <AdminSettingsView />;
      default:
        return <AdminDashboardOverview />;
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-100 text-slate-900">
      {/* Admin Navigation Sidebar */}
      <AdminSidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      {/* Main Workspace Canvas Frame */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Top Header */}
        <AdminHeader setMobileOpen={setMobileOpen} />

        {/* Scrollable Viewport Canvas */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-6 w-full min-w-0">
            {renderActiveModule()}
          </div>
        </main>
      </div>

      {/* Detail Dossier Modals */}
      <AdminPatientDetailModal />
      <AdminDoctorDetailModal />
      <AdminPharmacistDetailModal />
      <AdminRegistrationModals />
      <AdminBookAppointmentModal />

      {/* Toast Alert Feedback */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 animate-in fade-in slide-in-from-bottom-5 duration-200">
          <div className="flex items-start gap-3 p-4 bg-slate-900 text-white rounded-xl shadow-2xl border border-slate-800 max-w-md">
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            ) : toast.type === 'warning' ? (
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            ) : (
              <Info className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
            )}
            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-bold text-white">{toast.title}</h4>
              <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">{toast.message}</p>
            </div>
            <button
              onClick={dismissToast}
              className="p-1 text-slate-400 hover:text-white rounded-md transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const AdminDashboard = () => {
  return (
    <AdminProvider>
      <AdminDashboardContent />
    </AdminProvider>
  );
};

export default AdminDashboard;