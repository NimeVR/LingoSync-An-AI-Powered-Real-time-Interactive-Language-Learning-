import React from 'react';
import ExerciseRunner from './ExerciseRunner';

const ScenarioModule = ({ onBack }) => {
  return (
    <ExerciseRunner 
      moduleType="scenario" 
      title="Scenario-based Training" 
      onBack={onBack} 
    />
  );
};

export default ScenarioModule;
