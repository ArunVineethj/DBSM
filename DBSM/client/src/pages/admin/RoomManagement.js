import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useNotification } from '../../context/NotificationContext';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const emptyForm = { roomNumber: '', roomName: '', capacity: '', genderType: 'Boys' };

const RoomForm = ({ form, onChange, onSubmit, loading, submitLabel, onCancel }) => (
  <form onSubmit={onSubmit} noValidate className="room-form">
    <div className="form-row">
      <div className="form-group">
        <label className="form-label">Room Number *</label>
        <input
          className="form-input"
          type="text"
          name="roomNumber"
          value={form.roomNumber}
          onChange={onChange}
          placeholder="e.g. Room 1, B-101"
          required
          disabled={loading}
        />
      </div>
      <div className="form-group">
        <label className="form-label">Room Name / Code *</label>
        <input
          className="form-input"
          type="text"
          name="roomName"
          value={form.roomName}
          onChange={onChange}
          placeholder="e.g. AAA, Alpha"
          required
          disabled={loading}
        />
      </div>
    </div>
    <div className="form-row">
      <div className="form-group">
        <label className="form-label">Capacity (Max Members) *</label>
        <input
          className="form-input"
          type="number"
          name="capacity"
          value={form.capacity}
          onChange={onChange}
          placeholder="e.g. 5"
          min="1"
          max="20"
          required
          disabled={loading}
        />
      </div>
      <div className="form-group">
        <label className="form-label">Gender Type *</label>
        <div className="radio-group">
          {['Boys', 'Girls'].map(g => (
            <label key={g} className={`radio-label ${form.genderType === g ? 'radio-selected' : ''}`}>
              <input
                type="radio"
                name="genderType"
                value={g}
                checked={form.genderType === g}
                onChange={onChange}
                disabled={loading}
              />
              {g === 'Boys' ? '🧑 Boys' : '👩 Girls'}
            </label>
          ))}
        </div>
      </div>
    </div>
    <div className="modal-actions">
      <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={loading}>Cancel</button>
      <button
        type="submit"
        className="btn btn-primary"
        disabled={loading || !form.roomNumber || !form.roomName || !form.capacity}
      >
        {loading ? <><span className="btn-spinner"></span> Saving...</> : submitLabel}
      </button>
    </div>
  </form>
);

const RoomCard = ({ room, onEdit, onDelete }) => {
  const isBoys = room.genderType === 'Boys';
  return (
    <div className={`room-mgmt-card ${isBoys ? 'mgmt-room-boys' : 'mgmt-room-girls'}`}>
      <div className="room-mgmt-top">
        <div className="room-mgmt-info">
          <span className={`room-mgmt-badge ${isBoys ? 'badge-boys' : 'badge-girls'}`}>
            {isBoys ? '🧑 Boys' : '👩 Girls'}
          </span>
          <h3 className="room-mgmt-number">Room {room.roomNumber}</h3>
          <span className="room-mgmt-name">{room.roomName}</span>
        </div>
        <div className="room-mgmt-capacity">
          <span className="capacity-value">{room.capacity}</span>
          <span className="capacity-label">Capacity</span>
        </div>
      </div>
      <div className="room-mgmt-actions">
        <button className="btn btn-sm btn-edit" onClick={() => onEdit(room)} aria-label={`Edit room ${room.roomNumber}`}>
          ✏ Edit
        </button>
        <button className="btn btn-sm btn-danger" onClick={() => onDelete(room)} aria-label={`Delete room ${room.roomNumber}`}>
          🗑 Delete
        </button>
      </div>
    </div>
  );
};

