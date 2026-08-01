import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { isAuthenticated, admin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menu on route change
  useEffect(() => setMenuOpen(false), [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className={`navbar${scrolled ? ' navbar-scrolled' : ''}`} role="navigation" aria-label="Main navigation">
      <div className="navbar-container">

        {/* Public links */}
        <ul className={`nav-links${menuOpen ? ' nav-open' : ''}`}>
          <li>
            <NavLink to="/" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} end>
              <span className="nav-icon">🏠</span> Home
            </NavLink>
          </li>
          <li>
            <NavLink to="/gallery" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              <span className="nav-icon">🖼</span> Gallery
            </NavLink>
          </li>
          <li>
            <NavLink to="/about" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              <span className="nav-icon">ℹ</span> About Us
            </NavLink>
          </li>

          {/* Admin section */}
          {isAuthenticated ? (
            <>
              <li className="nav-divider" aria-hidden="true"></li>
              <li>
                <NavLink to="/admin" className={({ isActive }) => isActive ? 'nav-link nav-admin active' : 'nav-link nav-admin'} end>
                  <span className="nav-icon">📊</span> Dashboard
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/trainees" className={({ isActive }) => isActive ? 'nav-link nav-admin active' : 'nav-link nav-admin'}>
                  <span className="nav-icon">👥</span> Trainees
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/rooms" className={({ isActive }) => isActive ? 'nav-link nav-admin active' : 'nav-link nav-admin'}>
                  <span className="nav-icon">🚪</span> Rooms
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/gallery" className={({ isActive }) => isActive ? 'nav-link nav-admin active' : 'nav-link nav-admin'}>
                  <span className="nav-icon">📷</span> Gallery Mgmt
                </NavLink>
              </li>
              <li>
                <NavLink to="/admin/history" className={({ isActive }) => isActive ? 'nav-link nav-admin active' : 'nav-link nav-admin'}>
                  <span className="nav-icon">📋</span> History
                </NavLink>
              </li>
              <li className="nav-user">
                <span className="nav-username" title={`Logged in as ${admin?.username}`}>
                  <span className="nav-icon">👤</span> {admin?.username}
                </span>
              </li>
              <li>
                <button className="btn btn-logout nav-btn-logout" onClick={handleLogout}>
                  <span className="nav-icon">🚪</span> Logout
                </button>
              </li>
            </>
          ) : (
            <li className="nav-login">
              <NavLink to="/admin/login" className="btn btn-admin-login">
                <span className="nav-icon">🔒</span> Admin Login
              </NavLink>
            </li>
          )}
        </ul>

        {/* Hamburger toggle */}
        <button
          className={`nav-hamburger${menuOpen ? ' open' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          <span></span><span></span><span></span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
