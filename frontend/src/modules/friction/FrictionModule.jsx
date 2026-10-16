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
  const [velocityMs, setVelocityMs] = useState(6);
  const [simResult, setSimResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showForces, setShowForces] = useState(true);
  
  // Game Mode: Bullseye Target Stop Challenge
  const [gameMode, setGameMode] = useState(false); // sandbox vs target game
  const [targetDistance, setTargetDistance] = useState(25); // Target is at 25m
  const [challengeStatus, setChallengeStatus] = useState(null); // 'win' | 'short' | 'overshot' | null

  const runSimulation = async (customVel = velocityMs) => {
    setLoading(true);
    setError(null);
    setChallengeStatus(null);
    try {
      const data = await fetchFriction(surface, massKg, customVel);
      setSimResult(data);
      setIsAnimating(true);
    } catch (err) {
      console.error(err);
      setError('Cannot reach backend — make sure uvicorn is running on port 8000.');
    } finally {
      setLoading(false);
    }
  };

  const handleLaunch = () => {
    runSimulation(velocityMs);
  };

  const handleKickPush = () => {
    const newVel = Math.min(20, Math.round((velocityMs + 2) * 10) / 10);
    setVelocityMs(newVel);
    runSimulation(newVel);
  };

  const handleReset = () => {
    setSimResult(null);
    setIsAnimating(false);
    setChallengeStatus(null);
  };

  const handleAnimationComplete = () => {
    setIsAnimating(false);
    if (gameMode && simResult) {
      const diff = simResult.stopping_distance_m - targetDistance;
      if (Math.abs(diff) <= 2.0) {
        setChallengeStatus('win');
      } else if (diff < -2.0) {
        setChallengeStatus('short');
      } else {
        setChallengeStatus('overshot');
      }
    }
  };

  return (
    <ErrorBoundary label="Friction Module">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* ── Mode Selection Header ── */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          background: 'rgba(18, 22, 31, 0.75)',
          padding: '14px 20px',
          borderRadius: '14px',
          border: '1px solid rgba(255, 255, 255, 0.08)',
        }}>
          <div>
            <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff', marginRight: '8px' }}>
              🎮 3D Skate Physics Arena
            </span>
            <span style={{ fontSize: '0.82rem', color: '#9CA3AF' }}>
              Interactive Sandbox & Motion Simulation
            </span>
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button
              onClick={() => { setGameMode(false); setChallengeStatus(null); }}
              style={{
                background: !gameMode ? '#7C3AED' : 'rgba(255,255,255,0.06)',
                border: `1px solid ${!gameMode ? '#8B5CF6' : 'rgba(255,255,255,0.1)'}`,
                color: !gameMode ? '#fff' : '#9CA3AF',
                padding: '6px 14px',
                borderRadius: '8px',
                fontSize: '0.82rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              🛠️ Free Sandbox
            </button>
            <button
              onClick={() => { setGameMode(true); setChallengeStatus(null); }}
              style={{
                background: gameMode ? '#F59E0B' : 'rgba(255,255,255,0.06)',
                border: `1px solid ${gameMode ? '#F59E0B' : 'rgba(255,255,255,0.1)'}`,
                color: gameMode ? '#000' : '#9CA3AF',
                padding: '6px 14px',
                borderRadius: '8px',
                fontSize: '0.82rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              🎯 Target Stop Challenge
            </button>
          </div>
        </div>

        {/* ── Challenge Mode Target Banner ── */}
        {gameMode && (
          <div style={{
            background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.15), rgba(217, 119, 6, 0.08))',
            border: '1.5px solid rgba(245, 158, 11, 0.35)',
            padding: '14px 20px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}>
            <div>
              <strong style={{ color: '#FCD34D', fontSize: '0.95rem' }}>🎯 Mission: Stop right inside the {targetDistance}m Target Zone!</strong>
              <p style={{ color: '#D1D5DB', fontSize: '0.82rem', margin: '4px 0 0' }}>
                Tune your initial launch speed or switch surfaces to glide into the target zone without overshooting or stopping short.
              </p>
            </div>

            {challengeStatus === 'win' && (
              <div style={{ background: '#10B981', color: '#000', padding: '6px 14px', borderRadius: '20px', fontWeight: 900, fontSize: '0.85rem' }}>
                🎉 PERFECT STOP! 🏆 ⭐⭐⭐
              </div>
            )}
            {challengeStatus === 'short' && (
              <div style={{ background: '#F59E0B', color: '#000', padding: '6px 14px', borderRadius: '20px', fontWeight: 900, fontSize: '0.85rem' }}>
                ⚠️ Stopped Short! Give a stronger push or pick a smoother surface.
              </div>
            )}
            {challengeStatus === 'overshot' && (
              <div style={{ background: '#EF4444', color: '#fff', padding: '6px 14px', borderRadius: '20px', fontWeight: 900, fontSize: '0.85rem' }}>
                💥 Overshot! Reduce speed or choose a grippier surface with higher μ.
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="error-banner">
            ⚠ {error}
          </div>
        )}

        {/* ── 3D Visualizer & Game Controls ── */}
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
                targetDistance={gameMode ? targetDistance : null}
                onAnimationComplete={handleAnimationComplete}
                onKickPush={handleKickPush}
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

        {/* ── Real World Context ── */}
        <ErrorBoundary label="Real World Friction">
          <FrictionRealWorld surface={surface} />
        </ErrorBoundary>

        {/* ── Theory & Formulas ── */}
        <ErrorBoundary label="Friction Lesson">
          <FrictionLesson simResult={simResult} surface={surface} />
        </ErrorBoundary>

      </div>
    </ErrorBoundary>
  );
}
