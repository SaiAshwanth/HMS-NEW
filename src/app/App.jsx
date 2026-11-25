// import React, { useEffect, lazy, Suspense } from 'react';
// import {
//   BrowserRouter as Router,
//   Routes,
//   Route,
//   useLocation,
//   Navigate,
//   Outlet,
// } from 'react-router-dom';

// import { PageContainer } from '../components/layout/PageContainer';
// import { Header } from '../components/layout/Header';
// import { Footer } from '../components/layout/Footer';
// import { MobileNavigation } from '../components/layout/MobileNavigation';
// import { CommandPalette } from '../components/layout/CommandPalette';
// import { AppointmentModal } from '../features/appointments/components/AppointmentModal';
// import { PatientRegisterModal } from '../features/patient-registration/components/PatientRegisterModal';
// import { AIDoctorBot } from '../components/layout/AIDoctorBot';
// import { ScrollProgressBar } from '../components/motion/ScrollProgressBar';
// import { MarqueeTicker } from '../components/motion/MarqueeTicker';

// import { HeroSection } from '../features/home/sections/Hero';
// import { HospitalOverviewSection } from '../features/home/sections/HospitalOverview';
// import { DoctorsPreviewSection } from '../features/doctors/pages/DoctorsPreview';
// import { PatientStoriesSection } from '../features/stories/pages/PatientStoriesSection';
// import { FacilitiesSection } from '../features/facilities/pages/FacilitiesSection';
// import { CampusSection } from '../features/campus/pages/CampusSection';
// import { VisitReimaginedSection } from '../features/home/sections/VisitReimaginedSection';
// import { AppointmentSection } from '../features/appointments/pages/AppointmentSection';
// import LoginPage from '../features/auth/pages/LoginPage';
// import { ProtectedRoute } from '../components/auth/ProtectedRoute';

// // Code-split Portal Dashboards (Lazy loaded on demand to optimize initial landing bundle)
// const PatientDashboard = lazy(() => import('../portals/patient/pages/PatientDashboard'));
// const PatientRegisterPage = lazy(() => import('../portals/patient/pages/PatientRegisterPage'));
// const DoctorDashboard = lazy(() => import('../portals/doctor/pages/DoctorDashboard'));
// const StaffDashboard = lazy(() => import('../portals/staff/pages/StaffDashboard'));
// const AdminDashboard = lazy(() => import('../portals/admin/pages/AdminDashboard'));
// const PharmacistApp = lazy(() => import('../portals/pharmacist/PharmacistApp'));
// const SuperAdminDashboard = lazy(() => import('../portals/superadmin/pages/SuperAdminDashboard'));

// // Portal Loading Fallback
// function PortalLoadingFallback() {
//   return (
//     <div className="min-h-screen bg-[#FAFBF8] flex flex-col items-center justify-center p-6 text-center text-slate-800">
//       <div className="w-10 h-10 border-3 border-teal-600 border-t-transparent rounded-full animate-spin mb-4" />
//       <div className="text-xs font-mono tracking-widest text-teal-800 font-bold uppercase">
//         LUNAR HOSPITALS • LOADING WORKSTATION...
//       </div>
//     </div>
//   );
// }

// // Scroll Helper Component
// function ScrollToHash() {
//   const { pathname, hash } = useLocation();

//   useEffect(() => {
//     if (hash) {
//       setTimeout(() => {
//         const element = document.getElementById(hash.replace('#', ''));

//         if (element) {
//           element.scrollIntoView({ behavior: 'smooth' });
//         }
//       }, 100);
//     } else {
//       window.scrollTo(0, 0);
//     }
//   }, [pathname, hash]);

//   return null;
// }

// export function App() {
//   return (
//     <Router>
//       <ScrollToHash />
//       <Suspense fallback={<PortalLoadingFallback />}>
//         <Routes>
//         {/* 1. Portal Routes (Protected & Standalone: NO Header or Footer) */}
//         <Route path="/portal/patient/register" element={<PatientRegisterPage />} />
//         <Route path="/patient/register" element={<PatientRegisterPage />} />
//         <Route path="/register" element={<PatientRegisterPage />} />
//         <Route
//           path="/portal/patient"
//           element={
//             <ProtectedRoute allowedRole="patient">
//               <PatientDashboard />
//             </ProtectedRoute>
//           }
//         />
//         <Route
//           path="/portal/doctor"
//           element={
//             <ProtectedRoute allowedRole="doctor">
//               <DoctorDashboard />
//             </ProtectedRoute>
//           }
//         />
//         <Route
//           path="/portal/staff"
//           element={
//             <ProtectedRoute allowedRole="staff">
//               <StaffDashboard />
//             </ProtectedRoute>
//           }
//         />
//         {/* <Route
//             path="/portal/pharmacist"
//             element={
//               <ProtectedRoute allowedRole="staff">
//                 <StaffDashboard />
//               </ProtectedRoute>
//             }
//           /> */}

