import { useEffect, useState } from 'react';
import api from '../../services/api';
import AdminLayout from '../../components/AdminLayout';

export default function SortNumber() {
  const [queues, setQueues] = useState([]);
  const [servingQueues, setServingQueues] = useState([]);
  const [counterOptions, setCounterOptions] = useState([]);
  const [message, setMessage] = useState('');

  const loadCounters = async () => {
    try {
      const res = await api.get('/counters');
      const values = res.data
        .filter((item) => item.is_active === 1)
        .map((item) => item.name);

      setCounterOptions(values);
    } catch (error) {
      console.error('Failed to load counters:', error);
    }
  };

  const loadData = async () => {
    try {
      const res = await api.get('/queues');

      const pending = res.data.filter((q) => q.status === 'Pending');
      const serving = res.data.filter((q) => q.status === 'Serving');

      setQueues(pending);
      setServingQueues(serving);
    } catch (error) {
      console.error('Failed to load queue data:', error);
    }
  };

  useEffect(() => {
    loadCounters();
    loadData();

    const interval = setInterval(() => {
      loadData();
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const getAvailableCounter = () => {
    const busyCounters = servingQueues.map((q) => q.counter);
    return counterOptions.find((counter) => !busyCounters.includes(counter));
  };

  const handleNext = async () => {
    try {
      setMessage('');

      const availableCounter = getAvailableCounter();

      if (!availableCounter) {
        setMessage('All counters are currently busy.');
        return;
      }

      if (queues.length === 0) {
        setMessage('No pending queues available.');
        return;
      }

      await api.post(`/queues/${queues[0].id}/serve`, {
        counter: availableCounter
      });

      setMessage(`${queues[0].queue_no} assigned to ${availableCounter}.`);
      await loadData();
    } catch (error) {
      console.error('Failed to move to next queue:', error);
      setMessage('Failed to assign next queue.');
    }
  };

  const handleResolve = async (id) => {
    try {
      await api.post(`/queues/${id}/complete`);
      await loadData();
    } catch (error) {
      console.error('Failed to resolve queue:', error);
    }
  };

  const handleCancel = async (id) => {
    try {
      await api.post(`/queues/${id}/cancel`);
      await loadData();
    } catch (error) {
      console.error('Failed to cancel queue:', error);
    }
  };

  return (
    <AdminLayout>
      <div className="admin-page-content">
        <h1 className="admin-page-title">Sort Number</h1>

        <div className="admin-panel-card settings-section-gap">
          <div className="admin-buttons">
            <button
              className="next-btn"
              onClick={handleNext}
              disabled={queues.length === 0 || counterOptions.length === 0}
            >
              NEXT AVAILABLE
            </button>
          </div>

          {message ? <p className="admin-settings-message">{message}</p> : null}
        </div>

        <div className="admin-sort-layout">
          <div className="admin-panel-card">
            <h2 className="admin-section-title">Counters Now Serving</h2>

            <div className="serving-counter-list">
              {counterOptions.map((counter, index) => {
                const assigned = servingQueues.find((q) => q.counter === counter);

                return (
                  <div key={index} className="serving-counter-card">
                    <div className="serving-counter-name">{counter}</div>
                    <div className="serving-counter-queue">
                      {assigned ? assigned.queue_no : 'Available'}
                    </div>

                    {assigned ? (
                      <div className="admin-buttons">
                        <button
                          className="resolve-btn"
                          onClick={() => handleResolve(assigned.id)}
                        >
                          RESOLVE
                        </button>

                        <button
                          className="cancel-btn"
                          onClick={() => handleCancel(assigned.id)}
                        >
                          CANCEL
                        </button>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="admin-panel-card">
            <h2 className="admin-section-title">Waiting List</h2>

            <div className="waiting-grid">
              {queues.length > 0 ? (
                queues.map((q) => (
                  <div key={q.id} className="waiting-pill">
                    {q.queue_no}
                  </div>
                ))
              ) : (
                <p className="waiting-empty">No pending queues</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}