import React from 'react';
import ExerciseRunner from './ExerciseRunner';

const WordsModule = ({ onBack }) => {
  return (
    <ExerciseRunner 
      moduleType="words" 
      title="Word Usage Practice" 
      onBack={onBack} 
    />
  );
};

export default WordsModule;
