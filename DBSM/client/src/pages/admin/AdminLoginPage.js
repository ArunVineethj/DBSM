import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';

const AdminLoginPage = () => {
  const { login, isAuthenticated } = useAuth();
  const { showNotification } = useNotification();
  const navigate = useNavigate();

  const [form, setForm] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated) navigate('/admin');
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username.trim() || !form.password.trim()) {
      setError('Please enter both username and password.');
      return;
    }
    try {
      setLoading(true);
      setError('');
      await login(form.username.trim(), form.password);
      showNotification('Welcome back! Login successful.', 'success');
      navigate('/admin');
    } catch (err) {
      const msg = err?.response?.data?.message || 'Invalid credentials. Please try again.';
      setError(msg);
      showNotification(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        {/* Card Header */}
        <div className="login-card-header">
          <div className="login-emblem" aria-hidden="true">
            <span>DB</span>
          </div>
          <h1 className="login-title">Admin Login</h1>
          <p className="login-subtitle">DBSM Bengaluru — Hostel Warden Portal</p>
        </div>

        {/* Form */}
        <form className="login-form" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="alert alert-error login-alert" role="alert">
              <span>⚠</span> {error}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="username" className="form-label">
              Username
            </label>
            <div className="input-with-icon">
              <span className="input-icon" aria-hidden="true">👤</span>
              <input
                id="username"
                name="username"
                type="text"
                className="form-input"
                placeholder="Enter your username"
                value={form.username}
                onChange={handleChange}
                autoComplete="username"
                autoFocus
                disabled={loading}
                aria-required="true"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">
              Password
            </label>
            <div className="input-with-icon">
              <span className="input-icon" aria-hidden="true">🔒</span>
              <input
                id="password"
                name="password"
                type={showPass ? 'text' : 'password'}
                className="form-input"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
                disabled={loading}
                aria-required="true"
              />
              <button
                type="button"
                className="input-toggle-pass"
                onClick={() => setShowPass(!showPass)}
                aria-label={showPass ? 'Hide password' : 'Show password'}
                tabIndex={-1}
              >
                {showPass ? '🙈' : '👁'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-login"
            disabled={loading}
          >
            {loading ? (
              <><span className="btn-spinner"></span> Signing in...</>
            ) : (
              <><span>🔓</span> Sign In</>
            )}
          </button>
        </form>

        <div className="login-footer">
          <p>Default credentials: <code>warden</code> / <code>dbsm@2024</code></p>
          <p className="login-footer-note">Change your password after first login.</p>
        </div>
      </div>

      {/* Background decoration */}
      <div className="login-bg-deco" aria-hidden="true">
        <div className="login-circle lc1"></div>
        <div className="login-circle lc2"></div>
        <div className="login-circle lc3"></div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
