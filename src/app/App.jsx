// import React, { useEffect } from 'react';
// import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
// import { PageContainer } from '../components/layout/PageContainer';
// import { Header } from '../components/layout/Header';
// import { Footer } from '../components/layout/Footer';
// import { MobileNavigation } from '../components/layout/MobileNavigation';
// import { CommandPalette } from '../components/layout/CommandPalette';
// import { AppointmentModal } from '../features/appointments/components/AppointmentModal';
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
//     return (
//       <Router>
//         <ScrollToHash />
//         <PageContainer>
//           {/* Global Scroll Progress Bar */}
//           <ScrollProgressBar />

//           {/* Global Header & Overlays */}
//           <Header />
//           <MobileNavigation />
//           <CommandPalette />
//           <AppointmentModal />

//           {/* Bottom-Right AI Doctor Bot Floating Popup */}
//           <AIDoctorBot />

//           {/* Route Configuration */}
//           <Routes>
//             {/* Landing Page Route */}
//             <Route 
//               path="/" 
//               element={
//                 <main>
//                   <HeroSection />
//                   <MarqueeTicker speed={30}/>
//                   <HospitalOverviewSection />
//                   <DoctorsPreviewSection />
//                   <PatientStoriesSection />
//                   <FacilitiesSection />
//                   <CampusSection />
//                   <MarqueeTicker direction="right" speed={35}/>
//                   <VisitReimaginedSection />
//                   <AppointmentSection />
//                 </main>
//               } 
//             />

//             {/* Login Page Route */}
//             <Route path="/login" element={<LoginPage />} />
//           </Routes>

//           {/* Footer */}
//           <Footer />
//         </PageContainer>
//       </Router>
//     );
// }

// export default App;










// // import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
// // import { PageContainer } from '../components/layout/PageContainer';
// // import { Header } from '../components/layout/Header';
// // import { Footer } from '../components/layout/Footer';
// // import { MobileNavigation } from '../components/layout/MobileNavigation';
// // import { CommandPalette } from '../components/layout/CommandPalette';
// // import { AppointmentModal } from '../features/appointments/components/AppointmentModal';
// // import { AIDoctorBot } from '../components/layout/AIDoctorBot';
// // import { ScrollProgressBar } from '../components/motion/ScrollProgressBar';
// // import { MarqueeTicker } from '../components/motion/MarqueeTicker';
// // import { HeroSection } from '../features/home/sections/Hero';
// // import { HospitalOverviewSection } from '../features/home/sections/HospitalOverview';
// // import { DoctorsPreviewSection } from '../features/doctors/pages/DoctorsPreview';
// // import { PatientStoriesSection } from '../features/stories/pages/PatientStoriesSection';
// // import { FacilitiesSection } from '../features/facilities/pages/FacilitiesSection';
// // import { CampusSection } from '../features/campus/pages/CampusSection';
// // import { VisitReimaginedSection } from '../features/home/sections/VisitReimaginedSection';
// // import { AppointmentSection } from '../features/appointments/pages/AppointmentSection';
// // import LoginPage from '../features/auth/pages/LoginPage'; // Added Login Page Import

// // export function App() {
// //     return (
// //       <Router>
// //         <PageContainer>
// //           {/* Global Scroll Progress Bar */}
// //           <ScrollProgressBar />

// //           {/* Global Header & Overlays */}
// //           <Header />
// //           <MobileNavigation />
// //           <CommandPalette />
// //           <AppointmentModal />

// //           {/* Bottom-Right AI Doctor Bot Floating Popup */}
// //           <AIDoctorBot />

// //           {/* Route Configuration */}
// //           <Routes>
// //             {/* Landing Page Route */}
// //             <Route 
// //               path="/" 
// //               element={
// //                 <main>
// //                   <HeroSection />
// //                   <MarqueeTicker speed={30}/>
// //                   <HospitalOverviewSection />
// //                   <DoctorsPreviewSection />
// //                   <PatientStoriesSection />
// //                   <FacilitiesSection />
// //                   <CampusSection />
// //                   <MarqueeTicker direction="right" speed={35}/>
// //                   <VisitReimaginedSection />
// //                   <AppointmentSection />
// //                 </main>
// //               } 
// //             />

// //             {/* Login Page Route */}
// //             <Route path="/login" element={<LoginPage />} />
// //           </Routes>

// //           {/* Footer */}
// //           <Footer />
// //         </PageContainer>
// //       </Router>
// //     );
// // }

// // export default App;







import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { MobileNavigation } from '../components/layout/MobileNavigation';
import { CommandPalette } from '../components/layout/CommandPalette';
import { AppointmentModal } from '../features/appointments/components/AppointmentModal';
import { AIDoctorBot } from '../components/layout/AIDoctorBot';
import { ScrollProgressBar } from '../components/motion/ScrollProgressBar';
import { MarqueeTicker } from '../components/motion/MarqueeTicker';
import { HeroSection } from '../features/home/sections/Hero';
import { HospitalOverviewSection } from '../features/home/sections/HospitalOverview';
import { DoctorsPreviewSection } from '../features/doctors/pages/DoctorsPreview';
import { PatientStoriesSection } from '../features/stories/pages/PatientStoriesSection';
import { FacilitiesSection } from '../features/facilities/pages/FacilitiesSection';
import { CampusSection } from '../features/campus/pages/CampusSection';
import { VisitReimaginedSection } from '../features/home/sections/VisitReimaginedSection';
import { AppointmentSection } from '../features/appointments/pages/AppointmentSection';
import LoginPage from '../features/auth/pages/LoginPage';

// Import Portal Dashboards based on your folder path (src/portals/...)
import PatientDashboard from '../portals/patient/pages/PatientDashboard';
import DoctorDashboard from '../portals/doctor/pages/DoctorDashboard';
import StaffDashboard from '../portals/staff/pages/StaffDashboard';
import PharmacistDashboard from '../portals/pharmacist/pages/PharmacistDashboard';
import SuperAdminDashboard from '../portals/superadmin/pages/SuperAdminDashboard';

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
      <Router>
        <ScrollToHash />
        <PageContainer>
          {/* Global Scroll Progress Bar */}
          <ScrollProgressBar />

          {/* Global Header & Overlays */}
          <Header />
          <MobileNavigation />
          <CommandPalette />
          <AppointmentModal />

          {/* Bottom-Right AI Doctor Bot Floating Popup */}
          <AIDoctorBot />

          {/* Route Configuration */}
          <Routes>
            {/* Landing Page Route */}
            <Route 
              path="/" 
              element={
                <main>
                  <HeroSection />
                  <MarqueeTicker speed={30}/>
                  <HospitalOverviewSection />
                  <DoctorsPreviewSection />
                  <PatientStoriesSection />
                  <FacilitiesSection />
                  <CampusSection />
                  <MarqueeTicker direction="right" speed={35}/>
                  <VisitReimaginedSection />
                  <AppointmentSection />
                </main>
              } 
            />

            {/* Login Page Route */}
            <Route path="/login" element={<LoginPage />} />

            {/* Dynamic Role Portal Routes */}
            <Route path="/portal/patient" element={<PatientDashboard />} />
            <Route path="/portal/doctor" element={<DoctorDashboard />} />
            <Route path="/portal/staff" element={<StaffDashboard />} />
            <Route path="/portal/pharmacist" element={<PharmacistDashboard />} />
            <Route path="/portal/super_admin" element={<SuperAdminDashboard />} />
          </Routes>

          {/* Footer */}
          <Footer />
        </PageContainer>
      </Router>
    );
}

export default App;