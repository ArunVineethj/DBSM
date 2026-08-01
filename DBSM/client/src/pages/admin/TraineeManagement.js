import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useNotification } from '../../context/NotificationContext';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const LOCATIONS = [
  'Tamil Nadu', 'Kerala', 'Karnataka', 'Meghalaya', 'Assam',
  'Jharkhand', 'West Bengal', 'Odisha', 'Manipur', 'Nagaland',
  'Mizoram', 'Tripura', 'Sikkim', 'Arunachal Pradesh', 'Andhra Pradesh',
  'Telangana', 'Maharashtra', 'Goa', 'Bihar', 'Uttar Pradesh', 'Other'
];

const emptyForm = { name: '', fromLocation: '', gender: 'Boys' };

const TraineeForm = ({ form, onChange, onSubmit, loading, submitLabel, onCancel }) => (
  <form onSubmit={onSubmit} noValidate className="trainee-form">
    <div className="form-group">
      <label className="form-label">Full Name *</label>
      <input
        className="form-input"
        type="text"
        name="name"
        value={form.name}
        onChange={onChange}
        placeholder="Enter trainee full name"
        required
        disabled={loading}
      />
    </div>
    <div className="form-group">
      <label className="form-label">From Location (State) *</label>
      <select
        className="form-input"
        name="fromLocation"
        value={form.fromLocation}
        onChange={onChange}
        required
        disabled={loading}
      >
        <option value="">-- Select State --</option>
        {LOCATIONS.map(loc => <option key={loc} value={loc}>{loc}</option>)}
      </select>
    </div>
    <div className="form-group">
      <label className="form-label">Gender *</label>
      <div className="radio-group">
        {['Boys', 'Girls'].map(g => (
          <label key={g} className={`radio-label ${form.gender === g ? 'radio-selected' : ''}`}>
            <input
              type="radio"
              name="gender"
              value={g}
              checked={form.gender === g}
              onChange={onChange}
              disabled={loading}
            />
            {g === 'Boys' ? '🧑 Boys' : '👩 Girls'}
          </label>
        ))}
      </div>
    </div>
    <div className="modal-actions">
      <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={loading}>Cancel</button>
      <button type="submit" className="btn btn-primary" disabled={loading || !form.name || !form.fromLocation}>
        {loading ? <><span className="btn-spinner"></span> Saving...</> : submitLabel}
      </button>
    </div>
  </form>
);

