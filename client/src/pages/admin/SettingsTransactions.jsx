import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';
import api from '../../services/api';

export default function SettingsTransactions() {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);
  const [newTransaction, setNewTransaction] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const loadTransactions = async () => {
    try {
      const res = await api.get('/transactions');
      setTransactions(res.data);
    } catch (error) {
      console.error('Failed to load transactions:', error);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, []);

  const handleTransactionChange = (id, value) => {
    setTransactions((prev) =>
      prev.map((item) => (item.id === id ? { ...item, name: value } : item))
    );
  };

  const handleSaveTransaction = async (id, name) => {
    setSaving(true);
    setMessage('');
    try {
      await api.put(`/transactions/${id}`, { name });
      setMessage('Transaction updated successfully.');
      await loadTransactions();
    } catch (error) {
      console.error(error);
      setMessage('Failed to update transaction.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddTransaction = async (e) => {
    e.preventDefault();
    if (!newTransaction.trim()) return;

    setSaving(true);
    setMessage('');
    try {
      await api.post('/transactions', { name: newTransaction });
      setNewTransaction('');
      setMessage('New transaction added successfully.');
      await loadTransactions();
    } catch (error) {
      console.error(error);
      setMessage('Failed to add transaction.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleTransaction = async (id, isActive) => {
    setSaving(true);
    setMessage('');
    try {
      await api.put(`/transactions/${id}/status`, { is_active: !isActive });
      setMessage(!isActive ? 'Transaction enabled.' : 'Transaction disabled.');
      await loadTransactions();
    } catch (error) {
      console.error(error);
      setMessage('Failed to update transaction.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTransaction = async (id) => {
    if (!window.confirm('Delete this transaction type?')) return;

    setSaving(true);
    setMessage('');
    try {
      await api.delete(`/transactions/${id}`);
      setMessage('Transaction deleted successfully.');
      await loadTransactions();
    } catch (error) {
      console.error(error);
      setMessage('Failed to delete transaction.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div className="admin-page-content">
        <div className="settings-subpage-header">
          <h1 className="admin-page-title">Transaction Type</h1>
          <button className="settings-back-btn" onClick={() => navigate('/admin/settings')}>
            Back
          </button>
        </div>

        <div className="admin-panel-card">
          <form className="admin-add-counter-form" onSubmit={handleAddTransaction}>
            <input
              className="admin-add-counter-input"
              type="text"
              placeholder="Enter new transaction type"
              value={newTransaction}
              onChange={(e) => setNewTransaction(e.target.value)}
            />
            <button className="admin-save-btn" type="submit" disabled={saving}>
              Add Transaction
            </button>
          </form>

          <div className="admin-dynamic-counter-list">
            {transactions.map((item) => (
              <div
                key={item.id}
                className={`admin-dynamic-counter-item ${item.is_active ? '' : 'counter-disabled'}`}
              >
                <div className="admin-counter-input-wrap">
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) => handleTransactionChange(item.id, e.target.value)}
                    disabled={!item.is_active}
                  />
                  <span className={`admin-counter-status ${item.is_active ? 'active' : 'inactive'}`}>
                    {item.is_active ? 'Active' : 'Disabled'}
                  </span>
                </div>

                <div className="admin-dynamic-counter-actions">
                  <button
                    type="button"
                    className="admin-save-btn"
                    onClick={() => handleSaveTransaction(item.id, item.name)}
                    disabled={saving || !item.is_active}
                  >
                    Save
                  </button>

                  <button
                    type="button"
                    className="admin-toggle-btn"
                    onClick={() => handleToggleTransaction(item.id, item.is_active)}
                    disabled={saving}
                  >
                    {item.is_active ? 'Disable' : 'Enable'}
                  </button>

                  <button
                    type="button"
                    className="admin-delete-btn"
                    onClick={() => handleDeleteTransaction(item.id)}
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