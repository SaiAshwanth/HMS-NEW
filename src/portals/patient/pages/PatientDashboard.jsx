/**
 * PatientDashboard.jsx — Responsive Patient Portal Shell
 * ─────────────────────────────────────────────────────────────────────────────
 * Responsive Layout:
 *  • Desktop: Sticky left navigation sidebar + top header
 *  • Mobile/Tablet: Slide-over navigation drawer + sleek fixed bottom navigation bar
 *  • Smooth tab transitions & responsive padding
 */
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PatientProvider, usePatient } from '../context/PatientContext';
import PatientHeader from '../components/PatientHeader';
import PatientSidebar from '../components/PatientSidebar';
import PatientLogin from '../components/PatientLogin';
import PatientRegister from '../components/PatientRegister';
import DashboardOverview from '../components/DashboardOverview';
import BookAppointment from '../components/BookAppointment';
import MyAppointments from '../components/MyAppointments';
import ViewReports from '../components/ViewReports';
import Payments from '../components/Payments';
import ProfileHistory from '../components/ProfileHistory';
import PrescriptionsModule from '../components/PrescriptionsModule';
import AtmosphericBackground from '../components/AtmosphericBackground';
import {
  LayoutDashboard, CalendarPlus, CalendarCheck,
  FileSpreadsheet, CreditCard, User, Pill,
} from 'lucide-react';

const TEAL = '#0D9488';

const pageVariants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.28, ease: [0.4, 0, 0.2, 1] } },
  exit:    { opacity: 0, y: -8, transition: { duration: 0.16 } },
};

const mobileNavItems = [
  { id: 'dashboard',     label: 'Overview',  icon: LayoutDashboard },
  { id: 'book',          label: 'Book',      icon: CalendarPlus },
  { id: 'appointments',  label: 'Visits',    icon: CalendarCheck },
  { id: 'prescriptions', label: 'Rx Meds',   icon: Pill },
  { id: 'reports',       label: 'Records',   icon: FileSpreadsheet },
  { id: 'payments',      label: 'Billing',   icon: CreditCard },
  { id: 'profile',       label: 'Profile',   icon: User },
];

// ── Mobile Bottom Navigation Bar ─────────────────────────────────────────────
const MobileBottomBar = () => {
  const { activeTab, setActiveTab, invoices } = usePatient();
  const pendingInvoicesCount = invoices.filter((i) => i.status === 'Pending').length;

  return (
    <nav
      className="lg:hidden"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        minHeight: 58,
        height: 'calc(58px + env(safe-area-inset-bottom, 0px))',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        background: 'rgba(255, 255, 255, 0.98)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderTop: '1px solid #E2E8F0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-around',
        paddingLeft: 2,
        paddingRight: 2,
        zIndex: 45,
        boxShadow: '0 -2px 10px rgba(15, 23, 42, 0.05)',
      }}
      aria-label="Mobile Bottom Navigation"
    >
      {mobileNavItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        const hasBadge = item.id === 'payments' && pendingInvoicesCount > 0;

        return (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            style={{
              flex: 1,
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2.5,
              padding: '6px 1px',
              border: 'none',
              background: 'none',
              color: isActive ? TEAL : '#64748B',
              cursor: 'pointer',
              position: 'relative',
              outline: 'none',
              WebkitTapHighlightColor: 'transparent',
            }}
          >
            <div style={{ position: 'relative' }}>
              <Icon size={17} strokeWidth={isActive ? 2.4 : 1.8} />
              {hasBadge && (
                <span style={{
                  position: 'absolute',
                  top: -3,
                  right: -5,
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  background: '#E11D48',
                  border: '1.5px solid #FFFFFF',
                }} />
              )}
            </div>
            <span style={{
              fontSize: 'clamp(8.5px, 2.4vw, 10px)',
              fontWeight: isActive ? 700 : 500,
              fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
              lineHeight: 1,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxWidth: '100%',
            }}>
              {item.label}
            </span>
            {isActive && (
              <motion.div
                layoutId="bottom-nav-active-indicator"
                style={{
                  position: 'absolute',
                  top: 0,
                  width: 18,
                  height: 2.5,
                  borderRadius: 2,
                  background: TEAL,
                }}
              />
            )}
          </button>
        );
      })}
    </nav>
  );
};

