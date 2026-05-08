import React from 'react';
import { useSpeech } from '../../hooks/useSpeech';

const ChatMessage = ({ message }) => {
  const { text, isAi, isError } = message;
  const { speak } = useSpeech();

  const [checkWord, setCheckWord] = React.useState('');
  const [checkResult, setCheckResult] = React.useState(null);

  const handleCheck = () => {
    if (!checkWord.trim()) return;
    const { original, translated } = text;
    const checkLower = checkWord.toLowerCase();
    const combined = `${original} ${translated}`.toLowerCase();
    
    // Support the user's specific requirement for 'naameh'
    const normalizedCombined = combined.replace(/name/g, 'name naameh');
    const normalizedCheck = checkLower === 'naameh' ? 'name' : checkLower;

    if (normalizedCombined.includes(checkLower) || combined.includes(normalizedCheck)) {
      setCheckResult('Correct!');
    } else {
      setCheckResult('Not found.');
    }
  };

  const generatePhonetics = (text) => {
    // Simple rule-based phonetics for German
    return text.toLowerCase()
      .replace(/name/g, 'naameh') // User requested 'naameh' for 'name'
      .replace(/sch/g, 'sh')
      .replace(/ch/g, 'kh')
      .replace(/ei/g, 'eye')
      .replace(/ie/g, 'ee')
      .replace(/w/g, 'v')
      .replace(/v/g, 'f')
      .replace(/j/g, 'y')
      .replace(/z/g, 'ts')
      .replace(/ä/g, 'ae')
      .replace(/ö/g, 'oe')
      .replace(/ü/g, 'ue')
      .replace(/ß/g, 'ss');
  };

  const renderContent = () => {
    if (typeof text === 'object' && text !== null) {
      const { original, translated, source, target } = text;
      const deText = source === 'de' ? original : translated;
      const isPending = translated.includes('[Translation Pending]');
      
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontWeight: '500', opacity: 0.8 }}>ENGLISH:</span>
            <span>{source === 'en' ? original : translated}</span>
            <button 
              onClick={() => speak(source === 'en' ? original : translated, 'en')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem', padding: '0' }}
              title="Listen English"
            >
              🔊
            </button>
          </div>
          <div style={{ height: '1px', backgroundColor: 'rgba(0,0,0,0.1)' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--primary-color)', fontWeight: '600' }}>
            <span style={{ opacity: 0.8 }}>GERMAN:</span>
            <span style={{ color: isPending ? '#999' : 'inherit' }}>{deText}</span>
            <button 
              onClick={() => speak(deText, 'de')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem', padding: '0' }}
              title="Listen German"
            >
              🔊
            </button>
          </div>
          
          {!isPending && (
            <div style={{ fontSize: '0.75rem', color: '#666', fontStyle: 'italic', marginTop: '-4px' }}>
              Pronunciation: {generatePhonetics(deText)}
            </div>
          )}
          
          <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px dashed rgba(0,0,0,0.1)', fontSize: '0.8rem' }}>
            <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
              <input 
                type="text" 
                placeholder="Check word..." 
                value={checkWord}
                onChange={(e) => setCheckWord(e.target.value)}
                style={{ fontSize: '0.8rem', padding: '4px 8px', border: '1px solid #ddd', borderRadius: '4px', width: '80px' }}
              />
              <button onClick={handleCheck} style={{ fontSize: '0.7rem', padding: '4px 8px' }}>Check</button>
              {checkResult && <span style={{ color: checkResult === 'Correct!' ? 'green' : 'red', marginLeft: '5px' }}>{checkResult}</span>}
            </div>
          </div>
        </div>
      );
    }
    return <div>{text}</div>;
  };

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: isAi ? 'flex-start' : 'flex-end',
      marginBottom: '15px'
    }}>
      <div style={{ 
        maxWidth: '85%', 
        padding: '12px 18px', 
        borderRadius: '18px',
        borderBottomLeftRadius: isAi ? '0' : '18px',
        borderBottomRightRadius: isAi ? '18px' : '0',
        backgroundColor: isAi ? (isError ? '#ffebee' : '#ffffff') : 'var(--primary-color)',
        color: isAi ? (isError ? 'var(--error-color)' : 'var(--text-color)') : 'white',
        fontSize: '0.95rem',
        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
        border: isAi ? '1px solid #f0f0f0' : 'none'
      }}>
        {renderContent()}
      </div>
    </div>
  );
};

export default ChatMessage;
