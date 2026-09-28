import React from 'react';
import { 
  LayoutDashboard, Activity, Users, FileText, 
  Receipt, CreditCard, FileBarChart, Database, 
  ShieldCheck 
} from 'lucide-react';

const sidebarMenus = [
  { id: 'dashboard', title: 'Dashboard', icon: LayoutDashboard },
  { id: 'queue', title: 'Queue', icon: Activity },
  { id: 'patients', title: 'Patients', icon: Users },
  { id: 'prescriptions', title: 'Prescriptions', icon: FileText },
  { id: 'billing', title: 'Billing', icon: Receipt },
  { id: 'payments', title: 'Payments', icon: CreditCard, badge: '1' },
  { id: 'reports', title: 'Reports', icon: FileBarChart },
  { id: 'storage', title: 'Storage & Cleanup', icon: Database },
  { id: 'staff', title: 'Staff', icon: Users },
  { id: 'roles', title: 'Roles', icon: ShieldCheck },
  { id: 'audit', title: 'Audit Logs', icon: FileText },
];

export default function Sidebar({ activeModule, setActiveModule }) {
  return (
    <aside className="w-60 bg-white border-r border-slate-200 flex flex-col hidden md:flex shrink-0">
      <div className="p-5 border-b border-slate-100 flex items-center gap-3">
        <div className="w-9 h-9 bg-teal-600 rounded-full flex items-center justify-center text-white font-bold text-base shadow-sm">
          LH
        </div>
        <div>
          <h1 className="font-bold text-[15px] text-slate-900 leading-tight">Lunar Hospitals</h1>
          <p className="text-[11px] text-teal-600 font-semibold tracking-wide mt-0.5">CARE BY EXPERTS</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-4 px-3">
        <p className="text-xs font-semibold text-slate-400 mb-3 px-2 uppercase tracking-wider">Main Menu</p>
        <nav className="space-y-1">
          {sidebarMenus.map((menu) => {
            const isActive = activeModule === menu.id;
            return (
              <button 
                key={menu.id} 
                onClick={() => setActiveModule(menu.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors ${
                  isActive 
                    ? 'bg-teal-50 text-teal-700 font-medium border-l-[3px] border-teal-600' 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border-l-[3px] border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <menu.icon size={18} className={isActive ? 'text-teal-600' : 'text-slate-400'} />
                  <span className="text-sm">{menu.title}</span>
                </div>
                {menu.badge && (
                  <span className="bg-slate-100 text-slate-600 text-[11px] py-0.5 px-2 rounded-full font-medium">
                    {menu.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-200 bg-slate-50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-teal-700 text-white flex items-center justify-center font-semibold text-sm shrink-0">
            SA
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-semibold text-slate-900 truncate">System Admin</p>
            <p className="text-xs text-slate-500 truncate">admin@lunar.com</p>
          </div>
        </div>
      </div>
    </aside>
  );
}