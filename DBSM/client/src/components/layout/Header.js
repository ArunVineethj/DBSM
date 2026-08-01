import React from 'react';

const Header = () => {
  return (
    <header className="site-header" role="banner">
      <div className="header-inner">
        {/* Logo / Emblem */}
        <div className="header-logo">
          <div className="logo-emblem" aria-hidden="true">
            <span className="logo-initials">DB</span>
          </div>
        </div>

        {/* Title Block */}
        <div className="header-text">
          <div className="header-tagline">Don Bosco Skill Mission</div>
          <h1 className="header-title">DBSM Bengaluru</h1>
          <div className="header-subtitle">Hostel Management &amp; Automated Room Allocation System</div>
        </div>

        {/* Right decoration */}
        <div className="header-right" aria-hidden="true">
          <div className="header-badge">
            <span className="badge-year">Est. 1988</span>
            <span className="badge-label">Bengaluru</span>
          </div>
        </div>
      </div>

      {/* Decorative stripe */}
      <div className="header-stripe" aria-hidden="true">
        <span></span><span></span><span></span>
      </div>
    </header>
  );
};

export default Header;
