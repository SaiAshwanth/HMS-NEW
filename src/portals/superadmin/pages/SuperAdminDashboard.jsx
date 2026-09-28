
import React, { useState } from 'react';
import { 
  LayoutDashboard, Users, FileText, CreditCard, 
  Activity, Search, Bell, Calendar, 
  Clock, Plus, FilePlus, Receipt, FileBarChart, 
  ShieldCheck, Database, Mail, ChevronDown, LogOut
} from 'lucide-react';

// --- MOCK DATA ---
const recentPatients = [
  { id: 'HMS-2026-00010', name: 'Patient', ageGender: 'Male', date: 'Aug 26, 2026', status: 'Active' },
  { id: 'HMS-2026-00009', name: 'Patient', ageGender: 'Female', date: 'Aug 25, 2026', status: 'Active' },
  { id: 'HMS-2026-00008', name: 'Patient', ageGender: 'Female', date: 'Aug 19, 2026', status: 'Active' },
];

const systemStatus = [
  { service: 'Database', status: 'Operational', icon: Database },
  { service: 'Payment Gateway', status: 'Operational', icon: CreditCard },
  { service: 'Email Service', status: 'Operational', icon: Mail },
];

const recentActivity = [
  { log: 'LOGIN by System Administrator', time: '03:12 PM', type: 'system' },
  { log: 'USER LOGIN by System Administrator', time: '03:12 PM', type: 'user' },
  { log: 'LOGOUT by Dr. Techy', time: '03:11 PM', type: 'user' },
];

const sidebarMenus = [
  { title: 'Dashboard', icon: LayoutDashboard, active: true },
  { title: 'Queue', icon: Activity, active: false },
  { title: 'Patients', icon: Users, active: false },
  { title: 'Prescriptions', icon: FileText, active: false },
  { title: 'Billing', icon: Receipt, active: false },
  { title: 'Payments', icon: CreditCard, active: false, badge: '1' },
  { title: 'Reports', icon: FileBarChart, active: false },
  { title: 'Storage & Cleanup', icon: Database, active: false },
  { title: 'Staff', icon: Users, active: false },
  { title: 'Roles', icon: ShieldCheck, active: false },
  { title: 'Audit Logs', icon: FileText, active: false },
];