//         <Route
//           path="/portal/pharmacist"
//           element={
//             <ProtectedRoute allowedRole="pharmacist">
//               <PharmacistApp />
//             </ProtectedRoute>
//           }
//         />
//         <Route
//           path="/portal/pharmacist/*"
//           element={
//             <ProtectedRoute allowedRole="pharmacist">
//               <PharmacistApp />
//             </ProtectedRoute>
//           }
//         />
//         <Route
//           path="/portal/admin"
//           element={
//             <ProtectedRoute allowedRole="admin">
//               <AdminDashboard />
//             </ProtectedRoute>
//           }
//         />
//         <Route
//           path="/portal/super_admin"
//           element={
//             <ProtectedRoute allowedRoles={['super_admin', 'superadmin']}>
//               <SuperAdminDashboard />
//             </ProtectedRoute>
//           }
//         />
//         <Route
//           path="/portal/superadmin"
//           element={
//             <ProtectedRoute allowedRoles={['super_admin', 'superadmin']}>
//               <SuperAdminDashboard />
//             </ProtectedRoute>
//           }
//         />

//         {/* Shorthand / legacy redirects for Doctor portal */}
//         <Route path="/portal/doctor/login" element={<Navigate to="/login" replace />} />
//         <Route path="/doctor" element={<Navigate to="/portal/doctor" replace />} />
//         <Route path="/doctor-portal" element={<Navigate to="/portal/doctor" replace />} />
//         <Route path="/portals/doctor" element={<Navigate to="/portal/doctor" replace />} />
//         <Route path="/doctor/login" element={<Navigate to="/login" replace />} />

//         {/* 2. Public Layout Routes (Includes Header, Footer, and Overlays) */}
//         <Route
//           element={
//             <PageContainer>
//               <ScrollProgressBar />
//               <Header />
//               <MobileNavigation />
//               <CommandPalette />
//               <AppointmentModal />
//               <PatientRegisterModal />
//               <AIDoctorBot />
//               <Outlet />
//               <Footer />
//             </PageContainer>
//           }
//         >
//           <Route
//             path="/"
//             element={
//               <main>
//                 <HeroSection />
//                 <MarqueeTicker speed={30} />
//                 <HospitalOverviewSection />
//                 <DoctorsPreviewSection />
//                 <PatientStoriesSection />
//                 <FacilitiesSection />
//                 <CampusSection />
//                 <MarqueeTicker direction="right" speed={35} />
//                 <VisitReimaginedSection />
//                 <AppointmentSection />
//               </main>
//             }
//           />
//           <Route path="/login" element={<LoginPage />} />
//           <Route path="/register" element={<PatientRegisterPage />} />
//           {/* Catch-all fallback to Landing Page */}
//           <Route path="*" element={<Navigate to="/" replace />} />
//         </Route>
//       </Routes>
//     </Suspense>
//   </Router>
//   );
// }

// export default App;


import React, { useEffect, lazy, Suspense } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
  Navigate,
  Outlet,
} from 'react-router-dom';

import { PageContainer } from '../components/layout/PageContainer';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { MobileNavigation } from '../components/layout/MobileNavigation';
import { CommandPalette } from '../components/layout/CommandPalette';
import { AppointmentModal } from '../features/appointments/components/AppointmentModal';
import { PatientRegisterModal } from '../features/patient-registration/components/PatientRegisterModal';
import { AIDoctorBot } from '../components/layout/AIDoctorBot';
import { ScrollProgressBar } from '../components/motion/ScrollProgressBar';
import { MarqueeTicker } from '../components/motion/MarqueeTicker';
import { ErrorBoundary } from '../components/common/ErrorBoundary';

import { HeroSection } from '../features/home/sections/Hero';
import { HospitalOverviewSection } from '../features/home/sections/HospitalOverview';
import { DoctorsPreviewSection } from '../features/doctors/pages/DoctorsPreview';
import { PatientStoriesSection } from '../features/stories/pages/PatientStoriesSection';
import { FacilitiesSection } from '../features/facilities/pages/FacilitiesSection';
import { CampusSection } from '../features/campus/pages/CampusSection';
import { VisitReimaginedSection } from '../features/home/sections/VisitReimaginedSection';
import { AppointmentSection } from '../features/appointments/pages/AppointmentSection';
import LoginPage from '../features/auth/pages/LoginPage';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';

