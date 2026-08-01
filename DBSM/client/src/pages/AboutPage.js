import React from 'react';

const VALUE_CARDS = [
  { icon: '📚', title: 'Education First', desc: 'We prioritize skill development and vocational training to create employment opportunities for youth from across India.' },
  { icon: '🤝', title: 'Community Living', desc: 'Our hostel fosters unity, respect, and teamwork among trainees from diverse cultural backgrounds and states.' },
  { icon: '🛡️', title: 'Safe Environment', desc: '24/7 security, CCTV surveillance, and dedicated wardens ensure the safety and well-being of all residents.' },
  { icon: '🍽️', title: 'Nutritious Meals', desc: 'Three balanced meals are provided daily, catering to the dietary preferences of trainees from different regions.' },
  { icon: '💡', title: 'Holistic Growth', desc: 'Beyond technical skills, we nurture personal development, discipline, and leadership qualities in every trainee.' },
  { icon: '🌍', title: 'Diverse Community', desc: 'We welcome trainees from Tamil Nadu, Kerala, Karnataka, Meghalaya, and many other states across India.' },
];

const RULES = [
  'All trainees must follow the hostel curfew timings strictly.',
  'Respect fellow trainees and maintain a harmonious living environment.',
  'Keep room and common areas clean at all times.',
  'No smoking, alcohol, or substance use is permitted on hostel premises.',
  'Visitors must be registered and are only allowed in designated areas.',
  'Damage to hostel property will be charged to the responsible trainee.',
  'Report any maintenance issues or security concerns to the warden immediately.',
  'Religious practices and personal beliefs of all residents must be respected.',
  'Mobile phones must be on silent mode during study and prayer hours.',
  'Trainees must be present for morning assembly unless medically excused.',
];

const FACILITIES = [
  { icon: '🛏️', name: 'Furnished Rooms', detail: 'Beds, mattresses, storage cupboards & study desk provided' },
  { icon: '🚿', name: 'Bathrooms', detail: 'Clean bathrooms with hot water facility' },
  { icon: '📶', name: 'Wi-Fi Access', detail: 'High-speed internet in common areas for study purposes' },
  { icon: '📖', name: 'Study Hall', detail: 'Dedicated quiet reading and study room' },
  { icon: '⚽', name: 'Recreation', detail: 'Indoor games, outdoor court, and recreation room' },
  { icon: '🏥', name: 'Medical Aid', detail: 'First aid and access to nearby medical facilities' },
  { icon: '🧺', name: 'Laundry', detail: 'Laundry area with washing facilities' },
  { icon: '🅿️', name: 'Parking', detail: 'Secure two-wheeler parking for trainees' },
];