const RoomManagement = () => {
  const { showNotification } = useNotification();
  const [rooms, setRooms] = useState({ boysRooms: [], girlsRooms: [] });
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('all');

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState(emptyForm);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchRooms = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/rooms');
      setRooms({ boysRooms: res.data.boysRooms || [], girlsRooms: res.data.girlsRooms || [] });
      setStats({
        total: res.data.count,
        boysRooms: res.data.boysRoomsCount,
        girlsRooms: res.data.girlsRoomsCount,
        totalCapacity: res.data.totalCapacity,
        boysCapacity: res.data.totalBoysCapacity,
        girlsCapacity: res.data.totalGirlsCapacity,
      });
    } catch {
      showNotification('Error loading rooms', 'error');
    } finally {
      setLoading(false);
    }
  }, [showNotification]);

  useEffect(() => { fetchRooms(); }, [fetchRooms]);

  // ── Add ──
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    try {
      setFormLoading(true);
      await axios.post('/api/rooms', {
        ...addForm,
        capacity: parseInt(addForm.capacity)
      });
      showNotification(`Room ${addForm.roomNumber} added successfully!`, 'success');
      setShowAddModal(false);
      setAddForm(emptyForm);
      fetchRooms();
    } catch (err) {
      showNotification(err?.response?.data?.message || 'Error adding room', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  // ── Edit ──
  const openEditModal = (room) => {
    setEditId(room._id);
    setEditForm({
      roomNumber: room.roomNumber,
      roomName: room.roomName,
      capacity: String(room.capacity),
      genderType: room.genderType
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      setFormLoading(true);
      await axios.put(`/api/rooms/${editId}`, {
        ...editForm,
        capacity: parseInt(editForm.capacity)
      });
      showNotification('Room updated successfully!', 'success');
      setShowEditModal(false);
      fetchRooms();
    } catch (err) {
      showNotification(err?.response?.data?.message || 'Error updating room', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  // ── Delete ──
  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await axios.delete(`/api/rooms/${deleteTarget._id}`);
      showNotification(`Room ${deleteTarget.roomNumber} deleted.`, 'success');
      fetchRooms();
    } catch {
      showNotification('Error deleting room', 'error');
    }
  };

  const displayRooms =
    activeTab === 'boys' ? rooms.boysRooms :
    activeTab === 'girls' ? rooms.girlsRooms :
    [...rooms.boysRooms, ...rooms.girlsRooms];

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-screen">
          <div className="loading-spinner"></div>
          <p>Loading rooms...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container admin-page">
      {/* Header */}
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Room Management</h1>
          <p className="admin-page-sub">Configure hostel rooms, capacity, and gender types</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setAddForm(emptyForm); setShowAddModal(true); }}>
          + Add New Room
        </button>
      </div>

      {/* Stats */}
      <div className="room-stats-bar">
        <div className="room-stat-item">
          <span className="room-stat-val">{stats.total || 0}</span>
          <span className="room-stat-lab">Total Rooms</span>
        </div>
        <div className="room-stat-item stat-boys">
          <span className="room-stat-val">{stats.boysRooms || 0}</span>
          <span className="room-stat-lab">Boys Rooms</span>
        </div>
        <div className="room-stat-item stat-girls">
          <span className="room-stat-val">{stats.girlsRooms || 0}</span>
          <span className="room-stat-lab">Girls Rooms</span>
        </div>
        <div className="room-stat-item">
          <span className="room-stat-val">{stats.totalCapacity || 0}</span>
          <span className="room-stat-lab">Total Capacity</span>
        </div>
        <div className="room-stat-item stat-boys">
          <span className="room-stat-val">{stats.boysCapacity || 0}</span>
          <span className="room-stat-lab">Boys Capacity</span>
        </div>
        <div className="room-stat-item stat-girls">
          <span className="room-stat-val">{stats.girlsCapacity || 0}</span>
          <span className="room-stat-lab">Girls Capacity</span>
        </div>
      </div>

      {/* Tab Filter */}
      <div className="allocation-tabs">
        {[
          { key: 'all', label: `All (${rooms.boysRooms.length + rooms.girlsRooms.length})` },
          { key: 'boys', label: `Boys (${rooms.boysRooms.length})` },
          { key: 'girls', label: `Girls (${rooms.girlsRooms.length})` },
        ].map(tab => (
          <button
            key={tab.key}
            className={`tab-btn ${activeTab === tab.key ? 'tab-active' : ''}`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Room Cards */}
      {displayRooms.length === 0 ? (
        <div className="empty-state-card">
          <div className="empty-icon">🚪</div>
          <h2>No Rooms Yet</h2>
          <p>Add rooms using the button above to get started.</p>
        </div>
      ) : (
        <div className="rooms-mgmt-grid">
          {displayRooms.map(room => (
            <RoomCard
              key={room._id}
              room={room}
              onEdit={openEditModal}
              onDelete={(r) => { setDeleteTarget(r); setShowDeleteDialog(true); }}
            />
          ))}
        </div>
      )}

      {/* Add Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => { setShowAddModal(false); setAddForm(emptyForm); }}
        title="+ Add New Room"
        size="md"
      >
        <RoomForm
          form={addForm}
          onChange={e => setAddForm({ ...addForm, [e.target.name]: e.target.value })}
          onSubmit={handleAddSubmit}
          loading={formLoading}
          submitLabel="Add Room"
          onCancel={() => { setShowAddModal(false); setAddForm(emptyForm); }}
        />
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="✏ Edit Room"
        size="md"
      >
        <RoomForm
          form={editForm}
          onChange={e => setEditForm({ ...editForm, [e.target.name]: e.target.value })}
          onSubmit={handleEditSubmit}
          loading={formLoading}
          submitLabel="Save Changes"
          onCancel={() => setShowEditModal(false)}
        />
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        title="Delete Room"
        message={`Are you sure you want to delete Room ${deleteTarget?.roomNumber} (${deleteTarget?.roomName})? This cannot be undone.`}
        confirmText="Delete Room"
        confirmClass="btn-danger"
      />
    </div>
  );
};

export default RoomManagement;
