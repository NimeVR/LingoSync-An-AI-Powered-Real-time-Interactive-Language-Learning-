import React from 'react';

const SpeechBubble = ({ text, isMe }) => {
  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: isMe ? 'flex-end' : 'flex-start',
      marginBottom: '15px'
    }}>
      <div style={{ 
        maxWidth: '75%', 
        padding: '12px 18px', 
        borderRadius: '20px',
        borderBottomRightRadius: isMe ? '2px' : '20px',
        borderBottomLeftRadius: isMe ? '20px' : '2px',
        backgroundColor: isMe ? 'var(--accent-color)' : 'var(--success-color)',
        color: 'white',
        boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
        fontSize: '1rem',
        lineHeight: '1.4'
      }}>
        {text}
      </div>
    </div>
  );
};

export default SpeechBubble;
