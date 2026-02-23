import './Footer.css';
import { siteConfig, footerLinks } from '../data/siteData';

const Footer = () => {
  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-content">
          <div className="footer-section">
            <h3 className="footer-logo">{siteConfig.logo} {siteConfig.name}</h3>
            <p className="footer-description">
              Transform your body and mind with our world-class fitness facility. 
              Join our community today and achieve your goals!
            </p>
            <div className="social-links">
              <a href={siteConfig.social.facebook} target="_blank" rel="noopener noreferrer" className="social-icon">📘</a>
              <a href={siteConfig.social.instagram} target="_blank" rel="noopener noreferrer" className="social-icon">📷</a>
              <a href={siteConfig.social.twitter} target="_blank" rel="noopener noreferrer" className="social-icon">🐦</a>
              <a href={siteConfig.social.linkedin} target="_blank" rel="noopener noreferrer" className="social-icon">💼</a>
            </div>
          </div>

          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul>
              {footerLinks.quickLinks.map((link) => (
                <li key={link.id}>
                  <a onClick={() => scrollToSection(link.link)}>{link.label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-section">
            <h4>Services</h4>
            <ul>
              {footerLinks.services.map((link) => (
                <li key={link.id}>
                  <a onClick={() => scrollToSection(link.link)}>{link.label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-section">
            <h4>Contact Info</h4>
            <ul className="contact-list">
              <li>📍 {siteConfig.contact.address.area}, {siteConfig.contact.address.city} {siteConfig.contact.address.pincode}</li>
              <li>📞 {siteConfig.contact.phone}</li>
              <li>✉️ {siteConfig.contact.email.info}</li>
              <li>🕐 {siteConfig.contact.hours.display}</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; 2026 {siteConfig.name}. All rights reserved.</p>
          <div className="footer-links">
            <a href="#">Privacy Policy</a>
            <span>•</span>
            <a href="#">Terms of Service</a>
            <span>•</span>
            <a href="#">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
