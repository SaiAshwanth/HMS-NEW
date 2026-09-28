import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import DashboardOverview from '../components/DashboardOverview';
import ModulePlaceholder from '../components/ModulePlaceholder';

export default function SuperAdminDashboard() {
  // State to manage which module is currently visible
  const [activeModule, setActiveModule] = useState('dashboard');

  // Function to conditionally render the main content area
  const renderContent = () => {
    switch (activeModule) {
      case 'dashboard':
        // return <DashboardOverview />;
      // Fallback for all other sidebar items
      default:
        return <ModulePlaceholder title={activeModule} />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-800 text-sm">
      {/* <Sidebar activeModule={activeModule} setActiveModule={setActiveModule} /> */}
      
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* <Header /> */}
        
        {/* Dynamic Content Area */}
        <div className="flex-1 overflow-y-auto p-5 lg:p-6">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
