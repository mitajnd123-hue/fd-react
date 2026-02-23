import { useState } from 'react';
import './BMICalculator.css';

const BMICalculator = () => {
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [bmi, setBmi] = useState(null);
  const [category, setCategory] = useState('');

  const calculateBMI = (e) => {
    e.preventDefault();
    
    if (height && weight) {
      const heightInMeters = height / 100;
      const bmiValue = (weight / (heightInMeters * heightInMeters)).toFixed(1);
      setBmi(bmiValue);
      
      if (bmiValue < 18.5) {
        setCategory('Underweight');
      } else if (bmiValue >= 18.5 && bmiValue < 25) {
        setCategory('Normal Weight');
      } else if (bmiValue >= 25 && bmiValue < 30) {
        setCategory('Overweight');
      } else {
        setCategory('Obese');
      }
    }
  };

  const resetCalculator = () => {
    setHeight('');
    setWeight('');
    setBmi(null);
    setCategory('');
  };

  const getBMIColor = () => {
    if (!bmi) return '#ff6b35';
    if (bmi < 18.5) return '#3498db';
    if (bmi < 25) return '#2ecc71';
    if (bmi < 30) return '#f39c12';
    return '#e74c3c';
  };

  return (
    <section className="bmi-calculator">
      <div className="bmi-container">
        <h2 className="section-title">BMI Calculator</h2>
        <p className="section-subtitle">Check your Body Mass Index</p>
        
        <div className="bmi-content">
          <form className="bmi-form" onSubmit={calculateBMI}>
            <div className="form-row">
              <div className="input-group">
                <label>Height (cm)</label>
                <input
                  type="number"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  placeholder="Enter height"
                  required
                  min="100"
                  max="250"
                />
              </div>
              
              <div className="input-group">
                <label>Weight (kg)</label>
                <input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="Enter weight"
                  required
                  min="30"
                  max="300"
                />
              </div>
            </div>
            
            <div className="button-group">
              <button type="submit" className="calc-btn">Calculate BMI</button>
              <button type="button" className="reset-btn" onClick={resetCalculator}>Reset</button>
            </div>
          </form>
          
          {bmi && (
            <div className="bmi-result">
              <div className="result-circle" style={{ borderColor: getBMIColor() }}>
                <span className="bmi-value" style={{ color: getBMIColor() }}>{bmi}</span>
                <span className="bmi-label">BMI</span>
              </div>
              <div className="result-info">
                <h3 style={{ color: getBMIColor() }}>{category}</h3>
                <div className="bmi-scale">
                  <div className="scale-item">
                    <span className="scale-color underweight"></span>
                    <span>&lt; 18.5 Underweight</span>
                  </div>
                  <div className="scale-item">
                    <span className="scale-color normal"></span>
                    <span>18.5 - 24.9 Normal</span>
                  </div>
                  <div className="scale-item">
                    <span className="scale-color overweight"></span>
                    <span>25 - 29.9 Overweight</span>
                  </div>
                  <div className="scale-item">
                    <span className="scale-color obese"></span>
                    <span>≥ 30 Obese</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default BMICalculator;
