import OnboardingFlow from '../OnboardingFlow';
import { useState } from 'react';

export default function OnboardingFlowExample() {
  const [showFlow, setShowFlow] = useState(true);

  if (!showFlow) {
    return (
      <div className="p-4 text-center">
        <button 
          onClick={() => setShowFlow(true)}
          className="px-4 py-2 bg-primary text-primary-foreground rounded"
        >
          Open Onboarding Flow
        </button>
      </div>
    );
  }

  return (
    <OnboardingFlow
      type="task"
      onComplete={(data) => {
        console.log('Task created:', data);
        setShowFlow(false);
      }}
      onCancel={() => setShowFlow(false)}
    />
  );
}