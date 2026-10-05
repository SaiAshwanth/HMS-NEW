import React from 'react';
import { Plus, FilePlus, Receipt, FileBarChart, Activity, Database, CreditCard, Mail } from 'lucide-react';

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

export default function DashboardOverview({ onOpenPatientRegister }) {
  return (
    <div className="space-y-5">
      {/* Top Row Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-base font-semibold text-slate-800">Appointments Overview</h3>
            <select className="text-xs border border-slate-200 rounded-md text-slate-600 bg-slate-50 px-2 py-1 outline-none">
              <option>This Week</option>
            </select>
          </div>
          <div className="h-44 w-full bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-center flex-col relative overflow-hidden">
            <p className="text-slate-400 text-sm">Chart Placeholder</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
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

        <div className="flex flex-col gap-5">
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

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex-1">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={onOpenPatientRegister}
                className="flex flex-col items-center justify-center p-3 rounded-lg border border-teal-100 bg-teal-50 hover:bg-teal-100/70 transition-colors cursor-pointer"
              >
                <Plus className="text-teal-600 mb-2" size={18}/>
                <span className="text-xs font-medium text-teal-800">Add Patient</span>
              </button>
              <button className="flex flex-col items-center justify-center p-3 rounded-lg border border-slate-100 hover:border-teal-200 hover:bg-slate-50 transition-colors">
                <FilePlus className="text-blue-500 mb-2" size={18}/>
                <span className="text-xs font-medium text-slate-700">New Presc.</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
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
                  <th className="pb-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentPatients.map((patient, idx) => (
                  <tr key={idx} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 font-medium text-slate-900">{patient.name}</td>
                    <td className="py-3 text-teal-600 font-medium">{patient.id}</td>
                    <td className="py-3">
                      <span className="bg-emerald-50 text-emerald-600 px-2 py-1 rounded text-[11px] font-medium border border-emerald-100">
                        {patient.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 col-span-1">
           <div className="flex justify-between items-center mb-4">
            <h3 className="text-base font-semibold text-slate-800">Recent Activity</h3>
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
  );
}