import { useEffect, useMemo, useRef, useState } from 'react';
import api from '../../services/api';

export default function DisplayBoard() {
  const [nowServing, setNowServing] = useState([]);
  const [nextInLine, setNextInLine] = useState([]);
  const [counters, setCounters] = useState([]);
  const [flashKeys, setFlashKeys] = useState({});

  const previousQueuesRef = useRef({});

  useEffect(() => {
    fetchAll();

    const interval = setInterval(() => {
      fetchAll();
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const fetchAll = async () => {
    try {
      const [displayRes, countersRes] = await Promise.all([
        api.get('/display'),
        api.get('/counters')
      ]);

      const servingRows = displayRes.data.nowServing || [];
      const nextRows = displayRes.data.nextInLine || [];
      const counterRows = Array.isArray(countersRes.data) ? countersRes.data : [];

      const activeCounters = counterRows.filter((item) => item.is_active === 1);

      const newFlashKeys = {};
      activeCounters.forEach((counter) => {
        const currentQueue = servingRows.find(
          (item) => (item.counter || '').trim() === (counter.name || '').trim()
        );
        const currentQueueNo = currentQueue ? currentQueue.queue_no : '---';
        const previousQueueNo = previousQueuesRef.current[counter.name];

        if (
          previousQueueNo &&
          currentQueueNo !== previousQueueNo &&
          currentQueueNo !== '---'
        ) {
          newFlashKeys[counter.name] = true;
        }

        previousQueuesRef.current[counter.name] = currentQueueNo;
      });

      setNowServing(servingRows);
      setNextInLine(nextRows);
      setCounters(activeCounters);

      if (Object.keys(newFlashKeys).length > 0) {
        setFlashKeys(newFlashKeys);

        setTimeout(() => {
          setFlashKeys({});
        }, 1400);
      }
    } catch (error) {
      console.error('Failed to load display data:', error);
    }
  };

  const getQueueForCounter = (counterName) => {
    const found = nowServing.find(
      (item) => (item.counter || '').trim() === (counterName || '').trim()
    );
    return found ? found.queue_no : '---';
  };

  const visibleCounters = counters.length > 0
    ? counters
    : [
        { id: 'default-1', name: 'Counter 1' },
        { id: 'default-2', name: 'Counter 2' },
        { id: 'default-3', name: 'Counter 3' }
      ];

  const counterCount = visibleCounters.length;

  const fontClass = useMemo(() => {
    if (counterCount <= 3) return 'display-scale-large';
    if (counterCount <= 5) return 'display-scale-medium';
    return 'display-scale-small';
  }, [counterCount]);

  const nextItems = Array.from(
    { length: 15 },
    (_, index) => nextInLine[index]?.queue_no || '---'
  );

  return (
    <div className="display-container">
      <h1 className="title">Now Serving</h1>

      <div
        className={`now-serving-row ${fontClass}`}
        style={{
          gridTemplateColumns: `repeat(${Math.max(counterCount, 1)}, 1fr)`
        }}
      >
        {visibleCounters.map((counter) => {
          const queueNo = getQueueForCounter(counter.name);
          const shouldFlash = flashKeys[counter.name];

          return (
            <div
              className={`now-card ${shouldFlash ? 'queue-flash' : ''}`}
              key={counter.id || counter.name}
            >
              <div className={`queue-box ${shouldFlash ? 'queue-box-flash' : ''}`}>
                {queueNo}
              </div>
              <div className="counter-label">{counter.name}</div>
            </div>
          );
        })}
      </div>

      <h2 className="subtitle">Next in Line :</h2>

      <div className="next-container">
        <div className={`next-grid ${fontClass}`}>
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