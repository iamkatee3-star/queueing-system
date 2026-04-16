import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import api from '../../services/api';

export default function SettingsCounters() {
  const navigate = useNavigate();
  const [counters, setCounters] = useState([]);
  const [newCounter, setNewCounter] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const loadCounters = async () => {
    try {
      const res = await api.get('/counters');
      setCounters(res.data);
    } catch (error) {
      console.error('Failed to load counters:', error);
    }
  };

  useEffect(() => {
    loadCounters();
  }, []);

  const handleCounterChange = (id, value) => {
    setCounters((prev) =>
      prev.map((counter) =>
        counter.id === id ? { ...counter, name: value } : counter
      )
    );
  };

  const handleSaveCounter = async (id, name) => {
    setSaving(true);
    setMessage('');
    try {
      await api.put(`/counters/${id}`, { name });
      setMessage('Counter updated successfully.');
      await loadCounters();
    } catch (error) {
      console.error(error);
      setMessage('Failed to update counter.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddCounter = async (e) => {
    e.preventDefault();
    if (!newCounter.trim()) return;

    setSaving(true);
    setMessage('');
    try {
      await api.post('/counters', { name: newCounter });
      setNewCounter('');
      setMessage('New counter added successfully.');
      await loadCounters();
    } catch (error) {
      console.error(error);
      setMessage('Failed to add counter.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleCounter = async (id, isActive) => {
    setSaving(true);
    setMessage('');
    try {
      await api.put(`/counters/${id}/status`, { is_active: !isActive });
      setMessage(!isActive ? 'Counter enabled.' : 'Counter disabled.');
      await loadCounters();
    } catch (error) {
      console.error(error);
      setMessage('Failed to update counter.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCounter = async (id) => {
    if (!window.confirm('Delete this counter?')) return;

    setSaving(true);
    setMessage('');
    try {
      await api.delete(`/counters/${id}`);
      setMessage('Counter deleted successfully.');
      await loadCounters();
    } catch (error) {
      console.error(error);
      setMessage(error?.response?.data?.error || 'Failed to delete counter.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div className="admin-page-content">
        <div className="settings-subpage-header">
          <h1 className="admin-page-title">Counters</h1>
          <button className="settings-back-btn" onClick={() => navigate('/admin/settings')}>
            Back
          </button>
        </div>

        <div className="admin-panel-card">
          <form className="admin-add-counter-form" onSubmit={handleAddCounter}>
            <input
              className="admin-add-counter-input"
              type="text"
              placeholder="Enter new counter name"
              value={newCounter}
              onChange={(e) => setNewCounter(e.target.value)}
            />
            <button className="admin-save-btn" type="submit" disabled={saving}>
              Add Counter
            </button>
          </form>

          <div className="admin-dynamic-counter-list">
            {counters.map((counter) => (
              <div
                key={counter.id}
                className={`admin-dynamic-counter-item ${counter.is_active ? '' : 'counter-disabled'}`}
              >
                <div className="admin-counter-input-wrap">
                  <input
                    type="text"
                    value={counter.name}
                    onChange={(e) => handleCounterChange(counter.id, e.target.value)}
                    disabled={!counter.is_active}
                  />
                  <span className={`admin-counter-status ${counter.is_active ? 'active' : 'inactive'}`}>
                    {counter.is_active ? 'Active' : 'Disabled'}
                  </span>
                </div>

                <div className="admin-dynamic-counter-actions">
                  <button
                    type="button"
                    className="admin-save-btn"
                    onClick={() => handleSaveCounter(counter.id, counter.name)}
                    disabled={saving || !counter.is_active}
                  >
                    Save
                  </button>

                  <button
                    type="button"
                    className="admin-toggle-btn"
                    onClick={() => handleToggleCounter(counter.id, counter.is_active)}
                    disabled={saving}
                  >
                    {counter.is_active ? 'Disable' : 'Enable'}
                  </button>

                  <button
                    type="button"
                    className="admin-delete-btn"
                    onClick={() => handleDeleteCounter(counter.id)}
                    disabled={saving}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {message ? <p className="admin-settings-message">{message}</p> : null}
        </div>
      </div>
    </AdminLayout>
  );
}