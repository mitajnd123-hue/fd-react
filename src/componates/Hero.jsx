import { useState, useEffect } from 'react';
import './Hero.css';
import { siteConfig } from '../data/siteData';

const Hero = () => {
  const [members, setMembers] = useState(0);
  const [trainers, setTrainers] = useState(0);
  const [classes, setClasses] = useState(0);

  useEffect(() => {
    const animateCounter = (target, setter, duration = 2000) => {
      let start = 0;
      const increment = target / (duration / 16);
      
      const timer = setInterval(() => {
        start += increment;
        if (start >= target) {
          setter(target);
          clearInterval(timer);
        } else {
          setter(Math.floor(start));
        }
      }, 16);
    };

    animateCounter(siteConfig.stats.members, setMembers);
    animateCounter(siteConfig.stats.trainers, setTrainers);
    animateCounter(siteConfig.stats.classes, setClasses);
  }, []);

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="hero" id="home">
      <div className="hero-overlay"></div>
      <div className="hero-content">
        <h1 className="hero-title">
          Transform Your Body,<br />
          <span className="highlight">Transform Your Life</span>
        </h1>
        <p className="hero-subtitle">
          {siteConfig.description}
        </p>
        <div className="hero-buttons">
          <button className="btn-primary" onClick={() => scrollToSection('pricing')}>Start Free Trial</button>
          <button className="btn-secondary" onClick={() => scrollToSection('classes')}>View Classes</button>
        </div>
        <div className="hero-stats">
          <div className="stat">
            <h3>{members}+</h3>
            <p>Active Members</p>
          </div>
          <div className="stat">
            <h3>{trainers}+</h3>
            <p>Expert Trainers</p>
          </div>
          <div className="stat">
            <h3>{classes}+</h3>
            <p>Classes Weekly</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
