import { useEffect, useState } from 'react';
import api from '../../services/api';

const DEFAULT_COUNTERS = ['Counter 1', 'Counter 2', 'Counter 3'];

export default function DisplayBoard() {
  const [nowServing, setNowServing] = useState([]);
  const [nextInLine, setNextInLine] = useState([]);
  const [counters, setCounters] = useState(DEFAULT_COUNTERS);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 2000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const res = await api.get('/display');
      setNowServing(res.data.nowServing || []);
      setNextInLine(res.data.nextInLine || []);
    } catch (err) {
      console.error(err);
    }
  };

  const getNowServing = (counter) => {
    const found = nowServing.find(q => q.counter === counter);
    return found ? found.queue_no : '---';
  };

  return (
    <div className="display-container">

      {/* NOW SERVING */}
      <h1 className="title">Now Serving</h1>

      <div className="now-serving-row">
        {counters.map((counter, i) => (
          <div className="now-card" key={i}>
            <div className="queue-box">
              {getNowServing(counter)}
            </div>
            <div className="counter-label">
              {counter}
            </div>
          </div>
        ))}
      </div>

      {/* NEXT IN LINE */}
      <h2 className="subtitle">Next in Line :</h2>

      <div className="next-container">
        <div className="next-grid">
          {nextInLine.slice(0, 15).map((q, i) => (
            <div className="next-pill" key={i}>
              {q.queue_no}
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}