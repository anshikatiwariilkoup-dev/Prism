import React, { useState } from 'react';
import ErrorBoundary from '../../components/ErrorBoundary';
import SkatingScene from './SkatingScene';
import FrictionControls from './FrictionControls';
import FrictionRealWorld from './FrictionRealWorld';
import FrictionLesson from './FrictionLesson';
import { fetchFriction } from '../../api';

export default function FrictionModule() {
  const [surface, setSurface] = useState('ice');
  const [massKg, setMassKg] = useState(60);
  const [velocityMs, setVelocityMs] = useState(5);
  const [simResult, setSimResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showForces, setShowForces] = useState(true);

  const handleLaunch = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchFriction(surface, massKg, velocityMs);
      setSimResult(data);
      setIsAnimating(true);
    } catch (err) {
      console.error(err);
      setError('Cannot reach backend — make sure uvicorn is running on port 8000.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSimResult(null);
    setIsAnimating(false);
  };

  return (
    <ErrorBoundary label="Friction Module">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {error && (
          <div className="error-banner">
            ⚠ {error}
          </div>
        )}

        <div className="two-col">
          <div className="left-col glass-card" style={{ padding: 0, overflow: 'hidden' }}>
            <ErrorBoundary label="Skating Scene">
              <SkatingScene 
                surface={surface}
                massKg={massKg}
                velocityMs={velocityMs}
                simResult={simResult}
                isAnimating={isAnimating}
                showForces={showForces}
                onAnimationComplete={() => setIsAnimating(false)}
              />
            </ErrorBoundary>
          </div>
          <div className="right-col glass-card">
            <ErrorBoundary label="Friction Controls">
              <FrictionControls
                surface={surface}
                massKg={massKg}
                velocityMs={velocityMs}
                onSurfaceChange={setSurface}
                onMassChange={setMassKg}
                onVelocityChange={setVelocityMs}
                onLaunch={handleLaunch}
                onReset={handleReset}
                simResult={simResult}
                loading={loading}
                showForces={showForces}
                onShowForcesChange={setShowForces}
              />
            </ErrorBoundary>
          </div>
        </div>

        <ErrorBoundary label="Real World Friction">
          <FrictionRealWorld surface={surface} />
        </ErrorBoundary>

        <ErrorBoundary label="Friction Lesson">
          <FrictionLesson simResult={simResult} surface={surface} />
        </ErrorBoundary>

      </div>
    </ErrorBoundary>
  );
}