// ── Portal Content ───────────────────────────────────────────────────────────
const PatientPortalContent = () => {
  const { isAuthenticated, activeTab } = usePatient();

  if (activeTab === 'register') return <PatientRegister />;
  if (activeTab === 'login' || !isAuthenticated) return <PatientLogin />;

  const views = {
    dashboard:     <DashboardOverview />,
    book:          <BookAppointment />,
    appointments:  <MyAppointments />,
    prescriptions: <PrescriptionsModule />,
    reports:       <ViewReports />,
    payments:      <Payments />,
    profile:       <ProfileHistory />,
  };

  const view = views[activeTab] || views.dashboard;

  return (
    <div
      className="patient-portal-root"
      style={{
        minHeight: '100vh',
        width: '100%',
        maxWidth: '100vw',
        overflowX: 'hidden',
        background: 'var(--portal-bg, #F8FAFC)',
        position: 'relative',
      }}
    >
      <AtmosphericBackground />
      <div
        className="patient-portal-layout"
        style={{
          display: 'flex',
          width: '100%',
          maxWidth: '100%',
          minWidth: 0,
          overflowX: 'hidden',
          minHeight: '100vh',
        }}
      >
        <PatientSidebar />

        {/* Main Area */}
        <div
          className="patient-portal-main-area"
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            minWidth: 0,
            maxWidth: '100%',
            width: '100%',
            overflowX: 'hidden',
            position: 'relative',
            zIndex: 1,
          }}
        >
          <PatientHeader />
          <main
            className="portal-main-container"
            style={{
              flex: 1,
              maxWidth: 1400,
              width: '100%',
              margin: '0 auto',
              overflowY: 'auto',
              overflowX: 'hidden',
              boxSizing: 'border-box',
            }}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeTab}
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                style={{ width: '100%', maxWidth: '100%', boxSizing: 'border-box' }}
              >
                {view}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileBottomBar />

      <style>{`
        .patient-portal-layout {
          flex-direction: column !important;
        }
        .portal-main-container {
          padding: 10px 10px calc(72px + env(safe-area-inset-bottom, 0px)) !important;
          width: 100% !important;
          max-width: 100% !important;
          overflow-x: hidden !important;
          box-sizing: border-box !important;
        }
        @media (max-width: 374px) {
          .portal-main-container {
            padding: 8px 6px calc(70px + env(safe-area-inset-bottom, 0px)) !important;
          }
        }
        @media (min-width: 640px) {
          .portal-main-container {
            padding: 16px 16px calc(76px + env(safe-area-inset-bottom, 0px)) !important;
          }
        }
        @media (min-width: 1024px) {
          .patient-portal-layout {
            flex-direction: row !important;
            perspective: 1200px;
          }
          .patient-portal-main-area {
            transform-style: preserve-3d;
          }
          .portal-main-container {
            padding: 24px 24px 40px !important;
          }
        }
        /* ── 3D & Ambient Animations ── */
        @keyframes float-slow {
          0%, 100% { transform: translateY(0px) rotateX(0deg); }
          33%       { transform: translateY(-8px) rotateX(2deg); }
          66%       { transform: translateY(-4px) rotateX(-1deg); }
        }
        @keyframes float-med {
          0%, 100% { transform: translateY(0px) rotateY(0deg); }
          50%       { transform: translateY(-12px) rotateY(3deg); }
        }
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 0 0 rgba(13,148,136,0); }
          50%       { box-shadow: 0 0 24px 6px rgba(13,148,136,0.18); }
        }
        @keyframes shimmer {
          0%   { background-position: -200% center; }
          100% { background-position:  200% center; }
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        @keyframes depth-pop {
          0%   { transform: perspective(600px) translateZ(0px); }
          50%  { transform: perspective(600px) translateZ(18px); }
          100% { transform: perspective(600px) translateZ(0px); }
        }

        /* Apply float to hero icon areas */
        .portal-float-slow { animation: float-slow 6s ease-in-out infinite; }
        .portal-float-med  { animation: float-med  4s ease-in-out infinite; }
        .portal-pulse-glow { animation: pulse-glow 3s ease-in-out infinite; }
        .portal-depth-pop  { animation: depth-pop  5s ease-in-out infinite; }

        /* Shimmer on active nav items */
        .portal-shimmer {
          background: linear-gradient(90deg, transparent 0%, rgba(13,148,136,0.12) 50%, transparent 100%);
          background-size: 200% 100%;
          animation: shimmer 2.5s linear infinite;
        }
      `}</style>
    </div>
  );
};

export const PatientDashboard = () => (
  <PatientProvider>
    <PatientPortalContent />
  </PatientProvider>
);

export default PatientDashboard;