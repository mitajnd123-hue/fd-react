import './Trainers.css';
import { trainersData } from '../data/siteData';

const Trainers = () => {
  return (
    <section className="trainers" id="trainers">
      <div className="trainers-container">
        <h2 className="section-title">Meet Our Trainers</h2>
        <p className="section-subtitle">Expert professionals dedicated to your success</p>
        
        <div className="trainers-grid">
          {trainersData.map((trainer) => (
            <div key={trainer.id} className="trainer-card">
              <div className="trainer-avatar">
                <div className="avatar-placeholder">
                  {trainer.name.split(' ').map(n => n[0]).join('')}
                </div>
              </div>
              <h3>{trainer.name}</h3>
              <p className="trainer-specialty">{trainer.specialty}</p>
              <div className="trainer-details">
                <div className="detail-item">
                  <strong>Experience:</strong> {trainer.experience}
                </div>
                <div className="detail-item">
                  <strong>Certs:</strong> {trainer.certifications}
                </div>
              </div>
              <p className="trainer-bio">{trainer.bio}</p>
              <button className="contact-trainer-btn">Schedule Session</button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Trainers;
