import { useEffect, useState } from 'react';
import api from '../../services/api';

export default function DisplayBoard() {
  const [data, setData] = useState({
    nowServing: [],
    nextInLine: []
  });

  const [counterLabels, setCounterLabels] = useState([]);

  const loadData = async () => {
    try {
      const [displayRes, countersRes] = await Promise.all([
        api.get('/display'),
        api.get('/counters')
      ]);

      setData(displayRes.data);
      setCounterLabels(
        countersRes.data
          .filter((item) => item.is_active === 1)
          .map((item) => item.name)
      );
    } catch (error) {
      console.error('Failed to load display data:', error);
    }
  };

  useEffect(() => {
    loadData();

    const interval = setInterval(() => {
      loadData();
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const nextSlots = Array.from({ length: 9 }, (_, index) => data.nextInLine[index] || null);

  return (
    <div className="display-page">
      <div className="display-layout">
        <div className="display-left">
          <div className="display-next-section">
            <h2 className="display-next-title">Now Serving :</h2>

            <div className="display-next-board">
              <div className="display-next-grid">
                {counterLabels.map((label, index) => {
                  const serving = data.nowServing.find((item) => item.counter === label);

                  return (
                    <div key={index} className="display-serving-card">
                      <div className="display-serving-counter">{label}</div>
                      <div className="display-serving-number">
                        {serving ? serving.queue_no : '---'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="display-next-section">
            <h2 className="display-next-title">Next in Line :</h2>

            <div className="display-next-board">
              <div className="display-next-grid">
                {nextSlots.map((item, index) => (
                  <div key={index} className="display-next-pill">
                    {item?.queue_no || ''}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}