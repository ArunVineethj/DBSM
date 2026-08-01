import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AllocationDisplay from '../components/home/AllocationDisplay';
import CountdownTimer from '../components/home/CountdownTimer';
import StatsBar from '../components/home/StatsBar';

const HomePage = () => {
  const [allocationData, setAllocationData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchActiveAllocation = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get('/api/allocations/active');
      setAllocationData(res.data);
    } catch (err) {
      setError('Unable to load allocation data. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActiveAllocation();
  }, []);

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-screen">
          <div className="loading-spinner"></div>
          <p>Loading room allocations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Hero Banner */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-badge">🏠 Hostel Management</div>
          <h1 className="hero-title">Room Allocation Display</h1>
          <p className="hero-subtitle">
            Current hostel room assignments for all trainees at Don Bosco Skill Mission, Bengaluru
          </p>
        </div>
        <div className="hero-decoration" aria-hidden="true">
          <div className="hero-circle c1"></div>
          <div className="hero-circle c2"></div>
          <div className="hero-circle c3"></div>
        </div>
      </section>

      {/* Stats Bar */}
      {allocationData?.hasActiveAllocation && (
        <StatsBar allocation={allocationData.allocation} />
      )}

      {/* Countdown Timer */}
      {allocationData?.hasActiveAllocation && (
        <CountdownTimer
          daysRemaining={allocationData.daysRemaining}
          expiryDate={allocationData.allocation.expiryDate}
          allocationId={allocationData.allocation._id}
        />
      )}

      {/* Error */}
      {error && (
        <div className="alert alert-error">
          <span>⚠</span> {error}
          <button className="btn btn-sm btn-secondary" onClick={fetchActiveAllocation} style={{ marginLeft: '1rem' }}>
            Retry
          </button>
        </div>
      )}

      {/* No allocation */}
      {!loading && !error && !allocationData?.hasActiveAllocation && (
        <div className="empty-state-card">
          <div className="empty-icon">📋</div>
          <h2>No Active Room Allocation</h2>
          <p>Room allocation has not been generated yet or the previous allocation has expired.</p>
          <p>Please contact the hostel warden or check back later.</p>
          <a href="/admin/login" className="btn btn-primary">Admin Login →</a>
        </div>
      )}

      {/* Allocation Display */}
      {allocationData?.hasActiveAllocation && (
        <AllocationDisplay
          allocation={allocationData.allocation}
          onRefresh={fetchActiveAllocation}
        />
      )}
    </div>
  );
};

export default HomePage;