export default function SuperAdminDashboard() {
  const [currentDate] = useState(new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }));
  const [currentTime] = useState(new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }));
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  // Handle Logout Navigation
  const handleLogout = () => {
    // In a real app, you would clear auth tokens here (e.g., localStorage.removeItem('token'))
    window.location.href = '/'; 
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-800 text-sm">
      
      {/* SIDEBAR - Balanced width w-60 (240px) */}
      <aside className="w-60 bg-white border-r border-slate-200 flex flex-col hidden md:flex shrink-0">
        {/* Brand */}
        <div className="p-5 border-b border-slate-100 flex items-center gap-3">
          <div className="w-9 h-9 bg-teal-600 rounded-full flex items-center justify-center text-white font-bold text-base shadow-sm">
            LH
          </div>
          <div>
            <h1 className="font-bold text-[15px] text-slate-900 leading-tight">Lunar Hospitals</h1>
            <p className="text-[11px] text-teal-600 font-semibold tracking-wide mt-0.5">CARE BY EXPERTS</p>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto py-4 px-3">
          <p className="text-xs font-semibold text-slate-400 mb-3 px-2 uppercase tracking-wider">Main Menu</p>
          <nav className="space-y-1">
            {sidebarMenus.map((menu, idx) => (
              <a 
                key={idx} 
                href="#" 
                className={`flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors ${
                  menu.active 
                    ? 'bg-teal-50 text-teal-700 font-medium border-l-[3px] border-teal-600' 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border-l-[3px] border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <menu.icon size={18} className={menu.active ? 'text-teal-600' : 'text-slate-400'} />
                  <span className="text-sm">{menu.title}</span>
                </div>
                {menu.badge && (
                  <span className="bg-slate-100 text-slate-600 text-[11px] py-0.5 px-2 rounded-full font-medium">
                    {menu.badge}
                  </span>
                )}
              </a>
            ))}
          </nav>
        </div>

        {/* Sidebar Footer User */}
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

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        
        {/* HEADER */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-10">
          <div className="flex items-center gap-4 flex-1">
            <button className="text-slate-500 hover:text-slate-900 md:hidden">
               <LayoutDashboard size={20} />
            </button>
            <div className="relative w-full max-w-md hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search patients, invoices, prescriptions..." 
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-teal-500 focus:border-teal-500 transition-all"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center">
                <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px] text-slate-400 font-sans shadow-sm">Ctrl + K</kbd>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-5">
            <div className="hidden lg:flex items-center gap-4 text-sm text-slate-600 border-r border-slate-200 pr-5">
              <div className="flex items-center gap-1.5"><Calendar size={16} className="text-teal-600"/> {currentDate}</div>
              <div className="flex items-center gap-1.5"><Clock size={16} className="text-teal-600"/> {currentTime}</div>
            </div>
            <button className="relative text-slate-500 hover:text-teal-600 transition-colors">
              <Bell size={20} />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-teal-500 border-2 border-white rounded-full text-[9px] text-white flex items-center justify-center font-bold">4</span>
            </button>
            
            {/* User Profile with Logout Dropdown */}
            <div className="relative">
              <div 
                className="flex items-center gap-2.5 cursor-pointer p-1 rounded-md hover:bg-slate-50 transition-colors"
                onClick={() => setShowProfileMenu(!showProfileMenu)}
              >
                <div className="w-8 h-8 rounded-full bg-teal-700 text-white flex items-center justify-center font-semibold text-sm shadow-sm">SA</div>
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-semibold text-slate-900 leading-none">System Admin</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">Super Admin</p>
                </div>
                <ChevronDown size={16} className={`text-slate-400 ml-1 transition-transform duration-200 ${showProfileMenu ? 'rotate-180' : ''}`} />
              </div>

              {/* Dropdown Menu */}
              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-100 py-1 z-50">
                  <div className="px-4 py-3 border-b border-slate-100 mb-1">
                    <p className="text-sm font-semibold text-slate-900">System Administrator</p>
                    <p className="text-xs text-slate-500">admin@lunar.com</p>
                  </div>
                  <button 
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 hover:text-red-700 flex items-center gap-2 transition-colors"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* DASHBOARD CONTENT SCROLL AREA */}
        <div className="flex-1 overflow-y-auto p-5 lg:p-6" onClick={() => showProfileMenu && setShowProfileMenu(false)}>
          
          {/* Top Row Widgets */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
            
            {/* Appointments Chart */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 col-span-1 lg:col-span-1">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-base font-semibold text-slate-800">Appointments Overview</h3>
                <select className="text-xs border border-slate-200 rounded-md text-slate-600 bg-slate-50 px-2 py-1 outline-none">
                  <option>This Week</option>
                </select>
              </div>
              <div className="h-44 w-full bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-center flex-col relative overflow-hidden">
                <p className="text-slate-400 text-sm">Chart Placeholder</p>
                <div className="absolute bottom-0 w-full h-1/2 bg-gradient-to-t from-teal-50 to-transparent opacity-50"></div>
              </div>
            </div>

            {/* Revenue Chart */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 col-span-1 lg:col-span-1">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-base font-semibold text-slate-800">Revenue Overview</h3>
                <select className="text-xs border border-slate-200 rounded-md text-slate-600 bg-slate-50 px-2 py-1 outline-none">
                  <option>This Month</option>
                </select>
              </div>
              <div className="flex items-center gap-3 mb-4">
                <h2 className="text-2xl font-bold text-slate-900">₹7,000</h2>
                <span className="text-[11px] font-medium text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full">+16% vs last month</span>
              </div>
              <div className="h-32 w-full bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-center">
                 <p className="text-slate-400 text-sm">Bar Chart Placeholder</p>
              </div>
            </div>

            {/* Right Column (Status & Actions) */}
            <div className="flex flex-col gap-5 col-span-1 lg:col-span-1">
              
              {/* System Status */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">System Status</h3>
                <div className="space-y-3.5">
                  {systemStatus.map((sys, idx) => (
                    <div key={idx} className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-2 h-2 rounded-full bg-teal-500"></div>
                        <span className="text-sm text-slate-700">{sys.service}</span>
                      </div>
                      <span className="text-xs font-semibold text-teal-600">{sys.status}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex-1">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Quick Actions</h3>
                <div className="grid grid-cols-2 gap-3">
                  <button className="flex flex-col items-center justify-center p-3 rounded-lg border border-teal-100 bg-teal-50 hover:bg-teal-100/70 transition-colors group">
                    <Plus className="text-teal-600 mb-2 group-hover:scale-110 transition-transform" size={18}/>
                    <span className="text-xs font-medium text-teal-800">Add Patient</span>
                  </button>
                  <button className="flex flex-col items-center justify-center p-3 rounded-lg border border-slate-100 hover:border-teal-200 hover:bg-slate-50 transition-colors">
                    <FilePlus className="text-blue-500 mb-2" size={18}/>
                    <span className="text-xs font-medium text-slate-700">New Presc.</span>
                  </button>
                  <button className="flex flex-col items-center justify-center p-3 rounded-lg border border-slate-100 hover:border-teal-200 hover:bg-slate-50 transition-colors">
                    <Receipt className="text-amber-500 mb-2" size={18}/>
                    <span className="text-xs font-medium text-slate-700">Create Invoice</span>
                  </button>
                  <button className="flex flex-col items-center justify-center p-3 rounded-lg border border-slate-100 hover:border-teal-200 hover:bg-slate-50 transition-colors">
                    <FileBarChart className="text-emerald-500 mb-2" size={18}/>
                    <span className="text-xs font-medium text-slate-700">Gen. Report</span>
                  </button>
                </div>
              </div>

            </div>
          </div>

          {/* Bottom Row Tables */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            
            {/* Recent Patients Table */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 col-span-1 lg:col-span-2">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-base font-semibold text-slate-800">Recent Patients</h3>
                <button className="text-xs font-medium text-teal-600 hover:text-teal-700">View All</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="text-slate-400 border-b border-slate-100 text-xs uppercase tracking-wider">
                      <th className="pb-3 font-semibold">Patient</th>
                      <th className="pb-3 font-semibold">ID</th>
                      <th className="pb-3 font-semibold">Age/Gender</th>
                      <th className="pb-3 font-semibold">Reg. Date</th>
                      <th className="pb-3 font-semibold">Status</th>
                      <th className="pb-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentPatients.map((patient, idx) => (
                      <tr key={idx} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                        <td className="py-3 font-medium text-slate-900">{patient.name}</td>
                        <td className="py-3 text-teal-600 font-medium">{patient.id}</td>
                        <td className="py-3 text-slate-500">{patient.ageGender}</td>
                        <td className="py-3 text-slate-500">{patient.date}</td>
                        <td className="py-3">
                          <span className="bg-emerald-50 text-emerald-600 px-2 py-1 rounded text-[11px] font-medium border border-emerald-100">
                            {patient.status}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <button className="text-teal-600 font-medium text-xs hover:underline">View</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 col-span-1">
               <div className="flex justify-between items-center mb-4">
                <h3 className="text-base font-semibold text-slate-800">Recent Activity</h3>
                <button className="text-xs font-medium text-teal-600 hover:text-teal-700">Live Audit Log</button>
              </div>
              <div className="space-y-4">
                {recentActivity.map((act, idx) => (
                  <div key={idx} className="flex gap-3 items-start">
                    <div className="w-7 h-7 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0 mt-0.5">
                      <Activity size={14} className="text-teal-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-800 leading-snug">{act.log}</p>
                      <p className="text-xs text-slate-400 mt-1">{act.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}