import React from 'react';
import { useSpeech } from '../../hooks/useSpeech';

const VoiceButton = ({ onClick }) => {
  const { isRecording } = useSpeech();

  return (
    <button 
      onClick={onClick}
      style={{ 
        backgroundColor: isRecording ? 'var(--error-color)' : '#eee',
        color: isRecording ? 'white' : 'var(--text-color)',
        padding: '10px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '45px',
        borderRadius: '50%'
      }}
      title={isRecording ? 'Recording...' : 'Speak'}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
        <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
        <line x1="12" y1="19" x2="12" y2="23"></line>
        <line x1="8" y1="23" x2="16" y2="23"></line>
      </svg>
    </button>
  );
};

export default VoiceButton;
