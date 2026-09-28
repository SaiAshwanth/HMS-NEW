import React from 'react';
import { Link } from 'react-router-dom';

const PharmacistDashboard = () => {
  return (
    <div className="min-h-screen bg-[#f8fcfb] flex flex-col items-center justify-center p-4">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 text-center max-w-lg w-full">
        <span className="bg-teal-50 text-teal-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">Pharmacist Portal</span>
        <h1 className="text-3xl font-black text-gray-900 mt-4 mb-2">Pharmacy Operations Portal</h1>
        <p className="text-gray-500 mb-6 text-sm">Dispense medication orders, monitor pharmaceutical stock, and verify patient prescriptions.</p>
        <Link to="/" className="inline-block bg-teal-700 hover:bg-teal-800 text-white font-bold py-2.5 px-6 rounded-full text-xs uppercase tracking-wide transition-colors">
          Back to Home
        </Link>
      </div>
    </div>
  );
};

export default PharmacistDashboard;