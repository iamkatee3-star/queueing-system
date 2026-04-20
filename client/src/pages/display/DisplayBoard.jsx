import { useEffect, useState } from 'react';
import api from '../../services/api';

export default function DisplayBoard() {
  const [nowServing, setNowServing] = useState([]);
  const [nextInLine, setNextInLine] = useState([]);
  const [counters, setCounters] = useState([]);

  useEffect(() => {
    fetchDisplayData();
    fetchCounters();

    const interval = setInterval(() => {
      fetchDisplayData();
      fetchCounters();
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const fetchDisplayData = async () => {
    try {
      const res = await api.get('/display');
      setNowServing(res.data.nowServing || []);
      setNextInLine(res.data.nextInLine || []);
    } catch (error) {
      console.error('Failed to load display data:', error);
    }
  };

  const fetchCounters = async () => {
    try {
      const res = await api.get('/counters');
      const rows = Array.isArray(res.data) ? res.data : [];

      const activeCounters = rows
        .filter((item) => item.is_active === 1)
        .map((item) => item.name);

      setCounters(
        activeCounters.length
          ? activeCounters.slice(0, 4)
          : ['Counter 1', 'Counter 2', 'Counter 3', 'Counter 4']
      );
    } catch (error) {
      console.error('Failed to load counters:', error);
      setCounters(['Counter 1', 'Counter 2', 'Counter 3', 'Counter 4']);
    }
  };

  const getQueueForCounter = (counterName) => {
    const item = nowServing.find(
      (queue) => (queue.counter || '').trim() === counterName.trim()
    );
    return item ? item.queue_no : '---';
  };

  const nextItems = Array.from({ length: 9 }, (_, index) => nextInLine[index]?.queue_no || '---');

  return (
    <div className="display-page">
      <div className="display-layout">
        <div className="display-left">
          <h1 className="display-main-title">Now Serving</h1>

          <div className="display-now-serving-row">
            {counters.slice(0, 3).map((counterName, index) => (
              <div className="display-now-box" key={`${counterName}-${index}`}>
                {getQueueForCounter(counterName)}
              </div>
            ))}
          </div>

          <h2 className="display-next-title">Next in Line :</h2>

          <div className="display-next-wrapper">
            <div className="display-next-grid">
              {nextItems.map((item, index) => (
                <div className="display-next-item" key={index}>
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="display-right">
          {counters.slice(0, 4).map((counterName, index) => {
            const queueNo = getQueueForCounter(counterName);
            const active = queueNo !== '---';

            return (
              <div
                key={`${counterName}-${index}`}
                className={`display-counter-pill ${active ? 'active' : ''}`}
              >
                {counterName}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}