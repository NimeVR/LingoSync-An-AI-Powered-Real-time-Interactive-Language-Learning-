import React from 'react';
import { Link } from 'react-router-dom';

const Landing = () => {
  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      height: '100vh',
      textAlign: 'center',
      padding: '20px'
    }}>
      <h1 style={{ fontSize: '3rem', color: 'var(--primary-color)', marginBottom: '20px' }}>
        AI Language Learning Platform
      </h1>
      <p style={{ fontSize: '1.2rem', maxWidth: '600px', marginBottom: '40px' }}>
        Master German and English through interactive exercises, AI-powered translations, and real-time conversations with friends.
      </p>
      <div style={{ display: 'flex', gap: '20px' }}>
        <Link to="/login">
          <button style={{ backgroundColor: 'var(--primary-color)', color: 'white', padding: '15px 30px', fontSize: '1.1rem' }}>
            Get Started
          </button>
        </Link>
        <Link to="/register">
          <button style={{ backgroundColor: 'white', color: 'var(--primary-color)', border: '2px solid var(--primary-color)', padding: '15px 30px', fontSize: '1.1rem' }}>
            Register Now
          </button>
        </Link>
      </div>
    </div>
  );
};

export default Landing;
