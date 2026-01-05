import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import WhatsAppFloat from './components/WhatsAppFloat';
import Home from './pages/Home';
import About from './pages/About';
import Founder from './pages/Founder';
import CatBoarding from './pages/CatBoarding';
import FoodTiffin from './pages/FoodTiffin';
import MakeYourMealPage from './pages/MakeYourMealPage';
import RescueStories from './pages/RescueStories';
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
            <Route path="/founder" element={<Founder />} />
            <Route path="/cat-boarding" element={<CatBoarding />} />
            <Route path="/food-tiffin" element={<FoodTiffin />} />
            <Route path="/make-your-meal" element={<MakeYourMealPage />} />
            <Route path="/rescue-stories" element={<RescueStories />} />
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
