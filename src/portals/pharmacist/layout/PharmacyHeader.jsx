import React, { useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Menu, Search, Bell, HelpCircle, ChevronDown, LogOut, User, Settings, Pill, FileText } from 'lucide-react';
import { PHARMACY_NAV, isNavActive } from '../constants/pharmacyNav';
import { usePharmacyStore } from '../store/pharmacyStore';
import { useClickOutside } from '../hooks/useClickOutside';
import { timeAgo } from '../utils/date';
import { StatusBadge, Button } from '../components/PharmacyUI';
import { Modal } from '../components/Overlay';
import { cn } from '../../../utils/cn';

const FLAT_NAV = PHARMACY_NAV.flatMap((s) => s.items);

function usePageTitle() {
  const { pathname } = useLocation();
  return useMemo(() => {
    const match = FLAT_NAV.find((item) => isNavActive(item, pathname));
    return match?.label || 'Dashboard';
  }, [pathname]);
}

export const PharmacyHeader = ({ onOpenMenu }) => {
  const title = usePageTitle();
  const navigate = useNavigate();
  const medicines = usePharmacyStore((s) => s.medicines);
  const prescriptions = usePharmacyStore((s) => s.prescriptions);
  const notifications = usePharmacyStore((s) => s.notifications);
  const markAllNotificationsRead = usePharmacyStore((s) => s.markAllNotificationsRead);
  const markNotificationRead = usePharmacyStore((s) => s.markNotificationRead);

  const [query, setQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const searchRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);
  useClickOutside(searchRef, () => setQuery(''), query.length > 0);
  useClickOutside(notifRef, () => setNotifOpen(false), notifOpen);
  useClickOutside(profileRef, () => setProfileOpen(false), profileOpen);

  const results = useMemo(() => {
    if (!query.trim()) return { medicines: [], prescriptions: [] };
    const q = query.toLowerCase();
    return {
      medicines: medicines.filter((m) => m.name.toLowerCase().includes(q)).slice(0, 4),
      prescriptions: prescriptions.filter((p) => p.id.toLowerCase().includes(q) || p.patientName.toLowerCase().includes(q)).slice(0, 4),
    };
  }, [query, medicines, prescriptions]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="flex items-center gap-3 px-4 sm:px-6 h-16">
        <button onClick={onOpenMenu} aria-label="Open menu" className="lg:hidden w-9 h-9 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 shrink-0">
          <Menu className="w-5 h-5" />
        </button>

        <h1 className="text-base sm:text-lg font-bold text-slate-900 shrink-0 hidden sm:block">{title}</h1>

        <div ref={searchRef} className="relative flex-1 max-w-md ml-auto sm:ml-4">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search medicines, prescriptions..."
            aria-label="Global pharmacy search"
            className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:bg-white transition-colors"
          />
          {query.trim() && (
            <div className="pp-menu-in absolute mt-2 left-0 right-0 bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden max-h-80 overflow-y-auto">
              {results.medicines.length === 0 && results.prescriptions.length === 0 && <div className="px-4 py-4 text-sm text-slate-400">No matches found.</div>}
              {results.medicines.length > 0 && (
                <div className="py-1.5">
                  <div className="px-4 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-400">Medicines</div>
                  {results.medicines.map((m) => (
                    <button key={m.id} onClick={() => { navigate('/portal/pharmacist/inventory', { state: { focusId: m.id } }); setQuery(''); }} className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-left hover:bg-slate-50">
                      <Pill className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                      <span className="text-slate-700">{m.name}</span>
                    </button>
                  ))}
                </div>
              )}
              {results.prescriptions.length > 0 && (
                <div className="py-1.5 border-t border-slate-100">
                  <div className="px-4 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-400">Prescriptions</div>
                  {results.prescriptions.map((p) => (
                    <button key={p.id} onClick={() => { navigate('/portal/pharmacist/prescriptions', { state: { focusId: p.id } }); setQuery(''); }} className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-left hover:bg-slate-50">
                      <FileText className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                      <span className="text-slate-700">{p.id} — {p.patientName}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <Link to="/portal/pharmacist/help" aria-label="Help and support" className="w-9 h-9 rounded-lg items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-teal-700 hidden sm:flex shrink-0">
          <HelpCircle className="w-[18px] h-[18px]" />
        </Link>

        <div ref={notifRef} className="relative shrink-0">
          <button onClick={() => setNotifOpen((v) => !v)} aria-label="Notifications" className="relative w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-teal-700">
            <Bell className="w-[18px] h-[18px]" />
            {unreadCount > 0 && <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center">{unreadCount}</span>}
          </button>
          {notifOpen && (
            <div className="pp-menu-in absolute right-0 mt-2 w-80 bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
                <span className="text-sm font-bold text-slate-800">Notifications</span>
                <button onClick={markAllNotificationsRead} className="text-xs font-medium text-teal-700 hover:underline">Mark all read</button>
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {notifications.slice(0, 6).map((n) => (
                  <button key={n.id} onClick={() => { markNotificationRead(n.id); setNotifOpen(false); if (n.to) navigate(n.to); }} className={cn('w-full text-left px-4 py-3 flex gap-2.5 hover:bg-slate-50', !n.read && 'bg-teal-50/40')}>
                    <span className={cn('w-1.5 h-1.5 rounded-full mt-1.5 shrink-0', !n.read ? 'bg-teal-500' : 'bg-transparent')} />
                    <div>
                      <p className="text-xs text-slate-700 leading-snug">{n.message}</p>
                      <p className="text-[10px] text-slate-400 mt-1">{timeAgo(n.timestamp)}</p>
                    </div>
                  </button>
                ))}
              </div>
              <Link to="/portal/pharmacist/notifications" onClick={() => setNotifOpen(false)} className="block text-center text-xs font-semibold text-teal-700 py-2.5 border-t border-slate-100 hover:bg-slate-50">View all notifications</Link>
            </div>
          )}
        </div>

        <div ref={profileRef} className="relative pl-2 shrink-0 border-l border-slate-200 ml-1">
          <button onClick={() => setProfileOpen((v) => !v)} className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-lg hover:bg-slate-100">
            <span className="w-8 h-8 rounded-full bg-teal-800 text-white text-xs font-bold flex items-center justify-center shrink-0">KM</span>
            <span className="hidden md:block text-left">
              <div className="text-xs font-bold text-slate-800 leading-tight">Koushik Maddi</div>
              <div className="text-[10px] text-slate-500 leading-tight">Pharmacist · Main Pharmacy</div>
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden md:block" />
          </button>
          {profileOpen && (
            <div className="pp-menu-in absolute right-0 mt-2 w-56 bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden py-1.5">
              <div className="px-4 py-2 border-b border-slate-100 mb-1">
                <div className="text-sm font-bold text-slate-800">Koushik Maddi</div>
                <div className="text-[11px] text-slate-500">princemanchilikyd@gmail.com</div>
                <div className="mt-1.5"><StatusBadge status="Active" /></div>
              </div>
              <button onClick={() => { setProfileOpen(false); setSettingsOpen(true); }} className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50">
                <Settings className="w-4 h-4" /> Settings
              </button>
              <button onClick={() => { setProfileOpen(false); navigate('/'); }} className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50">
                <User className="w-4 h-4" /> Back to Main Site
              </button>
              <button onClick={() => { setProfileOpen(false); sessionStorage.removeItem('authToken'); sessionStorage.removeItem('refreshToken'); navigate('/login', { replace: true }); }} className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50">
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>

      <Modal open={settingsOpen} onClose={() => setSettingsOpen(false)} title="Pharmacist Settings" size="sm" footer={<Button onClick={() => setSettingsOpen(false)}>Done</Button>}>
        <div className="space-y-4 text-sm">
          <div>
            <div className="text-[11px] uppercase tracking-wide text-slate-400 font-semibold mb-0.5">Name</div>
            <div className="text-slate-800 font-medium">Koushik Maddi</div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wide text-slate-400 font-semibold mb-0.5">Role</div>
            <div className="text-slate-800 font-medium">Pharmacist</div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wide text-slate-400 font-semibold mb-0.5">Pharmacy</div>
            <div className="text-slate-800 font-medium">Main Pharmacy · Ground Floor</div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wide text-slate-400 font-semibold mb-0.5">Email</div>
            <div className="text-slate-800 font-medium">princemanchilikyd@gmail.com</div>
          </div>
        </div>
      </Modal>
    </header>
  );
};
