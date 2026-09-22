import React from 'react';
export const PageContainer = ({ children }) => {
    return (<div className="relative min-h-screen bg-[#06080F] text-slate-100 selection:bg-cyan-500/30 selection:text-cyan-200 overflow-x-hidden">
      {children}
    </div>);
};
