import React from 'react';

const StatsBar = ({ allocation }) => {
  if (!allocation) return null;

  const stats = [
    { label: 'Total Allocated', value: allocation.totalTraineesAllocated, icon: '👥', color: 'stat-blue' },
    { label: 'Boys', value: allocation.boysAllocated, icon: '🧑', color: 'stat-teal' },
    { label: 'Girls', value: allocation.girlsAllocated, icon: '👩', color: 'stat-pink' },
    { label: 'Rooms Used', value: allocation.totalRoomsUsed, icon: '🚪', color: 'stat-green' },
  ];

  return (
    <section className="stats-bar" aria-label="Allocation statistics">
      <div className="stats-grid">
        {stats.map((stat, idx) => (
          <div key={idx} className={`stat-card ${stat.color}`}>
            <span className="stat-icon" aria-hidden="true">{stat.icon}</span>
            <div className="stat-details">
              <span className="stat-value">{stat.value}</span>
              <span className="stat-label">{stat.label}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default StatsBar;
