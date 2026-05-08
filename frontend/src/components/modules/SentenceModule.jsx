import React from 'react';
import ExerciseRunner from './ExerciseRunner';

const SentenceModule = ({ onBack }) => {
  return (
    <ExerciseRunner 
      moduleType="sentence" 
      title="Sentence Formation Practice" 
      onBack={onBack} 
    />
  );
};

export default SentenceModule;