const TraineeTable = ({ trainees, gender, onEdit, onDelete }) => {
  const [search, setSearch] = useState('');
  const [locFilter, setLocFilter] = useState('all');

  const locations = [...new Set(trainees.map(t => t.fromLocation))].sort();
  const filtered = trainees.filter(t => {
    const matchSearch = t.name.toLowerCase().includes(search.toLowerCase());
    const matchLoc = locFilter === 'all' || t.fromLocation === locFilter;
    return matchSearch && matchLoc;
  });

  const isBoys = gender === 'Boys';

  return (
    <div className={`trainee-panel ${isBoys ? 'panel-boys' : 'panel-girls'}`}>
      <div className="trainee-panel-header">
        <div className="panel-title">
          <span className="panel-gender-icon">{isBoys ? '🧑' : '👩'}</span>
          <h2>{isBoys ? 'Boys' : 'Girls'} Trainees</h2>
          <span className="panel-count">{trainees.length}</span>
        </div>
      </div>

      {/* Filters */}
      <div className="panel-filters">
        <input
          className="form-input filter-search"
          type="text"
          placeholder={`Search ${gender.toLowerCase()} trainees...`}
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select
          className="form-input filter-select"
          value={locFilter}
          onChange={e => setLocFilter(e.target.value)}
        >
          <option value="all">All Locations</option>
          {locations.map(l => <option key={l} value={l}>{l}</option>)}
        </select>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="panel-empty">
          <span>{isBoys ? '🧑' : '👩'}</span>
          <p>{trainees.length === 0 ? `No ${gender.toLowerCase()} trainees added yet.` : 'No trainees match your search.'}</p>
        </div>
      ) : (
        <div className="table-scroll">
          <table className="data-table" aria-label={`${gender} trainees table`}>
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Location</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((t, i) => (
                <tr key={t._id}>
                  <td className="td-num">{i + 1}</td>
                  <td className="td-name">{t.name}</td>
                  <td><span className="location-badge">{t.fromLocation}</span></td>
                  <td className="td-actions">
                    <button
                      className="btn btn-sm btn-edit"
                      onClick={() => onEdit(t)}
                      aria-label={`Edit ${t.name}`}
                    >✏ Edit</button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => onDelete(t)}
                      aria-label={`Delete ${t.name}`}
                    >🗑 Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

const TraineeManagement = () => {
  const { showNotification } = useNotification();
  const [boys, setBoys] = useState([]);
  const [girls, setGirls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [addGender, setAddGender] = useState('Boys');
  const [addForm, setAddForm] = useState(emptyForm);

  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchTrainees = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/trainees');
      setBoys(res.data.boys || []);
      setGirls(res.data.girls || []);
    } catch {
      showNotification('Error loading trainees', 'error');
    } finally {
      setLoading(false);
    }
  }, [showNotification]);

  useEffect(() => { fetchTrainees(); }, [fetchTrainees]);

  // ── Add ──
  const openAddModal = (gender) => {
    setAddGender(gender);
    setAddForm({ ...emptyForm, gender });
    setShowAddModal(true);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!addForm.name.trim() || !addForm.fromLocation) return;
    try {
      setFormLoading(true);
      await axios.post('/api/trainees', addForm);
      showNotification(`${addForm.name} added successfully!`, 'success');
      setShowAddModal(false);
      setAddForm(emptyForm);
      fetchTrainees();
    } catch (err) {
      showNotification(err?.response?.data?.message || 'Error adding trainee', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  // ── Edit ──
  const openEditModal = (trainee) => {
    setEditId(trainee._id);
    setEditForm({ name: trainee.name, fromLocation: trainee.fromLocation, gender: trainee.gender });
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editForm.name.trim() || !editForm.fromLocation) return;
    try {
      setFormLoading(true);
      await axios.put(`/api/trainees/${editId}`, editForm);
      showNotification('Trainee updated successfully!', 'success');
      setShowEditModal(false);
      fetchTrainees();
    } catch (err) {
      showNotification(err?.response?.data?.message || 'Error updating trainee', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  // ── Delete ──
  const openDeleteDialog = (trainee) => {
    setDeleteTarget(trainee);
    setShowDeleteDialog(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await axios.delete(`/api/trainees/${deleteTarget._id}`);
      showNotification(`${deleteTarget.name} deleted successfully.`, 'success');
      fetchTrainees();
    } catch {
      showNotification('Error deleting trainee', 'error');
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-screen">
          <div className="loading-spinner"></div>
          <p>Loading trainees...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container admin-page">
      {/* Header */}
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Trainee Management</h1>
          <p className="admin-page-sub">Manage boys and girls trainee records</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-boys" onClick={() => openAddModal('Boys')}>
            + Add Boy Trainee
          </button>
          <button className="btn btn-girls" onClick={() => openAddModal('Girls')}>
            + Add Girl Trainee
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="trainee-summary-bar">
        <span className="summary-item summary-total">👥 Total: <strong>{boys.length + girls.length}</strong></span>
        <span className="summary-item summary-boys">🧑 Boys: <strong>{boys.length}</strong></span>
        <span className="summary-item summary-girls">👩 Girls: <strong>{girls.length}</strong></span>
      </div>

      {/* Two-column layout */}
      <div className="trainee-columns">
        <TraineeTable
          trainees={boys}
          gender="Boys"
          onEdit={openEditModal}
          onDelete={openDeleteDialog}
        />
        <TraineeTable
          trainees={girls}
          gender="Girls"
          onEdit={openEditModal}
          onDelete={openDeleteDialog}
        />
      </div>

      {/* Add Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => { setShowAddModal(false); setAddForm(emptyForm); }}
        title={`+ Add ${addGender} Trainee`}
        size="sm"
      >
        <TraineeForm
          form={addForm}
          onChange={e => setAddForm({ ...addForm, [e.target.name]: e.target.value })}
          onSubmit={handleAddSubmit}
          loading={formLoading}
          submitLabel="Add Trainee"
          onCancel={() => { setShowAddModal(false); setAddForm(emptyForm); }}
        />
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="✏ Edit Trainee"
        size="sm"
      >
        <TraineeForm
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
        title="Delete Trainee"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        confirmClass="btn-danger"
      />
    </div>
  );
};

export default TraineeManagement;
