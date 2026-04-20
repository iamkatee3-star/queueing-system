import { useEffect, useState } from 'react';
import api from '../../services/api';

const DEFAULT_COUNTERS = ['Counter 1', 'Counter 2', 'Counter 3', 'Counter 4'];

const COUNTER_COLOR_CLASS = {
  'Counter 1': 'counter-color-1',
  'Counter 2': 'counter-color-2',
  'Counter 3': 'counter-color-3',
  'Counter 4': 'counter-color-4'
};

export default function DisplayBoard() {
  const [nowServing, setNowServing] = useState([]);
  const [nextInLine, setNextInLine] = useState([]);
  const [counters, setCounters] = useState(DEFAULT_COUNTERS);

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
          : DEFAULT_COUNTERS
      );
    } catch (error) {
      console.error('Failed to load counters:', error);
      setCounters(DEFAULT_COUNTERS);
    }
  };

  const getQueueForCounter = (counterName) => {
    const item = nowServing.find(
      (queue) => (queue.counter || '').trim() === counterName.trim()
    );
    return item ? item.queue_no : '---';
  };

  const isCounterServing = (counterName) => {
    return nowServing.some(
      (queue) => (queue.counter || '').trim() === counterName.trim()
    );
  };

  const getCounterColorClass = (counterName) => {
    return COUNTER_COLOR_CLASS[counterName] || 'counter-color-1';
  };

  const visibleNowServing = counters.slice(0, 3).map((counterName) => ({
    counterName,
    queueNo: getQueueForCounter(counterName),
    active: isCounterServing(counterName),
    colorClass: getCounterColorClass(counterName)
  }));

  const nextItems = Array.from(
    { length: 9 },
    (_, index) => nextInLine[index]?.queue_no || '---'
  );

  return (
    <div className="display-page">
      <div className="display-layout">
        <div className="display-left">
          <h1 className="display-main-title">Now Serving</h1>

          <div className="display-now-serving-row">
            {visibleNowServing.map((item, index) => (
              <div
                key={`${item.counterName}-${index}`}
                className={`display-now-box ${item.active ? item.colorClass : 'inactive'}`}
              >
                {item.queueNo}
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
            const active = isCounterServing(counterName);
            const colorClass = getCounterColorClass(counterName);

            return (
              <div
                key={`${counterName}-${index}`}
                className={`display-counter-pill ${active ? colorClass : 'inactive'}`}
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