// Code-split Portal Dashboards (Lazy loaded on demand to optimize initial landing bundle)
const PatientDashboard = lazy(() => import('../portals/patient/pages/PatientDashboard'));
const PatientRegisterPage = lazy(() => import('../portals/patient/pages/PatientRegisterPage'));
const DoctorDashboard = lazy(() => import('../portals/doctor/pages/DoctorDashboard'));
const StaffDashboard = lazy(() => import('../portals/staff/pages/StaffDashboard'));
const AdminDashboard = lazy(() => import('../portals/admin/pages/AdminDashboard'));
const PharmacistApp = lazy(() => import('../portals/pharmacist/PharmacistApp'));
const SuperAdminDashboard = lazy(() => import('../portals/superadmin/pages/SuperAdminDashboard'));

// Portal Loading Fallback
function PortalLoadingFallback() {
  return (
    <div className="min-h-screen bg-[#FAFBF8] flex flex-col items-center justify-center p-6 text-center text-slate-800">
      <div className="w-10 h-10 border-3 border-teal-600 border-t-transparent rounded-full animate-spin mb-4" />
      <div className="text-xs font-mono tracking-widest text-teal-800 font-bold uppercase">
        LUNAR HOSPITALS • LOADING WORKSTATION...
      </div>
    </div>
  );
}

// Scroll Helper Component
function ScrollToHash() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      setTimeout(() => {
        const element = document.getElementById(hash.replace('#', ''));

        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
}

export function App() {
  return (
    <ErrorBoundary>
      <Router>
        <ScrollToHash />
        {/* Portal pages are lazy-loaded: show the loading screen while their code downloads
            (e.g. right after login) instead of a blank / partial page. */}
        <Suspense fallback={<PortalLoadingFallback />}>
        <Routes>
        {/* 1. Portal Routes (Protected & Standalone: NO Header or Footer) */}
        <Route path="/portal/patient/register" element={<PatientRegisterPage />} />
        <Route path="/patient/register" element={<PatientRegisterPage />} />
        <Route
          path="/portal/patient"
          element={
            <ProtectedRoute allowedRole="patient">
              <PatientDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portal/doctor"
          element={
            <ProtectedRoute allowedRole="doctor">
              <DoctorDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portal/staff"
          element={
            <ProtectedRoute allowedRole="staff">
              <StaffDashboard />
            </ProtectedRoute>
          }
        />
        {/* <Route
            path="/portal/pharmacist"
            element={
              <ProtectedRoute allowedRole="staff">
                <StaffDashboard />
              </ProtectedRoute>
            }
          /> */}

        <Route
          path="/portal/pharmacist"
          element={
            <ProtectedRoute allowedRole="pharmacist">
              <PharmacistApp />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portal/pharmacist/*"
          element={
            <ProtectedRoute allowedRole="pharmacist">
              <PharmacistApp />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portal/admin"
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portal/super_admin"
          element={
            <ProtectedRoute allowedRoles={['super_admin', 'superadmin']}>
              <SuperAdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portal/superadmin"
          element={
            <ProtectedRoute allowedRoles={['super_admin', 'superadmin']}>
              <SuperAdminDashboard />
            </ProtectedRoute>
          }
        />

          {/* Shorthand / legacy redirects for Doctor portal */}
          <Route path="/portal/doctor/login" element={<Navigate to="/login" replace />} />
          <Route path="/doctor" element={<Navigate to="/portal/doctor" replace />} />
          <Route path="/doctor-portal" element={<Navigate to="/portal/doctor" replace />} />
          <Route path="/portals/doctor" element={<Navigate to="/portal/doctor" replace />} />
          <Route path="/doctor/login" element={<Navigate to="/login" replace />} />


        {/* 2. Public Layout Routes (Includes Header, Footer, and Overlays) */}
        <Route
          element={
            <PageContainer>
              <ScrollProgressBar />
              <Header />
              <MobileNavigation />
              <CommandPalette />
              <AppointmentModal />
              <PatientRegisterModal />
              <AIDoctorBot />
              <Outlet />
              <Footer />
            </PageContainer>
          }
        >
          <Route
            path="/"
            element={
              <main>
                <HeroSection />
                <MarqueeTicker speed={30} />
                <HospitalOverviewSection />
                <DoctorsPreviewSection />
                <PatientStoriesSection />
                <FacilitiesSection />
                <CampusSection />
                <MarqueeTicker direction="right" speed={35} />
                <VisitReimaginedSection />
                <AppointmentSection />
              </main>
            }
          />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<PatientRegisterPage />} />
          {/* Catch-all fallback to Landing Page */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
        </Suspense>
    </Router>
    </ErrorBoundary>
  );
}

export default App;