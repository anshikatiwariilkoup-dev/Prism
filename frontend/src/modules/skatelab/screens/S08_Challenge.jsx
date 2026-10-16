import React, { useState } from 'react';
import { SURFACES, CHALLENGE, calcDistance } from '../physics';

/**
 * S08_Challenge Screen: Safety Zone Challenge
 * Client-side calculation to stop Alex within 45m at 12 m/s.
 * Props: { onResult, attempts = 0, onContinue }
 */
export default function S08_Challenge({ onResult, attempts = 0, onContinue }) {
  const [selectedSurface, setSelectedSurface] = useState('slippery');
  const [result, setResult] = useState(null);

  const handleTest = () => {
    const mu = SURFACES[selectedSurface].mu;
    const distance = calcDistance(CHALLENGE.initialSpeed, mu);
    const success = distance <= CHALLENGE.targetDistance;

    const res = {
      surface: selectedSurface,
      distance,
      success,
    };
    setResult(res);

    if (onResult) {
      onResult(res);
    }
  };

  const handleRetry = () => {
    setResult(null);
  };

  // Determine failure count (from props or local)
  const failureCount = attempts;

  return (
    <div style={{ maxWidth: '720px', margin: '0 auto', width: '100%' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
        <span
          style={{
            fontSize: '0.8rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: '#F59E0B',
            background: 'rgba(245, 158, 11, 0.12)',
            padding: '4px 12px',
            borderRadius: '16px',
            border: '1px solid rgba(245, 158, 11, 0.25)',
          }}
        >
          Challenge Mode
        </span>
        <h2 style={{ fontSize: '2rem', fontWeight: 700, margin: '8px 0 6px', color: '#fff' }}>
          The Safety Zone Challenge
        </h2>
        <p style={{ color: '#9CA3AF', fontSize: '0.95rem', margin: 0 }}>
          Put your friction knowledge to the test in a high-stakes scenario!
        </p>
      </div>

      <div
        className="glass-card"
        style={{
          padding: '28px',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.5rem',
          border: '1px solid rgba(245, 158, 11, 0.3)',
          marginBottom: '1.5rem',
        }}
      >
        {/* Story Box */}
        <div
          style={{
            background: 'rgba(245, 158, 11, 0.08)',
            border: '1.5px solid rgba(245, 158, 11, 0.3)',
            borderRadius: '12px',
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px',
          }}
        >
          <div style={{ fontSize: '1.8rem', lineHeight: 1 }}>⚠️</div>
          <div>
            <h3 style={{ color: '#FBBF24', margin: '0 0 6px', fontSize: '1.05rem', fontWeight: 700 }}>
              Emergency Situation!
            </h3>
            <p style={{ color: '#F3F4F6', fontSize: '0.94rem', lineHeight: 1.5, margin: 0 }}>
              Alex is heading toward a crowd at <strong>{CHALLENGE.initialSpeed} m/s</strong>. The safety zone ends at exactly <strong>{CHALLENGE.targetDistance} metres</strong>. Choose the right surface to stop Alex safely before reaching the crowd!
            </p>
          </div>
        </div>

        {/* Visual Track Target Representation */}
        <div
          style={{
            background: 'rgba(0, 0, 0, 0.35)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '10px',
            padding: '14px 18px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#9CA3AF', marginBottom: '6px' }}>
            <span>0 m (Start)</span>
            <span style={{ color: '#10B981', fontWeight: 700 }}>Safety Zone Limit: 45 m</span>
            <span style={{ color: '#EF4444' }}>Danger Zone (&gt; 45 m)</span>
          </div>
          <div
            style={{
              position: 'relative',
              height: '24px',
              background: 'rgba(239, 68, 68, 0.2)',
              borderRadius: '6px',
              overflow: 'hidden',
              border: '1px solid rgba(239, 68, 68, 0.3)',
            }}
          >
            {/* Safe zone green section (45m out of ~150m scale = 30%) */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: '32%',
                background: 'rgba(16, 185, 129, 0.25)',
                borderRight: '2px dashed #10B981',
              }}
            />
            {result && (
              <div
                style={{
                  position: 'absolute',
                  left: `${Math.min(96, Math.max(2, (result.distance / 150) * 100))}%`,
                  top: '2px',
                  bottom: '2px',
                  width: '10px',
                  borderRadius: '3px',
                  background: result.success ? '#10B981' : '#F59E0B',
                  boxShadow: `0 0 8px ${result.success ? '#10B981' : '#F59E0B'}`,
                  transform: 'translateX(-50%)',
                }}
              />
            )}
          </div>
        </div>

        {/* Surface Selection */}
        <div>
          <label className="stat-label" style={{ marginBottom: '8px', display: 'block', fontSize: '0.8rem' }}>
            Choose Surface for Alex's Track:
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
            {Object.entries(SURFACES).map(([key, s]) => {
              const isSelected = selectedSurface === key;
              return (
                <button
                  key={key}
                  disabled={result !== null && result.success}
                  onClick={() => setSelectedSurface(key)}
                  style={{
                    background: isSelected ? 'rgba(139, 92, 246, 0.22)' : 'rgba(255, 255, 255, 0.04)',
                    border: `1.5px solid ${isSelected ? '#8B5CF6' : 'rgba(255, 255, 255, 0.1)'}`,
                    borderRadius: '10px',
                    padding: '14px 10px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: result?.success ? 'default' : 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ width: '16px', height: '16px', borderRadius: '50%', background: s.color }} />
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fff' }}>
                    {s.label}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: '#9CA3AF' }}>
                    μ = {s.mu}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Button: Test It */}
        {!result && (
          <button
            onClick={handleTest}
            style={{
              padding: '14px',
              background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
              color: '#000',
              border: 'none',
              borderRadius: '10px',
              fontSize: '1rem',
              fontWeight: 800,
              cursor: 'pointer',
              boxShadow: '0 4px 16px rgba(245, 158, 11, 0.4)',
            }}
          >
            Test It!
          </button>
        )}

        {/* Results Feedback Banner */}
        {result && (
          <div>
            {result.success ? (
              <div
                style={{
                  background: 'rgba(16, 185, 129, 0.15)',
                  border: '1.5px solid #10B981',
                  borderRadius: '10px',
                  padding: '16px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <div style={{ fontSize: '2rem' }}>🎉</div>
                <div>
                  <h4 style={{ color: '#34D399', margin: '0 0 2px', fontSize: '1.1rem', fontWeight: 700 }}>
                    ✓ Alex stopped safely! Well done!
                  </h4>
                  <p style={{ color: '#E5E7EB', margin: 0, fontSize: '0.92rem' }}>
                    Alex stopped in <strong>{result.distance.toFixed(1)} metres</strong>, well before the 45-metre boundary!
                  </p>
                </div>
              </div>
            ) : (
              <div
                style={{
                  background: 'rgba(245, 158, 11, 0.12)',
                  border: '1.5px solid #F59E0B',
                  borderRadius: '10px',
                  padding: '16px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <div style={{ fontSize: '2rem' }}>⚠️</div>
                <div>
                  <h4 style={{ color: '#FBBF24', margin: '0 0 2px', fontSize: '1.1rem', fontWeight: 700 }}>
                    Too Far!
                  </h4>
                  <p style={{ color: '#E5E7EB', margin: 0, fontSize: '0.92rem' }}>
                    Alex went <strong>{result.distance.toFixed(1)} m</strong> — {(result.distance - CHALLENGE.targetDistance).toFixed(1)} m too far. Try a different surface!
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Adaptive Hint after 2 failures */}
        {failureCount >= 2 && !result?.success && (
          <div
            style={{
              background: 'rgba(59, 130, 246, 0.12)',
              border: '1px solid rgba(59, 130, 246, 0.3)',
              borderRadius: '8px',
              padding: '12px 16px',
              fontSize: '0.9rem',
              color: '#93C5FD',
            }}
          >
            💡 <strong>Hint:</strong> Which surface has the most grip? Higher grip means higher deceleration!
          </div>
        )}

        {/* Worked Answer after 3 failures */}
        {failureCount >= 3 && !result?.success && (
          <div
            style={{
              background: 'rgba(139, 92, 246, 0.12)',
              border: '1px solid rgba(139, 92, 246, 0.3)',
              borderRadius: '8px',
              padding: '14px 18px',
              fontSize: '0.88rem',
              color: '#DDD6FE',
              lineHeight: 1.5,
            }}
          >
            <strong style={{ color: '#A78BFA', display: 'block', marginBottom: '4px' }}>
              Worked Solution:
            </strong>
            At 12 m/s: <br />
            • Slippery Ice (μ=0.05): d = 12² / (2 × 0.05 × 9.81) = <strong>146.8 m</strong> (exceeds 45 m limit!) <br />
            • Ordinary Pavement (μ=0.25): d = 12² / (2 × 0.25 × 9.81) = <strong>29.4 m</strong> (&lt; 45 m ✓) <br />
            • Rough Grip Tape (μ=0.55): d = 12² / (2 × 0.55 × 9.81) = <strong>13.3 m</strong> (&lt; 45 m ✓) <br />
            <em>Select either Ordinary Pavement or Rough Grip Tape to pass!</em>
          </div>
        )}
      </div>

      {/* Buttons */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {result && !result.success && (
          <button
            onClick={handleRetry}
            style={{
              background: 'rgba(255, 255, 255, 0.08)',
              color: '#E5E7EB',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              padding: '12px 24px',
              borderRadius: '8px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            ↻ Try a Different Surface
          </button>
        )}

        {result && result.success && (
          <button
            onClick={onContinue}
            style={{
              marginLeft: 'auto',
              background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
              color: '#fff',
              border: 'none',
              padding: '14px 32px',
              borderRadius: '8px',
              fontWeight: 700,
              fontSize: '1rem',
              cursor: 'pointer',
              boxShadow: '0 4px 18px rgba(16, 185, 129, 0.45)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <span>Claim Your Reward</span>
            <span>🏆</span>
          </button>
        )}
      </div>
    </div>
  );
}
