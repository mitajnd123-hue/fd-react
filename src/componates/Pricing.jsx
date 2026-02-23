import './Pricing.css';
import { pricingPlans } from '../data/siteData';

const Pricing = () => {
  return (
    <section className="pricing" id="pricing">
      <div className="pricing-container">
        <h2 className="section-title">Membership Plans</h2>
        <p className="section-subtitle">Choose the perfect plan for your fitness journey</p>
        
        <div className="pricing-grid">
          {pricingPlans.map((plan) => (
            <div key={plan.id} className={`pricing-card ${plan.popular ? 'popular' : ''}`}>
              {plan.popular && <div className="popular-badge">Most Popular</div>}
              <h3 className="plan-name">{plan.name}</h3>
              <div className="plan-price">
                <span className="currency">$</span>
                <span className="amount">{plan.price}</span>
                <span className="period">/{plan.period}</span>
              </div>
              <ul className="plan-features">
                {plan.features.map((feature, idx) => (
                  <li key={idx}>
                    <span className="check-icon">✓</span>
                    {feature}
                  </li>
                ))}
              </ul>
              <button className={`plan-btn ${plan.popular ? 'popular-btn' : ''}`}>
                Get Started
              </button>
            </div>
          ))}
        </div>
        
        <div className="pricing-note">
          <p>🎉 All plans include a 7-day money-back guarantee</p>
          <p>📞 Need a custom plan? Contact us for corporate or family packages</p>
        </div>
      </div>
    </section>
  );
};

export default Pricing;
