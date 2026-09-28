import React from 'react';
import { Settings } from 'lucide-react';

export default function ModulePlaceholder({ title }) {
  return (
    <div className="h-full flex flex-col">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 capitalize">{title} Management</h2>
          <p className="text-sm text-slate-500 mt-1">Manage and view data for the {title} module.</p>
        </div>
        <button className="flex items-center gap-2 bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors">
          <Settings size={16} />
          Configure {title}
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex-1 flex flex-col items-center justify-center p-8">
        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4 border border-slate-100">
          <span className="text-slate-300 text-3xl font-bold">{title.charAt(0).toUpperCase()}</span>
        </div>
        <h3 className="text-lg font-semibold text-slate-800">No data found in {title}</h3>
        <p className="text-sm text-slate-500 mt-2 max-w-sm text-center">
          This is a static placeholder view for the {title} module. In a production environment, this will render the specific data tables, forms, and charts for this feature.
        </p>
        
        <div className="mt-8 grid grid-cols-3 gap-4 w-full max-w-2xl">
          {[1, 2, 3].map((item) => (
             <div key={item} className="h-24 bg-slate-50 rounded-lg border border-slate-100 animate-pulse"></div>
          ))}
        </div>
      </div>
    </div>
  );
}