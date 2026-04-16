import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout';

export default function Settings() {
  const navigate = useNavigate();

  return (
    <AdminLayout>
      <div className="admin-page-content">
        <h1 className="admin-page-title">Settings</h1>

        <div className="settings-menu-wrap">
          <button
            className="settings-menu-btn"
            onClick={() => navigate('/admin/settings/counters')}
          >
            Counters
          </button>

          <button
            className="settings-menu-btn"
            onClick={() => navigate('/admin/settings/transactions')}
          >
            Transaction Type
          </button>

          <button
            className="settings-menu-btn"
            onClick={() => navigate('/admin/settings/reset')}
          >
            Reset Settings
          </button>

          <button
            className="settings-menu-btn"
            onClick={() => navigate('/admin/settings/user')}
          >
            User Settings
          </button>
        </div>
      </div>
    </AdminLayout>
  );
}