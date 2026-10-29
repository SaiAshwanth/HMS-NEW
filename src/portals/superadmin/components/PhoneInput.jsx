import React from 'react';

// ponytail: digits-only local state + fixed +91 prefix is enough; no libphonenumber needed for a 10-digit Indian mobile field.
export const PhoneInput = ({ value, onChange, error, placeholder = '98765 43210', bgClassName = 'bg-slate-50', name, onBlur }) => {
  const handleChange = (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
    onChange(digits);
  };

  return (
    <div
      className={`flex items-center w-full border rounded-lg focus-within:ring-2 focus-within:ring-teal-500/20 ${bgClassName} ${
        error ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200 focus-within:border-teal-600'
      }`}
    >
      <span className="pl-3 pr-1.5 py-2 text-xs font-mono font-bold text-slate-700 select-none">+91</span>
      <input
        type="tel"
        inputMode="numeric"
        required
        name={name}
        onBlur={onBlur}
        placeholder={placeholder}
        value={value}
        onChange={handleChange}
        className="w-full py-2 pr-3 text-xs bg-transparent text-slate-900 font-medium placeholder:text-slate-400 focus:outline-none font-mono"
      />
    </div>
  );
};
