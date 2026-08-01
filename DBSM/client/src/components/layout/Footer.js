import React from 'react';

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer" role="contentinfo">
      <div className="footer-inner">
        <div className="footer-grid">

          <div className="footer-col">
            <div className="footer-logo-mark">DB</div>
            <h3 className="footer-brand">DBSM Bengaluru</h3>
            <p className="footer-tagline">
              Don Bosco Skill Mission — Empowering Youth through Vocational Training
            </p>
          </div>

          <div className="footer-col">
            <h4 className="footer-heading">Quick Links</h4>
            <ul className="footer-links">
              <li><a href="/">Home &amp; Allocations</a></li>
              <li><a href="/gallery">Photo Gallery</a></li>
              <li><a href="/about">About DBSM</a></li>
              <li><a href="/admin/login">Admin Login</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4 className="footer-heading">Hostel Info</h4>
            <ul className="footer-links">
              <li>Separate Boys &amp; Girls Hostels</li>
              <li>24/7 Security &amp; Supervision</li>
              <li>Nutritious Meals Provided</li>
              <li>Fully Furnished Rooms</li>
            </ul>
          </div>

          <div className="footer-col">
            <h4 className="footer-heading">Contact</h4>
            <address className="footer-address">
              <p>Don Bosco Skill Mission</p>
              <p>Bengaluru, Karnataka</p>
              <p>India - 560001</p>
            </address>
          </div>

        </div>

        <div className="footer-bottom">
          <p>&copy; {year} DBSM Bengaluru — Hostel Management System. All rights reserved.</p>
          <p className="footer-credit">Developed for Don Bosco Skill Mission</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
