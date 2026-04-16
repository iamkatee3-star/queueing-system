import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import api from '../../services/api';

export default function SettingsReset() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    is_enabled: false,
    reset_type: 'weekly',
    weekly_day: 'Monday',
    monthly_day: 1,
    yearly_month: 'January',
    yearly_day: 1,
    reset_time: '08:00'
  });

  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const weekDays = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday'
  ];

  const months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December'
  ];

  const loadResetSettings = async () => {
    try {
      const res = await api.get('/reset-settings');

      setForm({
        is_enabled: res.data.is_enabled === 1 || res.data.is_enabled === true,
        reset_type: res.data.reset_type || 'weekly',
        weekly_day: res.data.weekly_day || 'Monday',
        monthly_day: res.data.monthly_day || 1,
        yearly_month: res.data.yearly_month || 'January',
        yearly_day: res.data.yearly_day || 1,
        reset_time: res.data.reset_time || '08:00'
      });
    } catch (error) {
      console.error('Failed to load reset settings:', error);
    }
  };

  useEffect(() => {
    loadResetSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSaveSchedule = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      await api.put('/reset-settings', form);
      setMessage('Reset schedule saved successfully.');
    } catch (error) {
      console.error(error);
      setMessage('Failed to save reset schedule.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetNow = async () => {
    const confirmReset = window.confirm(
      'Are you sure you want to reset all queue records now?'
    );

    if (!confirmReset) return;

    setSaving(true);
    setMessage('');

    try {
      await api.delete('/queues/reset');
      setMessage('All queue records have been reset successfully.');
    } catch (error) {
      console.error(error);
      setMessage('Failed to reset queue records.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div className="admin-page-content">
        <div className="settings-subpage-header">
          <h1 className="admin-page-title">Reset Settings</h1>
          <button
            className="settings-back-btn"
            onClick={() => navigate('/admin/settings')}
          >
            Back
          </button>
        </div>

        <div className="admin-panel-card">
          <form className="admin-settings-form" onSubmit={handleSaveSchedule}>
            <div className="admin-settings-field checkbox-field">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="is_enabled"
                  checked={form.is_enabled}
                  onChange={handleChange}
                />
                Enable Auto Reset
              </label>
            </div>

            <div className="admin-settings-grid">
              <div className="admin-settings-field">
                <label htmlFor="reset_type">Reset Type</label>
                <select
                  id="reset_type"
                  name="reset_type"
                  value={form.reset_type}
                  onChange={handleChange}
                >
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>

              <div className="admin-settings-field">
                <label htmlFor="reset_time">Time</label>
                <input
                  id="reset_time"
                  name="reset_time"
                  type="time"
                  value={form.reset_time}
                  onChange={handleChange}
                />
              </div>
            </div>

            {form.reset_type === 'weekly' && (
              <div className="admin-settings-grid">
                <div className="admin-settings-field">
                  <label htmlFor="weekly_day">Day of Week</label>
                  <select
                    id="weekly_day"
                    name="weekly_day"
                    value={form.weekly_day}
                    onChange={handleChange}
                  >
                    {weekDays.map((day) => (
                      <option key={day} value={day}>
                        {day}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {form.reset_type === 'monthly' && (
              <div className="admin-settings-grid">
                <div className="admin-settings-field">
                  <label htmlFor="monthly_day">Day of Month</label>
                  <input
                    id="monthly_day"
                    name="monthly_day"
                    type="number"
                    min="1"
                    max="31"
                    value={form.monthly_day}
                    onChange={handleChange}
                  />
                </div>
              </div>
            )}

            {form.reset_type === 'yearly' && (
              <div className="admin-settings-grid">
                <div className="admin-settings-field">
                  <label htmlFor="yearly_month">Month</label>
                  <select
                    id="yearly_month"
                    name="yearly_month"
                    value={form.yearly_month}
                    onChange={handleChange}
                  >
                    {months.map((month) => (
                      <option key={month} value={month}>
                        {month}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="admin-settings-field">
                  <label htmlFor="yearly_day">Day</label>
                  <input
                    id="yearly_day"
                    name="yearly_day"
                    type="number"
                    min="1"
                    max="31"
                    value={form.yearly_day}
                    onChange={handleChange}
                  />
                </div>
              </div>
            )}

            <div className="admin-settings-actions reset-settings-actions">
              <button className="admin-save-btn" type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save Schedule'}
              </button>

              <button
                type="button"
                className="admin-reset-btn"
                onClick={handleResetNow}
                disabled={saving}
              >
                Reset Now
              </button>
            </div>

            {message ? <p className="admin-settings-message">{message}</p> : null}
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}