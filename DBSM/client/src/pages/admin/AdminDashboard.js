import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import Modal from '../../components/common/Modal';

const StatCard = ({ icon, value, label, sublabel, color, to }) => (
  <Link to={to} className={`dash-stat-card ${color}`}>
    <div className="dash-stat-icon" aria-hidden="true">{icon}</div>
    <div className="dash-stat-body">
      <span className="dash-stat-value">{value}</span>
      <span className="dash-stat-label">{label}</span>
      {sublabel && <span className="dash-stat-sub">{sublabel}</span>}
    </div>
    <div className="dash-stat-arrow">→</div>
  </Link>
);

const AdminDashboard = () => {
  const { admin } = useAuth();
  const { showNotification } = useNotification();

  const [stats, setStats] = useState(null);
  const [activeAlloc, setActiveAlloc] = useState(null);
  const [loading, setLoading] = useState(true);

  // Allocation modal state
  const [showAllocModal, setShowAllocModal] = useState(false);
  const [allocDays, setAllocDays] = useState('');
  const [generating, setGenerating] = useState(false);
  const [allocResult, setAllocResult] = useState(null);
  const [showResultModal, setShowResultModal] = useState(false);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [traineesRes, roomsRes, allocRes] = await Promise.all([
        axios.get('/api/trainees'),
        axios.get('/api/rooms'),
        axios.get('/api/allocations/active'),
      ]);

      setStats({
        boys: traineesRes.data.boysCount,
        girls: traineesRes.data.girlsCount,
        total: traineesRes.data.count,
        boysRooms: roomsRes.data.boysRoomsCount,
        girlsRooms: roomsRes.data.girlsRoomsCount,
        totalRooms: roomsRes.data.count,
        totalCapacity: roomsRes.data.totalCapacity,
      });
      setActiveAlloc(allocRes.data);
    } catch (err) {
      showNotification('Error loading dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDashboardData(); }, []);

  const handleGenerateAllocation = async () => {
    const days = parseInt(allocDays);
    if (!days || days < 1 || days > 365) {
      showNotification('Please enter a valid number of days (1-365)', 'warning');
      return;
    }

    try {
      setGenerating(true);
      const res = await axios.post('/api/allocations/generate', { durationDays: days });
      setAllocResult(res.data);
      setShowAllocModal(false);
      setShowResultModal(true);
      setAllocDays('');
      showNotification('Room allocation generated successfully!', 'success');
      fetchDashboardData();
    } catch (err) {
      showNotification(err?.response?.data?.message || 'Error generating allocation', 'error');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-screen">
          <div className="loading-spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const daysRemaining = activeAlloc?.daysRemaining ?? 0;
  const hasActive = activeAlloc?.hasActiveAllocation;

  return (
    <div className="page-container admin-page">

      {/* Dashboard Header */}
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Admin Dashboard</h1>
          <p className="admin-page-sub">Welcome back, <strong>{admin?.username}</strong> 👋</p>
        </div>
        <button
          className="btn btn-generate"
          onClick={() => setShowAllocModal(true)}
          title="Generate new room allocation"
        >
          <span>⚡</span> Submit &amp; Generate Allocation
        </button>
      </div>

      {/* Active Allocation Banner */}
      {hasActive ? (
        <div className={`alloc-banner ${daysRemaining <= 2 ? 'banner-urgent' : daysRemaining <= 5 ? 'banner-warning' : 'banner-active'}`}>
          <span className="banner-icon">✅</span>
          <div className="banner-text">
            <strong>Active Allocation</strong> — Expires in{' '}
            <strong>{daysRemaining} day{daysRemaining !== 1 ? 's' : ''}</strong>{' '}
            ({new Date(activeAlloc.allocation.expiryDate).toLocaleDateString('en-IN', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })})
          </div>
          <div className="banner-actions">
            <a
              href={`/api/allocations/${activeAlloc.allocation._id}/download/pdf`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-sm btn-outline-white"
            >📄 PDF</a>
            <a
              href={`/api/allocations/${activeAlloc.allocation._id}/download/excel`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-sm btn-outline-white"
            >📊 Excel</a>
          </div>
        </div>
      ) : (
        <div className="alloc-banner banner-inactive">
          <span className="banner-icon">⚠</span>
          <div className="banner-text">
            <strong>No Active Allocation</strong> — Generate a new room allocation to assign trainees.
          </div>
          <button className="btn btn-sm btn-generate" onClick={() => setShowAllocModal(true)}>
            Generate Now →
          </button>
        </div>
      )}

      {/* Stats Grid */}
      <div className="dash-stats-grid">
        <StatCard icon="👥" value={stats?.total || 0} label="Total Trainees" sublabel={`${stats?.boys} Boys · ${stats?.girls} Girls`} color="card-blue" to="/admin/trainees" />
        <StatCard icon="🧑" value={stats?.boys || 0} label="Boys Trainees" color="card-teal" to="/admin/trainees" />
        <StatCard icon="👩" value={stats?.girls || 0} label="Girls Trainees" color="card-pink" to="/admin/trainees" />
        <StatCard icon="🚪" value={stats?.totalRooms || 0} label="Total Rooms" sublabel={`Capacity: ${stats?.totalCapacity}`} color="card-green" to="/admin/rooms" />
        <StatCard icon="🏠" value={stats?.boysRooms || 0} label="Boys Rooms" color="card-indigo" to="/admin/rooms" />
        <StatCard icon="🏡" value={stats?.girlsRooms || 0} label="Girls Rooms" color="card-purple" to="/admin/rooms" />
      </div>

      {/* Quick Actions */}
      <div className="dash-quick-actions">
        <h2 className="dash-section-title">Quick Actions</h2>
        <div className="quick-action-grid">
          <Link to="/admin/trainees" className="quick-action-card">
            <span className="qa-icon">👥</span>
            <h3>Manage Trainees</h3>
            <p>Add, edit, or remove trainee records</p>
          </Link>
          <Link to="/admin/rooms" className="quick-action-card">
            <span className="qa-icon">🚪</span>
            <h3>Manage Rooms</h3>
            <p>Configure rooms, capacity &amp; gender types</p>
          </Link>
          <Link to="/admin/gallery" className="quick-action-card">
            <span className="qa-icon">📷</span>
            <h3>Gallery Management</h3>
            <p>Upload &amp; manage hostel photos</p>
          </Link>
          <Link to="/admin/history" className="quick-action-card">
            <span className="qa-icon">📋</span>
            <h3>Allocation History</h3>
            <p>View past room allocation records</p>
          </Link>
          <button className="quick-action-card qa-generate" onClick={() => setShowAllocModal(true)}>
            <span className="qa-icon">⚡</span>
            <h3>Generate Allocation</h3>
            <p>Create new automated room assignments</p>
          </button>
          <Link to="/" className="quick-action-card">
            <span className="qa-icon">🏠</span>
            <h3>View Public Page</h3>
            <p>See how trainees see the allocation</p>
          </Link>
        </div>
      </div>

      {/* ── Generate Allocation Modal ───────────────────────────────────────── */}
      <Modal
        isOpen={showAllocModal}
        onClose={() => { setShowAllocModal(false); setAllocDays(''); }}
        title="⚡ Generate Room Allocation"
        size="sm"
      >
        <div className="alloc-modal-body">
          <p className="alloc-modal-desc">
            This will create a new automated room allocation for all active trainees, replacing the current allocation.
          </p>

          <div className="form-group">
            <label htmlFor="allocDays" className="form-label">
              How many days should this allocation last?
            </label>
            <div className="input-with-icon">
              <span className="input-icon">📅</span>
              <input
                id="allocDays"
                type="number"
                className="form-input"
                placeholder="e.g. 30"
                min="1"
                max="365"
                value={allocDays}
                onChange={e => setAllocDays(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleGenerateAllocation()}
                autoFocus
                disabled={generating}
              />
            </div>
            <p className="form-hint">Enter between 1 and 365 days</p>
          </div>

          <div className="alloc-modal-info">
            <div className="alloc-info-item">
              <span>👥</span> {stats?.total || 0} active trainees will be assigned
            </div>
            <div className="alloc-info-item">
              <span>🚪</span> {stats?.totalRooms || 0} rooms available (capacity: {stats?.totalCapacity || 0})
            </div>
            <div className="alloc-info-item">
              <span>🔀</span> Location diversity mixing enabled
            </div>
          </div>

          <div className="modal-actions">
            <button className="btn btn-secondary" onClick={() => { setShowAllocModal(false); setAllocDays(''); }} disabled={generating}>
              Cancel
            </button>
            <button className="btn btn-generate" onClick={handleGenerateAllocation} disabled={generating || !allocDays}>
              {generating ? <><span className="btn-spinner"></span> Generating...</> : <><span>⚡</span> Generate Now</>}
            </button>
          </div>
        </div>
      </Modal>

      {/* ── Allocation Result Modal ─────────────────────────────────────────── */}
      <Modal
        isOpen={showResultModal}
        onClose={() => setShowResultModal(false)}
        title="✅ Allocation Generated Successfully"
        size="md"
      >
        {allocResult && (
          <div className="result-modal-body">
            <div className="result-success-banner">
              <span>🎉</span> Room allocation has been generated and is now live!
            </div>

            <div className="result-stats-grid">
              <div className="result-stat">
                <span className="result-stat-value">{allocResult.allocation?.totalTraineesAllocated}</span>
                <span className="result-stat-label">Trainees Allocated</span>
              </div>
              <div className="result-stat">
                <span className="result-stat-value">{allocResult.allocation?.boysAllocated}</span>
                <span className="result-stat-label">Boys</span>
              </div>
              <div className="result-stat">
                <span className="result-stat-value">{allocResult.allocation?.girlsAllocated}</span>
                <span className="result-stat-label">Girls</span>
              </div>
              <div className="result-stat">
                <span className="result-stat-value">{allocResult.allocation?.totalRoomsUsed}</span>
                <span className="result-stat-label">Rooms Used</span>
              </div>
              <div className="result-stat">
                <span className="result-stat-value">{allocResult.daysRemaining}</span>
                <span className="result-stat-label">Days Duration</span>
              </div>
              <div className="result-stat">
                <span className="result-stat-value">{allocResult.statistics?.utilizationRate}</span>
                <span className="result-stat-label">Utilization</span>
              </div>
            </div>

            {allocResult.warnings?.length > 0 && (
              <div className="result-warnings">
                <h4>⚠ Warnings</h4>
                {allocResult.warnings.map((w, i) => <p key={i}>{w}</p>)}
              </div>
            )}

            {(allocResult.unallocated?.boys?.length > 0 || allocResult.unallocated?.girls?.length > 0) && (
              <div className="result-unallocated">
                <h4>Unallocated Trainees</h4>
                {allocResult.unallocated.boys.length > 0 && (
                  <p>Boys: {allocResult.unallocated.boys.map(t => t.name).join(', ')}</p>
                )}
                {allocResult.unallocated.girls.length > 0 && (
                  <p>Girls: {allocResult.unallocated.girls.map(t => t.name).join(', ')}</p>
                )}
              </div>
            )}

            <div className="modal-actions">
              <Link to="/" className="btn btn-secondary" onClick={() => setShowResultModal(false)}>
                View on Home Page
              </Link>
              {allocResult.allocation?._id && (
                <a
                  href={`/api/allocations/${allocResult.allocation._id}/download/pdf`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-download-pdf"
                >
                  📄 Download PDF
                </a>
              )}
              <button className="btn btn-primary" onClick={() => setShowResultModal(false)}>
                Done
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminDashboard;
