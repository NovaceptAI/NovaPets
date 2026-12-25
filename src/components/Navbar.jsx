import { Link } from 'react-router-dom';
import { useState } from 'react';
import './Navbar.css';

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="container">
        <div className="nav-content">
          <Link to="/" className="nav-logo" onClick={closeMenu}>
            <img 
              src="/NovaPetsWordmark.png" 
              alt="NovaPets" 
              className="logo-image"
              key="novapets-logo"
              loading="eager"
            />
          </Link>

          <button 
            className={`hamburger ${isMenuOpen ? 'active' : ''}`}
            onClick={toggleMenu}
            aria-label="Toggle menu"
            aria-expanded={isMenuOpen}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>

          <ul className={`nav-links ${isMenuOpen ? 'active' : ''}`}>
            <li><Link to="/novapets-menu" onClick={closeMenu}>Order Food</Link></li>
            <li><Link to="/portraits" onClick={closeMenu}>Portraits</Link></li>
            <li><Link to="/shop" onClick={closeMenu}>Shop</Link></li>
            <li><Link to="/about" onClick={closeMenu}>About Us</Link></li>
            <li><Link to="/help" onClick={closeMenu}>Get Involved</Link></li>
            <li><Link to="/contact" className="btn btn-primary btn-small" onClick={closeMenu}>Contact Us</Link></li>
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
