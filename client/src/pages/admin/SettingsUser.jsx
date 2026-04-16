import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import api from '../../services/api';

export default function SettingsUser() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: '',
    password: ''
  });
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const loadUserSettings = async () => {
    try {
      const res = await api.get('/admin/user-settings');
      setForm({
        username: res.data.username || '',
        password: res.data.password || ''
      });
    } catch (error) {
      console.error('Failed to load user settings:', error);
    }
  };

  useEffect(() => {
    loadUserSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      await api.put('/admin/user-settings', form);
      setMessage('User settings updated successfully.');
    } catch (error) {
      console.error(error);
      setMessage('Failed to update user settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div className="admin-page-content">
        <div className="settings-subpage-header">
          <h1 className="admin-page-title">User Settings</h1>
          <button className="settings-back-btn" onClick={() => navigate('/admin/settings')}>
            Back
          </button>
        </div>

        <div className="admin-panel-card">
          <form className="admin-settings-form" onSubmit={handleSave}>
            <div className="admin-settings-grid">
              <div className="admin-settings-field">
                <label htmlFor="username">Admin Username</label>
                <input
                  id="username"
                  name="username"
                  type="text"
                  value={form.username}
                  onChange={handleChange}
                />
              </div>

              <div className="admin-settings-field">
                <label htmlFor="password">Admin Password</label>
                <input
                  id="password"
                  name="password"
                  type="text"
                  value={form.password}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="admin-settings-actions">
              <button className="admin-save-btn" type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save User Settings'}
              </button>
            </div>

            {message ? <p className="admin-settings-message">{message}</p> : null}
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}