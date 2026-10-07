import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '../../../utils/cn';
import { findNavItem } from '../constants/pharmacyNav';

// Sub-tab bar for modules that group several screens (Inventory, Orders,
// Reports). Renders nothing for single-screen modules.
export const SectionTabs = () => {
  const tabs = findNavItem(useLocation().pathname)?.tabs;
  if (!tabs) return null;
  return (
    <nav aria-label="Section" className="flex gap-1 overflow-x-auto scrollbar-none border-b border-slate-200 mb-6 -mt-1">
      {tabs.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          end
          className={({ isActive }) =>
            cn(
              'px-3.5 py-2.5 text-sm font-semibold whitespace-nowrap border-b-2 -mb-px',
              isActive ? 'border-teal-700 text-teal-800' : 'border-transparent text-slate-500 hover:text-slate-800'
            )
          }
        >
          {t.label}
        </NavLink>
      ))}
    </nav>
  );
};
