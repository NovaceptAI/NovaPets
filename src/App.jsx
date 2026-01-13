import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import WhatsAppFloat from './components/WhatsAppFloat';
import Home from './pages/Home';
import About from './pages/About';
import CatBoarding from './pages/CatBoarding';
import FoodTiffin from './pages/FoodTiffin';
import NovaPetsMenu from './pages/NovaPetsMenu';
import MakeYourMealPage from './pages/MakeYourMealPage';
import Help from './pages/Help';
import Contact from './pages/Contact';
import './App.css';
import './components/WhatsAppFloat.css';

function App() {
  return (
    <Router>
      <div className="app">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/cat-boarding" element={<CatBoarding />} />
            <Route path="/food-tiffin" element={<FoodTiffin />} />
            <Route path="/novapets-menu" element={<NovaPetsMenu />} />
            <Route path="/make-your-meal" element={<MakeYourMealPage />} />
            <Route path="/help" element={<Help />} />
            <Route path="/contact" element={<Contact />} />
          </Routes>
        </main>
        <WhatsAppFloat />
      </div>
    </Router>
  );
}

export default App;
