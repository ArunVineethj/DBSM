import React, { useState } from 'react';

const RoomCard = ({ roomAlloc, index }) => {
  const [expanded, setExpanded] = useState(true);
  const occupancy = roomAlloc.assignedTrainees.length;
  const pct = Math.round((occupancy / roomAlloc.capacity) * 100);
  const isBoys = roomAlloc.genderType === 'Boys';

  // Group trainees by location for easy reading
  const byLocation = {};
  roomAlloc.assignedTrainees.forEach(t => {
    if (!byLocation[t.fromLocation]) byLocation[t.fromLocation] = [];
    byLocation[t.fromLocation].push(t.name);
  });

  return (
    <div className={`room-card ${isBoys ? 'room-boys' : 'room-girls'}`}>
      <div
        className="room-card-header"
        onClick={() => setExpanded(!expanded)}
        role="button"
        tabIndex={0}
        onKeyDown={e => e.key === 'Enter' && setExpanded(!expanded)}
        aria-expanded={expanded}
      >
        <div className="room-card-title">
          <span className="room-gender-badge">{isBoys ? '🧑 Boys' : '👩 Girls'}</span>
          <h3 className="room-name">
            Room {roomAlloc.roomNumber}
            <span className="room-codename">{roomAlloc.roomName}</span>
          </h3>
        </div>
        <div className="room-card-meta">
          <span className="room-occupancy">
            {occupancy} / {roomAlloc.capacity}
          </span>
          <div className="room-progress-bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <div
              className="room-progress-fill"
              style={{ width: `${pct}%`, background: pct >= 90 ? '#e74c3c' : pct >= 70 ? '#f39c12' : '#27ae60' }}
            ></div>
          </div>
          <span className="room-pct">{pct}%</span>
          <span className="room-toggle-icon">{expanded ? '▲' : '▼'}</span>
        </div>
      </div>

      {expanded && (
        <div className="room-card-body">
          {occupancy === 0 ? (
            <p className="room-empty">No trainees assigned to this room.</p>
          ) : (
            <table className="trainee-table" aria-label={`Trainees in Room ${roomAlloc.roomNumber}`}>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>From</th>
                </tr>
              </thead>
              <tbody>
                {roomAlloc.assignedTrainees.map((trainee, i) => (
                  <tr key={i} className={i % 2 === 0 ? 'row-even' : 'row-odd'}>
                    <td className="td-num">{i + 1}</td>
                    <td className="td-name">{trainee.name}</td>
                    <td className="td-location">
                      <span className="location-badge">{trainee.fromLocation}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Location summary chips */}
          {occupancy > 0 && (
            <div className="location-summary">
              {Object.entries(byLocation).map(([loc, names]) => (
                <span key={loc} className="loc-chip" title={names.join(', ')}>
                  {loc} <span className="loc-count">{names.length}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const AllocationDisplay = ({ allocation, onRefresh }) => {
  const [activeTab, setActiveTab] = useState('all');

  const boysRooms = allocation.allocations.filter(a => a.genderType === 'Boys');
  const girlsRooms = allocation.allocations.filter(a => a.genderType === 'Girls');

  const displayRooms =
    activeTab === 'boys' ? boysRooms :
    activeTab === 'girls' ? girlsRooms :
    allocation.allocations;

  return (
    <section className="allocation-section">
      <div className="allocation-header">
        <div>
          <h2 className="section-title">Current Room Allocations</h2>
          <p className="section-subtitle">
            Generated on{' '}
            <strong>
              {new Date(allocation.allocationDate).toLocaleDateString('en-IN', {
                weekday: 'short', year: 'numeric', month: 'long', day: 'numeric'
              })}
            </strong>
          </p>
        </div>
        <button className="btn btn-refresh" onClick={onRefresh} aria-label="Refresh allocation data">
          🔄 Refresh
        </button>
      </div>

      {/* Tab Filter */}
      <div className="allocation-tabs" role="tablist">
        {[
          { key: 'all', label: `All Rooms (${allocation.allocations.length})` },
          { key: 'boys', label: `Boys (${boysRooms.length} rooms)` },
          { key: 'girls', label: `Girls (${girlsRooms.length} rooms)` },
        ].map(tab => (
          <button
            key={tab.key}
            role="tab"
            aria-selected={activeTab === tab.key}
            className={`tab-btn ${activeTab === tab.key ? 'tab-active' : ''}`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Room Cards Grid */}
      <div className="rooms-grid" role="tabpanel">
        {displayRooms.length === 0 ? (
          <div className="empty-state-card">
            <div className="empty-icon">🚪</div>
            <p>No rooms in this category.</p>
          </div>
        ) : (
          displayRooms.map((roomAlloc, idx) => (
            <RoomCard key={roomAlloc.room || idx} roomAlloc={roomAlloc} index={idx} />
          ))
        )}
      </div>
    </section>
  );
};

export default AllocationDisplay;
