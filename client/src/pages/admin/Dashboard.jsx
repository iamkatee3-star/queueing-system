import { useEffect, useMemo, useState } from 'react';
import api from '../../services/api';
import AdminLayout from '../../components/AdminLayout';

export default function Dashboard() {
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    serving: 0,
    completed: 0,
    cancelled: 0
  });

  const [queues, setQueues] = useState([]);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [statsRes, queuesRes] = await Promise.all([
          api.get('/dashboard'),
          api.get('/queues')
        ]);

        setStats({
          total: statsRes.data.total || 0,
          pending: statsRes.data.pending || 0,
          serving: statsRes.data.serving || 0,
          completed: statsRes.data.completed || 0,
          cancelled: statsRes.data.cancelled || 0
        });

        setQueues(Array.isArray(queuesRes.data) ? queuesRes.data : []);
      } catch (error) {
        console.error('Failed to load dashboard:', error);
      }
    };

    loadDashboard();
  }, []);

  const recentQueues = useMemo(() => {
    return [...queues].reverse().slice(0, 6);
  }, [queues]);

  const chartData = [
    { label: 'Pending', value: stats.pending },
    { label: 'Serving', value: stats.serving },
    { label: 'Completed', value: stats.completed },
    { label: 'Cancelled', value: stats.cancelled }
  ];

  const maxValue = Math.max(...chartData.map((item) => item.value), 1);

  return (
    <AdminLayout>
      <div className="admin-page-content">
        <div className="admin-dashboard-header">
          <div>
            <h1 className="admin-page-title">Dashboard</h1>
            <p className="admin-dashboard-subtitle">
              Monitor queue status, recent activity, and today’s overview.
            </p>
          </div>
        </div>

        <div className="admin-stats-grid admin-stats-grid-enhanced">
          <div className="admin-stat-card">
            <span>Total Queue</span>
            <strong>{stats.total}</strong>
          </div>

          <div className="admin-stat-card">
            <span>Pending</span>
            <strong>{stats.pending}</strong>
          </div>

          <div className="admin-stat-card">
            <span>Serving</span>
            <strong>{stats.serving}</strong>
          </div>

          <div className="admin-stat-card">
            <span>Completed</span>
            <strong>{stats.completed}</strong>
          </div>

          <div className="admin-stat-card">
            <span>Cancelled</span>
            <strong>{stats.cancelled}</strong>
          </div>
        </div>

        <div className="admin-dashboard-grid">
          <div className="admin-panel-card">
            <h2 className="admin-section-title">Queue Summary</h2>

            <div className="admin-chart-box">
              {chartData.map((item) => (
                <div key={item.label} className="admin-chart-row">
                  <div className="admin-chart-label-wrap">
                    <span className="admin-chart-label">{item.label}</span>
                    <span className="admin-chart-value">{item.value}</span>
                  </div>

                  <div className="admin-chart-track">
                    <div
                      className="admin-chart-fill"
                      style={{
                        width: `${(item.value / maxValue) * 100}%`
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="admin-panel-card">
            <h2 className="admin-section-title">Recent Queue Activity</h2>

            <div className="admin-recent-list">
              {recentQueues.length > 0 ? (
                recentQueues.map((item) => (
                  <div key={item.id} className="admin-recent-item">
                    <div>
                      <div className="admin-recent-queue">{item.queue_no}</div>
                      <div className="admin-recent-meta">
                        {item.transaction_type}
                      </div>
                    </div>

                    <div className="admin-recent-right">
                      <span className={`admin-status-badge status-${String(item.status).toLowerCase()}`}>
                        {item.status}
                      </span>
                      <small>{item.counter || '—'}</small>
                    </div>
                  </div>
                ))
              ) : (
                <p className="admin-muted-text">No recent queue activity yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}