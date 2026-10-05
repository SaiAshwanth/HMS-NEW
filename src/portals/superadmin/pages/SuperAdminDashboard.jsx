import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import DashboardOverview from '../components/DashboardOverview';
import ModulePlaceholder from '../components/ModulePlaceholder';
import PatientRegister from '../../patient/components/PatientRegister';
import { PatientProvider } from '../../patient/context/PatientContext';

export default function SuperAdminDashboard() {
  // State to manage which module is currently visible
  const [activeModule, setActiveModule] = useState('dashboard');
  const [showRegisterModal, setShowRegisterModal] = useState(false);

  // Function to conditionally render the main content area
  const renderContent = () => {
    switch (activeModule) {
      case 'dashboard':
        return <DashboardOverview onOpenPatientRegister={() => setShowRegisterModal(true)} />;
      // Fallback for all other sidebar items
      default:
        return <ModulePlaceholder title={activeModule} />;
    }
  };

  return (
    <PatientProvider>
      <div className="flex h-screen bg-slate-50 font-sans text-slate-800 text-sm relative">
        <Sidebar activeModule={activeModule} setActiveModule={setActiveModule} />

        <main className="flex-1 flex flex-col h-screen overflow-hidden">
          <Header />

          {/* Dynamic Content Area */}
          <div className="flex-1 overflow-y-auto p-5 lg:p-6">
            {renderContent()}
          </div>
        </main>

        {/* Patient Registration Modal */}
        {showRegisterModal && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
            <div className="w-full max-w-4xl max-h-[90vh]">
              <PatientRegister onClose={() => setShowRegisterModal(false)} />
            </div>
          </div>
        )}
      </div>
    </PatientProvider>
  );
}
