import React, { useState } from 'react';
import { Activity, Heart, Thermometer, Wind, Weight, Ruler, Droplets } from 'lucide-react';

export const VitalsGrid = ({ vitals, onUpdateVitals }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [localVitals, setLocalVitals] = useState(vitals || {});

  const handleChange = (key, val) => {
    const updated = { ...localVitals, [key]: val };
    setLocalVitals(updated);
    if (onUpdateVitals) onUpdateVitals(updated);
  };

  // Determine if BP or Pulse are elevated
  const bpVal = localVitals.bp || '120/80 mmHg';
  const isHighBp = parseInt(bpVal.split('/')[0], 10) >= 140;
  const spo2Val = parseInt(localVitals.spo2 || '98', 10);
  const isLowSpo2 = spo2Val < 95;

  const vitalsCards = [
    {
      id: 'bp',
      label: 'Blood Pressure',
      value: localVitals.bp || '120/80 mmHg',
      icon: Activity,
      flag: isHighBp ? 'Elevated' : 'Normal',
      flagColor: isHighBp ? 'bg-rose-100 text-rose-800' : 'bg-emerald-50 text-emerald-700',
    },
    {
      id: 'pulse',
      label: 'Pulse / HR',
      value: localVitals.pulse || '74 bpm',
      icon: Heart,
      flag: 'Normal',
      flagColor: 'bg-emerald-50 text-emerald-700',
    },
    {
      id: 'spo2',
      label: 'SpO2 Saturation',
      value: localVitals.spo2 || '98%',
      icon: Wind,
      flag: isLowSpo2 ? 'Attention' : 'Optimal',
      flagColor: isLowSpo2 ? 'bg-rose-100 text-rose-800' : 'bg-emerald-50 text-emerald-700',
    },
    {
      id: 'temp',
      label: 'Temperature',
      value: localVitals.temp || '98.4 °F',
      icon: Thermometer,
      flag: 'Afebrile',
      flagColor: 'bg-emerald-50 text-emerald-700',
    },
    {
      id: 'rbs',
      label: 'Blood Sugar (RBS)',
      value: localVitals.rbs || '110 mg/dL',
      icon: Droplets,
      flag: 'Controlled',
      flagColor: 'bg-sky-50 text-sky-700',
    },
    {
      id: 'weight',
      label: 'Weight & BMI',
      value: `${localVitals.weight || '72 kg'} (BMI ${localVitals.bmi || '24.2'})`,
      icon: Weight,
      flag: 'Recorded',
      flagColor: 'bg-gray-100 text-gray-700',
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
          <Activity className="w-4 h-4 text-teal-700" />
          <span>Patient Baseline Vitals</span>
        </h4>
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="text-[11px] font-bold text-teal-700 hover:text-teal-900"
        >
          {isEditing ? 'Done' : 'Edit Vitals'}
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {vitalsCards.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              className="p-3 bg-gray-50/70 border border-gray-200/70 rounded-xl hover:border-teal-200 transition-colors"
            >
              <div className="flex items-center justify-between mb-1.5">
                <Icon className="w-3.5 h-3.5 text-gray-400" />
                <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${item.flagColor}`}>
                  {item.flag}
                </span>
              </div>
              <span className="text-[10px] uppercase font-semibold text-gray-400 block truncate">
                {item.label}
              </span>

              {isEditing ? (
                <input
                  type="text"
                  value={localVitals[item.id] || ''}
                  onChange={(e) => handleChange(item.id, e.target.value)}
                  className="w-full mt-1 px-2 py-1 text-xs border border-teal-500 rounded bg-white font-mono"
                />
              ) : (
                <span className="text-xs font-black font-mono text-gray-900 block mt-0.5 truncate">
                  {item.value}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
