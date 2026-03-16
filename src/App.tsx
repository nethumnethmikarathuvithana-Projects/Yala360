// ─── Main Routing Logic ──────────────────────────────────────────────────────
// This file sets up the overall application structure, navigation context,
// and route mapping using React Router.

import { HashRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import About from './pages/About';
import Booking from './pages/BookingPage';
import MapPage from './pages/Map';
import Gallery from './pages/Gallery';
import Reviews from './pages/Reviews';
import Rankings from './pages/RankingsPage';
import ProfessionalProfiles from './pages/ProfessionalProfiles';
import Contact from './pages/Contact';
import Admin from './pages/AdminPortal';

/**
 * AppRoutes Component
 * Handles conditional layout wrapping. The Admin Portal uses a custom full-screen 
 * sidebar, so it bypasses the global site Layout (header/footer).
 */
function AppRoutes() {
  const location = useLocation();
  
  // Detect if the user is currently visiting the admin section
  const isAdmin = location.pathname === '/admin';

  // If on the /admin route, render the Admin component directly without the site nav/footer
  if (isAdmin) {
    return (
      <Routes>
        <Route path="/admin" element={<Admin />} />
      </Routes>
    );
  }

  // For all other public pages, wrap the content in the global Layout component
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/booking" element={<Booking />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/reviews" element={<Reviews />} />
        <Route path="/rankings" element={<Rankings />} />
        <Route path="/profiles" element={<ProfessionalProfiles />} />
        <Route path="/contact" element={<Contact />} />
      </Routes>
    </Layout>
  );
}

/**
 * Root App Component
 * Initializes the Router and renders the AppRoutes.
 */
function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}

export default App;
