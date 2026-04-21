import { useEffect, useMemo, useState } from 'react';
import api from '../../services/api';

export default function DisplayBoard() {
  const [nowServing, setNowServing] = useState([]);
  const [nextInLine, setNextInLine] = useState([]);
  const [counters, setCounters] = useState([]);

  useEffect(() => {
    fetchAll();
    const interval = setInterval(fetchAll, 2000);
    return () => clearInterval(interval);
  }, []);

  const fetchAll = async () => {
    try {
      const [displayRes, countersRes] = await Promise.all([
        api.get('/display'),
        api.get('/counters')
      ]);

      setNowServing(displayRes.data.nowServing || []);
      setNextInLine(displayRes.data.nextInLine || []);

      const rows = Array.isArray(countersRes.data) ? countersRes.data : [];
      const activeCounters = rows.filter((item) => item.is_active === 1);
      setCounters(activeCounters);
    } catch (error) {
      console.error('Failed to load display data:', error);
    }
  };

  const visibleCounters = counters.length > 0
    ? counters
    : [
        { id: 'default-1', name: 'Counter 1' },
        { id: 'default-2', name: 'Counter 2' }
      ];

  const getQueueForCounter = (counterName) => {
    const found = nowServing.find(
      (item) => (item.counter || '').trim() === (counterName || '').trim()
    );
    return found ? found.queue_no : '---';
  };

  const counterCount = visibleCounters.length;

  const nowServingClass = useMemo(() => {
    if (counterCount <= 2) return 'now-serving-2';
    if (counterCount === 3) return 'now-serving-3';
    if (counterCount === 4) return 'now-serving-4';
    return 'now-serving-many';
  }, [counterCount]);

  const nextItems = Array.from(
    { length: 15 },
    (_, index) => nextInLine[index]?.queue_no || '---'
  );

  return (
    <div className="display-container">
      <h1 className="title">Now Serving</h1>

      <div
        className={`now-serving-row ${nowServingClass}`}
        style={{
          gridTemplateColumns: `repeat(${Math.max(counterCount, 1)}, 1fr)`
        }}
      >
        {visibleCounters.map((counter) => (
          <div className="now-card" key={counter.id || counter.name}>
            <div className="queue-box">
              {getQueueForCounter(counter.name)}
            </div>
            <div className="counter-label">
              {counter.name}
            </div>
          </div>
        ))}
      </div>

      <h2 className="subtitle">Next in Line :</h2>

      <div className="next-container">
        <div className="next-grid">
          {nextItems.map((queueNo, index) => (
            <div className="next-pill" key={index}>
              {queueNo}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}