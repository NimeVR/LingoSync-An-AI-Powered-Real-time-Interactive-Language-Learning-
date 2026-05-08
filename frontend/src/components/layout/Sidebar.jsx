import React, { useEffect, useState } from 'react';
import client from '../../api/client';

const Sidebar = ({ onConnectClick }) => {
  const [score, setScore] = useState({ total: 0, breakdown: {} });

  useEffect(() => {
    const fetchScore = async () => {
      try {
        const res = await client.get('/user/score');
        setScore(res.data);
      } catch (err) {
        console.error('Failed to fetch score');
      }
    };
    fetchScore();
  }, []);

  return (
    <aside className="sidebar">
      <div className="score-card card">
        <h4 style={{ color: 'var(--neutral-color)', marginBottom: '5px' }}>Total Score</h4>
        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>
          {score.total} pts
        </div>
        <div style={{ marginTop: '10px', fontSize: '0.8rem' }}>
          {Object.entries(score.breakdown).map(([key, val]) => (
            <div key={key} style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ textTransform: 'capitalize' }}>{key}:</span>
              <span>{val}</span>
            </div>
          ))}
        </div>
      </div>

      <button 
        onClick={onConnectClick}
        style={{ 
          backgroundColor: 'var(--accent-color)', 
          color: 'white', 
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '10px'
        }}
      >
        <span>Connect with Friends</span>
      </button>
    </aside>
  );
};

export default Sidebar;
