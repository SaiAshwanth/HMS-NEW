import React, { useState } from 'react';
import { Pill, AlertTriangle, Search, CheckCircle, Package } from 'lucide-react';
import { useHMS } from '../context/HMSContext.jsx';

export const PharmacyView = () => {
  const { pharmacyItems, formatINR } = useHMS();
  const [search, setSearch] = useState('');

  const filtered = pharmacyItems.filter(
    (i) =>
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.category.toLowerCase().includes(search.toLowerCase()) ||
      i.code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold text-slate-900">Hospital Pharmacy & Formulary Dispensary</h1>
          <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-teal-50 text-teal-700 border border-teal-200">
            {pharmacyItems.length} Formularies · Lunar Hospitals
          </span>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          Super Admin oversight of central medical inventory, drug stocks, and unit prices in Indian Rupees (₹ INR).
        </p>
      </div>

      <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search medications by brand name, code, or class..."
            className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4">Drug Code</th>
                <th className="py-3 px-4">Medicine Name & Formulation</th>
                <th className="py-3 px-3">Therapeutic Class</th>
                <th className="py-3 px-3">Dispensary Stock</th>
                <th className="py-3 px-3">Unit Price (₹)</th>
                <th className="py-3 px-3">Expiry Date</th>
                <th className="py-3 px-4">Stock Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-semibold text-teal-700">{item.code}</td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">{item.name}</td>
                  <td className="py-3.5 px-3 text-slate-600">{item.category}</td>
                  <td className="py-3.5 px-3 font-mono font-semibold text-slate-800">
                    {item.stock} {item.unit}
                  </td>
                  <td className="py-3.5 px-3 font-mono font-bold text-slate-900">{formatINR(item.price)}</td>
                  <td className="py-3.5 px-3 font-mono text-slate-600">{item.expiryDate}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full inline-block ${
                        item.status === 'Low Stock'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
