import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import WhatsAppFloat from './components/WhatsAppFloat';
import BackToTop from './components/BackToTop';
import './App.css';
import './components/WhatsAppFloat.css';

// Lazy load page components
const Portraits = lazy(() => import('./pages/Portraits'));
const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const FoodTiffin = lazy(() => import('./pages/FoodTiffin'));
const NovaPetsMenu = lazy(() => import('./pages/NovaPetsMenu'));
const MakeYourMealPage = lazy(() => import('./pages/MakeYourMealPage'));
const Help = lazy(() => import('./pages/Help'));
const Contact = lazy(() => import('./pages/Contact'));

function App() {
  return (
    <Router>
      <div className="app">
        <Navbar />
        <main>
          <Suspense fallback={<div className="loading-spinner">Loading...</div>}>
            <Routes>
              <Route path="/" element={<Portraits />} />
              <Route path="/portraits" element={<Navigate to="/" replace />} />
              <Route path="/food" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/cat-boarding" element={<Navigate to="/" replace />} />
              <Route path="/food-tiffin" element={<FoodTiffin />} />
              <Route path="/novapets-menu" element={<NovaPetsMenu />} />
              <Route path="/make-your-meal" element={<MakeYourMealPage />} />
              <Route path="/help" element={<Help />} />
              <Route path="/contact" element={<Contact />} />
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
