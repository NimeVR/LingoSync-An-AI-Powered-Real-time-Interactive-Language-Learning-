import React from 'react';
import { useAuth } from '../../context/AuthContext';

const Topbar = () => {
  const { user, logout, setUser } = useAuth();

  const toggleLanguage = () => {
    const newLang = user.preferredLanguage === 'en' ? 'de' : 'en';
    setUser({ ...user, preferredLanguage: newLang });
    // In a real app, we'd also update this in the backend
  };

  return (
    <header className="topbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{ 
          width: '40px', height: '40px', backgroundColor: 'var(--primary-color)', 
          borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold'
        }}>
          AI
        </div>
        <h2 style={{ fontSize: '1.2rem', color: 'var(--primary-color)' }}>AI Language Learning</h2>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <div style={{ fontWeight: '600' }}>{user?.username}</div>
        
        <button 
          onClick={toggleLanguage}
          style={{ 
            backgroundColor: 'var(--bg-color)', color: 'var(--primary-color)', padding: '5px 15px', fontSize: '0.9rem',
            border: '1px solid var(--primary-color)', borderRadius: '20px'
          }}
        >
          {user?.preferredLanguage === 'en' ? '🇩🇪 Learn German' : '🇬🇧 Learn English'}
        </button>

        <button 
          onClick={logout}
          style={{ backgroundColor: 'transparent', color: 'var(--neutral-color)', padding: '0' }}
        >
          Logout
        </button>
      </div>
    </header>
  );
};

export default Topbar;
