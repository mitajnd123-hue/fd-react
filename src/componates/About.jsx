import './About.css';
import { aboutFeatures, siteConfig } from '../data/siteData';

const About = () => {
  return (
    <section className="about" id="about">
      <div className="about-container">
        <div className="about-content">
          <h2 className="section-title">About {siteConfig.name}</h2>
          <h3 className="about-subtitle">Your Journey to a Healthier Life Starts Here</h3>
          <p className="about-text">
            {siteConfig.name} is more than just a gym – it's a community dedicated to helping you 
            achieve your fitness goals. With over 10 years of experience, we've helped thousands 
            of people transform their lives through fitness.
          </p>
          <p className="about-text">
            Our state-of-the-art facility features the latest equipment, expert trainers, and a 
            variety of classes designed to keep you motivated and engaged. Whether you're a beginner 
            or an experienced athlete, we have everything you need to succeed.
          </p>
          <div className="about-features">
            {aboutFeatures.map((feature) => (
              <div key={feature.id} className="feature">
                <div className="feature-icon">{feature.icon}</div>
                <h4>{feature.title}</h4>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
