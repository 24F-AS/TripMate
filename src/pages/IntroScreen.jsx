const features = [
  'Find compatible travel partners',
  'Plan trips with accepted matches',
  'Stay connected with chat and safety tools',
];

const IntroScreen = ({ onGetStarted }) => (
  <section className="intro-screen">
    <div className="intro-content">
      <p className="eyebrow">TripMate</p>
      <h1>Travel with people who match your plans.</h1>
      <p>
        Discover companions by destination, dates, budget, and travel style before you
        start your next journey.
      </p>

      <div className="intro-features">
        {features.map((feature) => (
          <span key={feature}>{feature}</span>
        ))}
      </div>

      <button type="button" className="primary-btn" onClick={onGetStarted}>
        Get Started
      </button>
    </div>

    <div className="intro-visual" aria-hidden="true">
      <div className="intro-map-card">
        <span className="intro-pin start" />
        <span className="intro-route" />
        <span className="intro-pin end" />
      </div>
    </div>
  </section>
);

export default IntroScreen;
