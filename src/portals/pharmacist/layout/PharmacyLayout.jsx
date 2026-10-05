import React, { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar, MobileSidebar } from './Sidebar';
import { PharmacyHeader } from './PharmacyHeader';
import { usePharmacyStore } from '../store/pharmacyStore';

export const PharmacyLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const finishLoading = usePharmacyStore((s) => s.finishLoading);
  const location = useLocation();

  useEffect(() => {
    const t = setTimeout(finishLoading, 450);
    return () => clearTimeout(t);
  }, [finishLoading]);

  return (
    <div className="pharmacy-portal min-h-screen bg-[#F8FAF9] text-slate-900 flex">
      <Sidebar />
      <MobileSidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="flex-1 min-w-0 flex flex-col">
        <PharmacyHeader onOpenMenu={() => setMobileOpen(true)} />
        <main className="flex-1 min-w-0 px-4 sm:px-6 py-6 max-w-[1600px] w-full mx-auto overflow-x-hidden">
          {/* Keying by pathname remounts this wrapper on every navigation,
              which restarts the pp-page-in animation — gives every
              pharmacist page the same subtle transition from one place. */}
          <div key={location.pathname} className="pp-page-transition">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
