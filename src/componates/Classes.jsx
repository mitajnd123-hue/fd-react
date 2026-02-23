import './Classes.css';
import { classesData } from '../data/siteData';

const Classes = () => {
  return (
    <section className="classes" id="classes">
      <div className="classes-container">
        <h2 className="section-title">Class Schedule</h2>
        <p className="section-subtitle">Find the perfect class to match your schedule and fitness level</p>
        
        <div className="classes-grid">
          {classesData.map((classItem) => (
            <div key={classItem.id} className="class-card">
              <div className="class-header">
                <h3>{classItem.name}</h3>
                <span className={`level-badge ${classItem.level.toLowerCase().replace(' ', '-')}`}>
                  {classItem.level}
                </span>
              </div>
              <div className="class-info">
                <div className="info-item">
                  <span className="icon">👤</span>
                  <span>{classItem.instructor}</span>
                </div>
                <div className="info-item">
                  <span className="icon">🕐</span>
                  <span>{classItem.time}</span>
                </div>
                <div className="info-item">
                  <span className="icon">⏱️</span>
                  <span>{classItem.duration}</span>
                </div>
                <div className="info-item">
                  <span className="icon">📍</span>
                  <span>{classItem.spots} spots available</span>
                </div>
              </div>
              <button className="book-btn">Book Class</button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Classes;
