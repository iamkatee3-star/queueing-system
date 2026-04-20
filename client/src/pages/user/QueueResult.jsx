import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../../services/api';

export default function QueueResult() {
  const { search } = useLocation();
  const navigate = useNavigate();
  const type = new URLSearchParams(search).get('type');

  const [queueNo, setQueueNo] = useState('');
  const [createdAt, setCreatedAt] = useState('');
  const [createdTime, setCreatedTime] = useState('');

  useEffect(() => {
    const createQueue = async () => {
      try {
        const res = await api.post('/queues', {
          transactionType: type
        });

        setQueueNo(res.data.queueNo);

        const now = new Date();
        setCreatedAt(
          now.toLocaleDateString('en-GB', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
          })
        );
        setCreatedTime(
          now.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
          })
        );
      } catch (error) {
        console.error('Failed to create queue:', error);
      }
    };

    if (type) {
      createQueue();
    }
  }, [type]);

  const handlePrint = () => {
    if (!queueNo) return;
    window.print();

    window.onafterprint = () => {
      navigate('/');
    };
  };

  return (
    <div className="user-screen result-design-screen">
      <div className="result-design-content no-print">
        <p className="result-small-text">Your Queue number is</p>

        <div className="result-queue-flash">
          {queueNo || '...'}
        </div>

        <p className="result-wait-text">
          please wait for your number to be called
        </p>

        <div className="result-button-stack">
          <button
            className="result-pill-button print-fill"
            onClick={handlePrint}
            disabled={!queueNo}
          >
            Print
          </button>
        </div>
      </div>

      <div className="thermal-ticket print-only">
        <div className="thermal-header">
          <p className="thermal-system-name">QUEUEING SYSTEM</p>
          <p className="thermal-subtitle">Queue Ticket</p>
        </div>

        <div className="thermal-divider" />

        <div className="thermal-row">
          <span>Date</span>
          <span>{createdAt || '-'}</span>
        </div>

        <div className="thermal-row">
          <span>Time</span>
          <span>{createdTime || '-'}</span>
        </div>

        <div className="thermal-row">
          <span>Transaction</span>
          <span>{type || '-'}</span>
        </div>

        <div className="thermal-divider dashed" />

        <p className="thermal-label">QUEUE NO.</p>
        <div className="thermal-queue-number">
          {queueNo || '...'}
        </div>

        <div className="thermal-divider dashed" />

        <p className="thermal-note">
          Please wait for your number to be called.
        </p>

        <p className="thermal-thankyou">Thank you.</p>
      </div>
    </div>
  );
}