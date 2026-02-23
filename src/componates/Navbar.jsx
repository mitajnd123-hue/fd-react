import { useState, useEffect } from 'react';
import './Navbar.css';
import { siteConfig, navMenuItems } from '../data/siteData';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setIsOpen(false);
    }
  };

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="navbar-container">
        <div className="navbar-logo">
          <h2>{siteConfig.logo} {siteConfig.name}</h2>
        </div>
        
        <div className={`navbar-menu ${isOpen ? 'active' : ''}`}>
          {navMenuItems.map((item) => (
            <a key={item.id} onClick={() => scrollToSection(item.link)}>
              {item.label}
            </a>
          ))}
        </div>

        <button className="btn-join" onClick={() => scrollToSection('pricing')}>Join Now</button>

        <div className="navbar-toggle" onClick={toggleMenu}>
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
