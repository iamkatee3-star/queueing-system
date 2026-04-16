import { useEffect, useMemo, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import api from '../../services/api';

export default function Reports() {
  const [queues, setQueues] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [transactionFilter, setTransactionFilter] = useState('All');
  const [counterFilter, setCounterFilter] = useState('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const loadReports = async () => {
    try {
      const res = await api.get('/queues');
      setQueues(res.data);
    } catch (error) {
      console.error('Failed to load reports:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

const handleExport = async () => {
  try {
    const res = await api.get('/reports/export-google-sheets');

    if (res.data?.sheetUrl) {
      window.open(res.data.sheetUrl, '_blank');
    } else {
      alert('Failed to export to Google Sheets.');
    }
  } catch (error) {
    console.error('Failed to export to Google Sheets:', error);
    alert('Failed to export to Google Sheets.');
  }
};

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

      let matchesDate = true;

      if (q.created_at) {
        const createdDate = new Date(q.created_at);
        const createdOnly = new Date(
          createdDate.getFullYear(),
          createdDate.getMonth(),
          createdDate.getDate()
        );

        if (dateFrom) {
          const from = new Date(dateFrom);
          if (createdOnly < from) {
            matchesDate = false;
          }
        }

        if (dateTo) {
          const to = new Date(dateTo);
          if (createdOnly > to) {
            matchesDate = false;
          }
        }
      } else if (dateFrom || dateTo) {
        matchesDate = false;
      }

      return (
        matchesSearch &&
        matchesStatus &&
        matchesTransaction &&
        matchesCounter &&
        matchesDate
      );
    });
  }, [
    queues,
    search,
    statusFilter,
    transactionFilter,
    counterFilter,
    dateFrom,
    dateTo
  ]);

  return (
    <AdminLayout>
      <div className="admin-page-content">
        <div className="admin-reports-header">
          <div>
            <h1 className="admin-page-title">Reports</h1>
            <p className="admin-dashboard-subtitle">
              View, search, and filter queue transactions before exporting to Excel.
            </p>
          </div>

          <button className="admin-export-btn" onClick={handleExport}>
            Export to Google Sheets
          </button>
        </div>

        <div className="admin-panel-card settings-section-gap">
          <div className="admin-filter-grid admin-filter-grid-expanded">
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

            <input
              className="admin-filter-input"
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />

            <input
              className="admin-filter-input"
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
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
                  <th>Served At</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6">Loading reports...</td>
                  </tr>
                ) : filteredQueues.length > 0 ? (
                  filteredQueues.map((q) => (
                    <tr key={q.id}>
                      <td>{q.queue_no}</td>
                      <td>{q.transaction_type}</td>
                      <td>{q.status}</td>
                      <td>{q.counter || '-'}</td>
                      <td>{q.created_at || '-'}</td>
                      <td>{q.served_at || '-'}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6">No matching report data found.</td>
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