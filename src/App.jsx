import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { lazy, Suspense, useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import WhatsAppFloat from './components/WhatsAppFloat';
import BackToTop from './components/BackToTop';
import './App.css';
import './components/WhatsAppFloat.css';

// Lazy load page components
const Landing = lazy(() => import('./pages/Landing'));
const Portraits = lazy(() => import('./pages/Portraits'));
const Shop = lazy(() => import('./pages/Shop'));
const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const FoodTiffin = lazy(() => import('./pages/FoodTiffin'));
const NovaPetsMenu = lazy(() => import('./pages/NovaPetsMenu'));
const MakeYourMealPage = lazy(() => import('./pages/MakeYourMealPage'));
const Help = lazy(() => import('./pages/Help'));
const Contact = lazy(() => import('./pages/Contact'));
const Terms = lazy(() => import('./pages/Terms'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Refunds = lazy(() => import('./pages/Refunds'));

// Open each page at the top instead of keeping the last page's scroll position
function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

function App() {
  return (
    <Router>
      <ScrollToTop />
      <div className="app">
        <Navbar />
        <main>
          <Suspense fallback={<div className="loading-spinner">Loading...</div>}>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/portraits" element={<Portraits />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/food" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/cat-boarding" element={<Navigate to="/" replace />} />
              <Route path="/rescue-stories" element={<Navigate to="/about#rescue-stories" replace />} />
              <Route path="/food-tiffin" element={<FoodTiffin />} />
              <Route path="/novapets-menu" element={<NovaPetsMenu />} />
              <Route path="/make-your-meal" element={<MakeYourMealPage />} />
              <Route path="/help" element={<Help />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/privacy-policy" element={<Privacy />} />
              <Route path="/refund-policy" element={<Refunds />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
        <WhatsAppFloat />
        <BackToTop />
      </div>
    </Router>
  );
}

export default App;
