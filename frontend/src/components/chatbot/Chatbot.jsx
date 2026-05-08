import React, { useState, useRef, useEffect } from 'react';
import ChatMessage from './ChatMessage';
import VoiceButton from './VoiceButton';
import { useSpeech } from '../../hooks/useSpeech';
import client from '../../api/client';
import { useAuth } from '../../context/AuthContext';

const Chatbot = () => {
  const [messages, setMessages] = useState([
    { text: 'Hello! I am your AI translator. Type or speak something to translate.', isAi: true }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { startRecording, speak } = useSpeech();
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleTranslate = async (text) => {
    if (!text.trim()) return;

    const sourceLang = user.preferredLanguage === 'de' ? 'de' : 'en';
    const targetLang = sourceLang === 'de' ? 'en' : 'de';

    setMessages(prev => [...prev, { text, isAi: false }]);
    setLoading(true);
    setInput('');

    try {
      const res = await client.post('/nlp/translate', { text, sourceLang, targetLang });
      const translationData = res.data.translation;
      
      setMessages(prev => [...prev, { text: translationData, isAi: true }]);
      
      // Automatic speaking after translation
      if (translationData && typeof translationData === 'object') {
        const { original, translated, source, target } = translationData;
        
        // Don't auto-speak if translation failed or is pending
        if (translated.includes('[Translation Pending]')) {
          setLoading(false);
          return;
        }

        const enTxt = source === 'en' ? original : translated;
        const deTxt = source === 'de' ? original : translated;
        
        // Speak target language first (usually what user wants to hear)
        speak(target === 'de' ? deTxt : enTxt, target);
      }
    } catch (err) {
      setMessages(prev => [...prev, { text: 'Translation error: ' + err.message, isAi: true, isError: true }]);
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceInput = async () => {
    try {
      const transcript = await startRecording(user.preferredLanguage);
      if (transcript) handleTranslate(transcript);
    } catch (err) {
      console.error('STT error:', err);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '15px', borderBottom: '1px solid #eee', fontWeight: 'bold', color: 'var(--primary-color)' }}>
        AI Translator
      </div>
      
      <div style={{ flex: 1, overflowY: 'auto', padding: '15px' }}>
        {messages.map((msg, i) => (
          <ChatMessage key={i} message={msg} />
        ))}
        {loading && <div style={{ fontSize: '0.8rem', color: 'var(--neutral-color)' }}>Translating...</div>}
        <div ref={messagesEndRef} />
      </div>

      <div style={{ padding: '15px', borderTop: '1px solid #eee', display: 'flex', gap: '10px' }}>
        <input 
          type="text" 
          placeholder="Type to translate..." 
          value={input} 
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleTranslate(input)}
          style={{ marginBottom: '0' }}
        />
        <VoiceButton onClick={handleVoiceInput} />
        <button 
          onClick={() => handleTranslate(input)}
          style={{ backgroundColor: 'var(--primary-color)', color: 'white', padding: '10px' }}
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default Chatbot;