const AboutPage = () => {
  return (
    <div className="page-container">

      {/* Hero */}
      <section className="page-hero about-hero">
        <h1 className="page-hero-title">About DBSM Bengaluru</h1>
        <p className="page-hero-subtitle">
          Don Bosco Skill Mission — Shaping futures through vocational excellence since 1988
        </p>
      </section>

      {/* Mission Block */}
      <section className="about-section">
        <div className="about-mission-block">
          <div className="about-mission-text">
            <span className="section-eyebrow">Our Mission</span>
            <h2 className="section-title">Empowering Youth Through Skills</h2>
            <p>
              Don Bosco Skill Mission (DBSM) Bengaluru is a premier vocational training centre run by the
              Salesians of Don Bosco. Our mission is to provide quality skill training and hostel accommodation
              to youth from economically weaker sections, particularly those from rural and tribal communities
              across India.
            </p>
            <p>
              The hostel serves as a safe, inclusive home for trainees who come from far-away states including
              Tamil Nadu, Kerala, Karnataka, Meghalaya, Assam, Jharkhand, and more. We believe in creating a
              diverse, respectful living environment that prepares trainees for both professional and personal success.
            </p>
          </div>
          <div className="about-mission-stats">
            <div className="mission-stat">
              <span className="mission-stat-number">500+</span>
              <span className="mission-stat-label">Trainees per Year</span>
            </div>
            <div className="mission-stat">
              <span className="mission-stat-number">15+</span>
              <span className="mission-stat-label">States Represented</span>
            </div>
            <div className="mission-stat">
              <span className="mission-stat-number">35+</span>
              <span className="mission-stat-label">Years of Service</span>
            </div>
            <div className="mission-stat">
              <span className="mission-stat-number">20+</span>
              <span className="mission-stat-label">Skill Courses</span>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="about-section bg-light-section">
        <span className="section-eyebrow">What We Stand For</span>
        <h2 className="section-title centered">Our Core Values</h2>
        <div className="values-grid">
          {VALUE_CARDS.map((v, i) => (
            <div className="value-card" key={i}>
              <div className="value-icon" aria-hidden="true">{v.icon}</div>
              <h3 className="value-title">{v.title}</h3>
              <p className="value-desc">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Facilities */}
      <section className="about-section">
        <span className="section-eyebrow">What We Provide</span>
        <h2 className="section-title centered">Hostel Facilities</h2>
        <div className="facilities-grid">
          {FACILITIES.map((f, i) => (
            <div className="facility-item" key={i}>
              <span className="facility-icon" aria-hidden="true">{f.icon}</span>
              <div className="facility-info">
                <h4 className="facility-name">{f.name}</h4>
                <p className="facility-detail">{f.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Rules */}
      <section className="about-section bg-light-section">
        <span className="section-eyebrow">Expectations</span>
        <h2 className="section-title centered">Hostel Community Guidelines</h2>
        <div className="rules-container">
          <ol className="rules-list">
            {RULES.map((rule, i) => (
              <li key={i} className="rule-item">
                <span className="rule-number">{String(i + 1).padStart(2, '0')}</span>
                <span className="rule-text">{rule}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Room Allocation Info */}
      <section className="about-section">
        <span className="section-eyebrow">Smart Technology</span>
        <h2 className="section-title centered">About Our Room Allocation System</h2>
        <div className="allocation-info-grid">
          <div className="allocation-info-card">
            <div className="info-card-icon">⚖️</div>
            <h3>Gender-Separated</h3>
            <p>Boys and girls are always assigned to their respective separate rooms with no cross-assignment.</p>
          </div>
          <div className="allocation-info-card">
            <div className="info-card-icon">🌏</div>
            <h3>Location Diversity</h3>
            <p>Our algorithm ensures trainees from different states are mixed in each room, fostering cultural exchange.</p>
          </div>
          <div className="allocation-info-card">
            <div className="info-card-icon">📊</div>
            <h3>Capacity Managed</h3>
            <p>Every room is filled up to its exact capacity limit, ensuring no room is over-crowded or under-utilized.</p>
          </div>
          <div className="allocation-info-card">
            <div className="info-card-icon">🔄</div>
            <h3>Periodic Rotation</h3>
            <p>The warden can regenerate room allocations at any interval, promoting fresh interactions among trainees.</p>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="about-section contact-section">
        <h2 className="section-title centered">Get In Touch</h2>
        <div className="contact-card">
          <div className="contact-item">
            <span className="contact-icon">📍</span>
            <div>
              <strong>Address</strong>
              <p>Don Bosco Skill Mission (DBSM)<br/>Bengaluru, Karnataka, India</p>
            </div>
          </div>
          <div className="contact-item">
            <span className="contact-icon">🏠</span>
            <div>
              <strong>Hostel Warden</strong>
              <p>Available Monday – Saturday<br/>8:00 AM to 6:00 PM</p>
            </div>
          </div>
          <div className="contact-item">
            <span className="contact-icon">🌐</span>
            <div>
              <strong>Organisation</strong>
              <p>Part of Don Bosco India Network<br/>Salesians of Don Bosco</p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default AboutPage;
