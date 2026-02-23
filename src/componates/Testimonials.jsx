import { useState } from 'react';
import './Testimonials.css';
import { testimonialsData } from '../data/siteData';

const Testimonials = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextTestimonial = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex === testimonialsData.length - 1 ? 0 : prevIndex + 1
    );
  };

  const prevTestimonial = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex === 0 ? testimonialsData.length - 1 : prevIndex - 1
    );
  };

  return (
    <section className="testimonials">
      <div className="testimonials-container">
        <h2 className="section-title">What Our Members Say</h2>
        <p className="section-subtitle">Real stories from real people</p>
        
        <div className="testimonial-slider">
          <button className="slider-btn prev" onClick={prevTestimonial}>‹</button>
          
          <div className="testimonial-card">
            <div className="quote-icon">"</div>
            <p className="testimonial-text">{testimonialsData[currentIndex].text}</p>
            <div className="rating">
              {[...Array(testimonialsData[currentIndex].rating)].map((_, i) => (
                <span key={i} className="star">⭐</span>
              ))}
            </div>
            <h4 className="testimonial-name">{testimonialsData[currentIndex].name}</h4>
            <p className="testimonial-role">{testimonialsData[currentIndex].role}</p>
          </div>
          
          <button className="slider-btn next" onClick={nextTestimonial}>›</button>
        </div>

        <div className="slider-dots">
          {testimonialsData.map((_, index) => (
            <span 
              key={index} 
              className={`dot ${index === currentIndex ? 'active' : ''}`}
              onClick={() => setCurrentIndex(index)}
            ></span>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
