import React, { useState, useEffect, useCallback } from 'react';
import client from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useSpeech } from '../../hooks/useSpeech';

const ExerciseRunner = ({ moduleType, title, onBack }) => {
  const [exercises, setExercises] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(true);
  const [finished, setFinished] = useState(false);
  const [retry, setRetry] = useState(false);
  const [heardText, setHeardText] = useState('');
  
  const { user } = useAuth();
  const { startRecording, speak, isRecording, transcript } = useSpeech();

  // Update heardText whenever transcript changes from the hook
  useEffect(() => {
    if (isRecording) {
      setHeardText(transcript);
    }
  }, [transcript, isRecording]);

  const fetchExercises = useCallback(async () => {
    try {
      const res = await client.get(`/modules/${moduleType}?lang=${user.preferredLanguage}`);
      setExercises(res.data.slice(0, 10));
      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch exercises');
    }
  }, [moduleType, user.preferredLanguage]);

  useEffect(() => {
    fetchExercises();
  }, [fetchExercises]);

  useEffect(() => {
    if (!loading && exercises[currentIndex] && !finished) {
      // Small delay before AI speaks the word/sentence
      const timer = setTimeout(() => {
        speak(exercises[currentIndex].target, user.preferredLanguage);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [currentIndex, loading, exercises, finished, speak, user.preferredLanguage]);

  const handleSpeak = async () => {
    setFeedback(null);
    setHeardText('');
    try {
      const transcript = await startRecording(user.preferredLanguage);
      setHeardText(transcript);
      
      const expected = (exercises[currentIndex].expected || exercises[currentIndex].target).toLowerCase().trim().replace(/[.,!?]/g, "");
      const actual = transcript.toLowerCase().trim().replace(/[.,!?]/g, "");

      if (actual === expected || expected.includes(actual) || actual.includes(expected)) {
        setScore(prev => prev + 10);
        setFeedback({ type: 'success', text: 'Correct! Well done.' });
        setTimeout(nextExercise, 2000);
      } else {
        setFeedback({ type: 'error', text: `Not quite. Expected: "${expected}"` });
        if (!retry) {
          setRetry(true);
        } else {
          setTimeout(nextExercise, 3000);
        }
      }
    } catch (err) {
      console.error('Speech error:', err);
      setFeedback({ type: 'error', text: 'Could not hear you. Please try again.' });
    }
  };

  const nextExercise = () => {
    setFeedback(null);
    setHeardText('');
    setRetry(false);
    if (currentIndex < exercises.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      finishModule();
    }
  };

  const finishModule = async () => {
    setFinished(true);
    try {
      await client.post('/modules/submit', {
        moduleType,
        language: user.preferredLanguage,
        points: score
      });
    } catch (err) {
      console.error('Failed to submit score');
    }
  };

  if (loading) return <div className="spinner"></div>;

  if (finished) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
        <h2 style={{ color: 'var(--primary-color)', marginBottom: '20px' }}>Module Complete!</h2>
        <div style={{ fontSize: '3rem', fontWeight: 'bold', marginBottom: '10px' }}>{score} / 100</div>
        <p style={{ marginBottom: '30px' }}>Points Earned</p>
        <div style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
          <button onClick={() => { setFinished(false); setCurrentIndex(0); setScore(0); }} style={{ backgroundColor: 'var(--primary-color)', color: 'white' }}>
            Try Again
          </button>
          <button onClick={onBack} style={{ backgroundColor: 'white', border: '1px solid #ddd' }}>
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const current = exercises[currentIndex];

  return (
    <div className="card" style={{ position: 'relative', minHeight: '450px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ position: 'absolute', top: '20px', left: '20px', fontWeight: 'bold', color: 'var(--neutral-color)' }}>
        {currentIndex + 1} / {exercises.length}
      </div>
      
      <h2 style={{ fontSize: '2.5rem', marginBottom: '10px', textAlign: 'center' }}>{current.target}</h2>
      {current.translation && <p style={{ color: 'var(--neutral-color)', fontSize: '1.2rem', marginBottom: '10px' }}>{current.translation}</p>}
      {current.hint && <p style={{ fontStyle: 'italic', color: 'var(--accent-color)' }}>Hint: {current.hint}</p>}

      <div style={{ marginTop: '30px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
        <button 
          onClick={handleSpeak}
          disabled={isRecording}
          id="click-to-speak"
          style={{ 
            backgroundColor: isRecording ? 'var(--error-color)' : 'var(--success-color)', 
            color: 'white', 
            padding: '15px 40px',
            fontSize: '1.1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}
        >
          {isRecording ? 'Listening...' : 'Click to Speak'}
        </button>
        
        {heardText && (
          <div style={{ fontSize: '1rem', color: 'var(--primary-color)', fontWeight: 'bold' }}>
            I heard: "{heardText}"
          </div>
        )}

        <button onClick={() => speak(current.target, user.preferredLanguage)} style={{ backgroundColor: 'transparent', color: 'var(--primary-color)', textDecoration: 'underline' }}>
          Listen Again
        </button>
      </div>

      {feedback && (
        <div style={{ 
          marginTop: '20px', 
          padding: '10px 20px', 
          borderRadius: '8px', 
          backgroundColor: feedback.type === 'success' ? '#e8f5e9' : '#ffebee',
          color: feedback.type === 'success' ? '#2e7d32' : '#c62828',
          fontWeight: 'bold',
          textAlign: 'center'
        }}>
          {feedback.text}
        </div>
      )}

      <div style={{ width: '90%', height: '8px', backgroundColor: '#eee', borderRadius: '4px', marginTop: '40px', position: 'relative' }}>
        <div style={{ 
          width: `${((currentIndex + 1) / exercises.length) * 100}%`, 
          height: '100%', 
          backgroundColor: 'var(--primary-color)', 
          borderRadius: '4px',
          transition: 'width 0.3s ease'
        }}></div>
      </div>
    </div>
  );
};

export default ExerciseRunner;
