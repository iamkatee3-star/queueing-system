import { useEffect, useMemo, useState } from 'react';
import api from '../../services/api';
import AdminLayout from '../../components/AdminLayout';

export default function QueueList() {
  const [queues, setQueues] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [transactionFilter, setTransactionFilter] = useState('All');
  const [counterFilter, setCounterFilter] = useState('All');

  useEffect(() => {
    const loadQueues = async () => {
      try {
        const res = await api.get('/queues');
        setQueues(res.data);
      } catch (error) {
        console.error('Failed to load queues:', error);
      }
    };

    loadQueues();
  }, []);

  const transactionOptions = useMemo(() => {
    const values = [...new Set(queues.map((q) => q.transaction_type).filter(Boolean))];
    return ['All', ...values];
  }, [queues]);

  const counterOptions = useMemo(() => {
    const values = [...new Set(queues.map((q) => q.counter).filter(Boolean))];
    return ['All', ...values];
  }, [queues]);

  const filteredQueues = useMemo(() => {
    return queues.filter((q) => {
      const matchesSearch =
        q.queue_no?.toLowerCase().includes(search.toLowerCase()) ||
        q.transaction_type?.toLowerCase().includes(search.toLowerCase()) ||
        q.status?.toLowerCase().includes(search.toLowerCase()) ||
        (q.counter || '').toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === 'All' || q.status === statusFilter;

      const matchesTransaction =
        transactionFilter === 'All' || q.transaction_type === transactionFilter;

      const matchesCounter =
        counterFilter === 'All' || q.counter === counterFilter;

      return matchesSearch && matchesStatus && matchesTransaction && matchesCounter;
    });
  }, [queues, search, statusFilter, transactionFilter, counterFilter]);

  return (
    <AdminLayout>
      <div className="admin-page-content">
        <h1 className="admin-page-title">Queue List</h1>

        <div className="admin-panel-card settings-section-gap">
          <div className="admin-filter-grid">
            <input
              className="admin-filter-input"
              type="text"
              placeholder="Search queue no., transaction, status, counter..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              className="admin-filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option>All</option>
              <option>Pending</option>
              <option>Serving</option>
              <option>Completed</option>
              <option>Cancelled</option>
            </select>

            <select
              className="admin-filter-select"
              value={transactionFilter}
              onChange={(e) => setTransactionFilter(e.target.value)}
            >
              {transactionOptions.map((item, index) => (
                <option key={index} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <select
              className="admin-filter-select"
              value={counterFilter}
              onChange={(e) => setCounterFilter(e.target.value)}
            >
              {counterOptions.map((item, index) => (
                <option key={index} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="admin-panel-card">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Queue No.</th>
                  <th>Transaction</th>
                  <th>Status</th>
                  <th>Counter</th>
                  <th>Created At</th>
                </tr>
              </thead>

              <tbody>
                {filteredQueues.length > 0 ? (
                  filteredQueues.map((q) => (
                    <tr key={q.id}>
                      <td>{q.queue_no}</td>
                      <td>{q.transaction_type}</td>
                      <td>{q.status}</td>
                      <td>{q.counter || '-'}</td>
                      <td>{q.created_at || '-'}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5">No matching queue records found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}