import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../hooks/useSocket';
import { useSpeech } from '../../hooks/useSpeech';
import SpeechBubble from './SpeechBubble';

const FriendModal = ({ onClose }) => {
  const [status, setStatus] = useState('idle'); // idle, waiting, matched, ended, result
  const [session, setSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isMyTurn, setIsMyTurn] = useState(false);
  const [evaluation, setEvaluation] = useState(null);
  const [matchResult, setMatchResult] = useState(null);
  
  const { user } = useAuth();
  const { startRecording, isRecording, speak } = useSpeech();
  const messagesEndRef = useRef(null);

  const socketEvents = {
    'waiting': () => setStatus('waiting'),
    'matched': (data) => {
      setSession(data);
      setStatus('matched');
      setIsMyTurn(data.yourTurn);
      setMessages([]);
    },
    'message-received': (data) => {
      const isMe = data.userId === (user?._id || user?.id);
      
      setMessages(prev => [...prev, { 
        text: data.text, 
        translation: data.translation,
        username: data.username,
        isMe: isMe,
        score: data.score
      }]);

      // Automatic Voice for partner's message
      if (!isMe && data.text) {
        // Speak the message in the session language
        const targetLang = user.preferredLanguage === 'de' ? 'de' : 'en';
        speak(data.text, targetLang);
      }

      if (isMe) {
        setEvaluation({ score: data.score, feedback: data.feedback });
      }
    },
    'your-turn': () => {
      setIsMyTurn(true);
      setEvaluation(null);
    },
    'match-ended': (data) => {
      setMatchResult(data);
      setStatus('result');
    },
    'session-ended': () => {
      if (status !== 'result') setStatus('ended');
    }
  };

  const { emit } = useSocket(socketEvents);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleJoinQueue = () => {
    const myId = user?._id || user?.id;
    emit('join-queue', { 
      userId: myId, 
      username: user.username, 
      language: user.preferredLanguage 
    });
  };

  const handleSpeak = async () => {
    if (!isMyTurn) return;
    try {
      const text = await startRecording(session.language);
      if (text) {
        emit('speak-turn', { sessionId: session.sessionId, text, userId: user?._id || user?.id });
        setIsMyTurn(false);
      }
    } catch (err) {
      console.error('Speech error:', err);
      alert("Microphone Error: " + err.message + "\n\nPlease ensure you have allowed microphone access in your browser settings.");
    }
  };

  const handleLeave = () => {
    if (session && status !== 'result') emit('leave-session', { sessionId: session.sessionId });
    onClose();
  };

  return (
    <div style={{ 
      position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', 
      backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 
    }}>
      <div className="card" style={{ width: '600px', height: '85vh', display: 'flex', flexDirection: 'column', padding: 0 }}>
        <div style={{ padding: '15px 20px', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ color: 'var(--primary-color)' }}>Friend Match (6 Turns)</h3>
          <button onClick={handleLeave} style={{ backgroundColor: 'transparent', color: 'var(--neutral-color)', padding: 0 }}>✕</button>
        </div>

        <div style={{ flex: 1, padding: '20px', overflowY: 'auto', backgroundColor: '#f9f9f9' }}>
          {status === 'idle' && (
            <div style={{ textAlign: 'center', marginTop: '80px' }}>
              <div style={{ fontSize: '4rem', marginBottom: '20px' }}>🤝</div>
              <h2>Find a Match</h2>
              <p style={{ color: 'var(--neutral-color)', marginBottom: '30px' }}>
                Practice {user.preferredLanguage === 'de' ? 'German' : 'English'} with a friend!
              </p>
              <button onClick={handleJoinQueue} style={{ backgroundColor: 'var(--primary-color)', color: 'white', padding: '15px 40px' }}>
                Start Match
              </button>
            </div>
          )}

          {status === 'waiting' && (
            <div style={{ textAlign: 'center', marginTop: '100px' }}>
              <div className="spinner" style={{ margin: '0 auto 20px' }}></div>
              <h3>Searching for a partner...</h3>
              <p style={{ color: '#888' }}>Please wait for your friend to click "Start Match".</p>
            </div>
          )}

          {status === 'matched' && (
            <div>
              <div className="card" style={{ backgroundColor: 'var(--primary-color)', color: 'white', marginBottom: '20px', textAlign: 'center' }}>
                <p style={{ fontSize: '0.8rem', opacity: 0.8 }}>TOPIC: {session.topic}</p>
                <h4 style={{ margin: 0 }}>Speaking with {session.partnerName}</h4>
              </div>

              {messages.map((msg, i) => (
                <div key={i} style={{ marginBottom: '20px' }}>
                  <div style={{ fontSize: '0.75rem', color: '#888', textAlign: msg.isMe ? 'right' : 'left', marginBottom: '4px' }}>
                    {msg.username} {msg.score ? `(Score: ${msg.score})` : ''}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: msg.isMe ? 'flex-end' : 'flex-start' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexDirection: msg.isMe ? 'row-reverse' : 'row' }}>
                      <SpeechBubble text={msg.text} isMe={msg.isMe} />
                      <button 
                        onClick={() => speak(msg.text, user.preferredLanguage === 'de' ? 'de' : 'en')}
                        style={{ padding: '5px', backgroundColor: 'transparent', fontSize: '1.2rem', cursor: 'pointer' }}
                        title="Listen to original"
                      >
                        🔊
                      </button>
                    </div>
                    {msg.translation && (
                      <div className="card" style={{ 
                        marginTop: '5px', padding: '8px 12px', fontSize: '0.9rem', maxWidth: '85%',
                        backgroundColor: '#fff', borderLeft: '4px solid var(--accent-color)',
                        boxShadow: '0 2px 5px rgba(0,0,0,0.05)', fontStyle: 'italic',
                        display: 'flex', alignItems: 'center', gap: '10px'
                      }}>
                        <div style={{ flex: 1 }}>
                          <span style={{ fontWeight: 'bold', color: 'var(--accent-color)', marginRight: '8px' }}>
                            {user.preferredLanguage === 'de' ? 'ENGLISH:' : 'GERMAN:'}
                          </span>
                          {msg.translation}
                        </div>
                        <button 
                          onClick={() => speak(msg.translation, user.preferredLanguage === 'de' ? 'en' : 'de')}
                          style={{ padding: '2px', backgroundColor: 'transparent', fontSize: '1rem', cursor: 'pointer' }}
                          title="Listen to translation"
                        >
                          🔊
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}

          {status === 'result' && (
            <div style={{ textAlign: 'center', marginTop: '50px' }}>
              <div style={{ fontSize: '5rem' }}>🏆</div>
              <h2 style={{ color: 'var(--accent-color)' }}>Match Result</h2>
              <h1 style={{ fontSize: '2.5rem', margin: '20px 0' }}>
                {matchResult.winner === 'Draw' ? "It's a Tie!" : `${matchResult.winner} Wins!`}
              </h1>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', margin: '30px 0' }}>
                {Object.entries(matchResult.scores).map(([name, score]) => (
                  <div key={name} className="card" style={{ minWidth: '120px' }}>
                    <p style={{ fontWeight: 'bold', margin: 0 }}>{name}</p>
                    <p style={{ fontSize: '1.5rem', margin: '10px 0' }}>{score} pts</p>
                  </div>
                ))}
              </div>
              <button onClick={onClose} style={{ backgroundColor: 'var(--primary-color)', color: 'white', padding: '10px 30px' }}>Finish</button>
            </div>
          )}

          {status === 'ended' && (
            <div style={{ textAlign: 'center', marginTop: '100px' }}>
              <h3>Partner Left</h3>
              <p>The match was interrupted.</p>
              <button onClick={onClose} style={{ marginTop: '20px', backgroundColor: 'var(--primary-color)', color: 'white' }}>Close</button>
            </div>
          )}
        </div>

        {status === 'matched' && (
          <div style={{ padding: '20px', borderTop: '1px solid #eee', textAlign: 'center' }}>
            {isMyTurn ? (
              <div>
                <button 
                  onClick={handleSpeak}
                  disabled={isRecording}
                  style={{ backgroundColor: 'var(--accent-color)', color: 'white', padding: '15px 40px', fontSize: '1.1rem' }}
                >
                  {isRecording ? 'Listening...' : 'Click to Speak'}
                </button>
                <p style={{ marginTop: '10px', color: 'var(--success-color)', fontWeight: 'bold' }}>It's your turn!</p>
              </div>
            ) : (
              <div>
                <p style={{ color: 'var(--neutral-color)', fontWeight: 'bold' }}>Waiting for {session.partnerName} to speak...</p>
                <p style={{ fontSize: '0.8rem', color: '#888' }}>You will hear their voice automatically.</p>
              </div>
            )}

            {evaluation && (
              <div style={{ marginTop: '15px', padding: '10px', borderRadius: '8px', backgroundColor: '#e3f2fd', color: '#1565c0', fontSize: '0.9rem' }}>
                <strong>Last Turn Score: {evaluation.score}/10</strong> - {evaluation.feedback}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default FriendModal;
