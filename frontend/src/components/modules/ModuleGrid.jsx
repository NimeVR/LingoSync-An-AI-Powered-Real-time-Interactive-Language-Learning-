import React from 'react';
import VocabularyModule from './VocabularyModule';
import WordsModule from './WordsModule';
import SentenceModule from './SentenceModule';
import ScenarioModule from './ScenarioModule';

const MODULES = [
  { id: 'vocabulary', name: 'Vocabulary', desc: 'Learn common everyday words', icon: '📚' },
  { id: 'words', name: 'Word Usage', desc: 'Practice adjectives and verbs', icon: '✏️' },
  { id: 'sentence', name: 'Sentence Formation', desc: 'Build complete sentences', icon: '🧩' },
  { id: 'scenario', name: 'Real Scenarios', desc: 'Practical conversational situational training', icon: '💬' }
];

const ModuleGrid = ({ activeModule, setActiveModule }) => {
  if (activeModule) {
    const renderModule = () => {
      switch (activeModule) {
        case 'vocabulary': return <VocabularyModule onBack={() => setActiveModule(null)} />;
        case 'words': return <WordsModule onBack={() => setActiveModule(null)} />;
        case 'sentence': return <SentenceModule onBack={() => setActiveModule(null)} />;
        case 'scenario': return <ScenarioModule onBack={() => setActiveModule(null)} />;
        default: return null;
      }
    };

    return (
      <div className="module-runner">
        <button 
          onClick={() => setActiveModule(null)}
          style={{ backgroundColor: 'transparent', color: 'var(--neutral-color)', marginBottom: '20px', padding: '0' }}
        >
          ← Back to Dashboard
        </button>
        {renderModule()}
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
      {MODULES.map(m => (
        <div key={m.id} className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '30px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '15px' }}>{m.icon}</div>
          <h3 style={{ marginBottom: '10px' }}>{m.name}</h3>
          <p style={{ color: 'var(--neutral-color)', marginBottom: '20px', fontSize: '0.9rem' }}>{m.desc}</p>
          <button 
            onClick={() => setActiveModule(m.id)}
            style={{ backgroundColor: 'var(--primary-color)', color: 'white', width: '100%' }}
          >
            Start Learning
          </button>
        </div>
      ))}
    </div>
  );
};

export default ModuleGrid;
