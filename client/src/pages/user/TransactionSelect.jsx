import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

export default function TransactionSelect() {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    const loadTransactions = async () => {
      try {
        const res = await api.get('/transactions');
        const activeTransactions = res.data.filter((item) => item.is_active === 1);
        setTransactions(activeTransactions);
      } catch (error) {
        console.error('Failed to load transaction types:', error);
      }
    };

    loadTransactions();
  }, []);

  const chooseTransaction = (type) => {
    navigate(`/result?type=${encodeURIComponent(type)}`);
  };

  return (
    <div className="user-screen transaction-screen">
      <div className="transaction-card">
        <h2 className="transaction-title">Select Transaction</h2>

        <div className="transaction-grid-design">
          {transactions.length > 0 ? (
            transactions.map((item) => (
              <button
                key={item.id}
                className="transaction-pill-button"
                onClick={() => chooseTransaction(item.name)}
              >
                {item.name}
              </button>
            ))
          ) : (
            <p className="transaction-empty-text">No active transaction types.</p>
          )}
        </div>

        <button
          className="transaction-back-button"
          onClick={() => navigate('/')}
        >
          Back
        </button>
      </div>
    </div>
  );
}