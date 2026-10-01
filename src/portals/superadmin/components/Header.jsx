import React, { useState } from 'react';
import { Search, Bell, Calendar, Clock, ChevronDown, LogOut, LayoutDashboard } from 'lucide-react';

export default function Header() {
  const [currentDate] = useState(new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }));
  const [currentTime] = useState(new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }));
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const handleLogout = () => {
    window.location.href = '/'; 
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-10 relative">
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
  );
}