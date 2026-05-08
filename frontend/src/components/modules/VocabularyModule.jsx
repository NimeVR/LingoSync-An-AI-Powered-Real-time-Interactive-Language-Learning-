import React from 'react';
import ExerciseRunner from './ExerciseRunner';

const VocabularyModule = ({ onBack }) => {
  return (
    <ExerciseRunner 
      moduleType="vocabulary" 
      title="Vocabulary Practice" 
      onBack={onBack} 
    />
  );
};

export default VocabularyModule;
