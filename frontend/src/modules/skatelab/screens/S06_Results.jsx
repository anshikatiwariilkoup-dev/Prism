import React, { useState, useEffect } from 'react';
import { SURFACES } from '../physics';

/**
 * S06_Results Screen: Data & Trial Comparison
 * Animated stopping distance bar, current run stats, comparison table.
 * Props: { simResult, trials, onNewTrial, onContinue, surface, speed }
 */
export default function S06_Results({
  simResult,
  trials = [],
  onNewTrial,
  onContinue,
  surface,
  speed,
}) {
  const [animatedWidth, setAnimatedWidth] = useState(0);

  const surfInfo = (surface && SURFACES[surface]) ||
    (simResult?.surface && SURFACES[simResult.surface]) ||
    SURFACES.ordinary;

  const currentDist = simResult ? simResult.stopping_distance_m : 0;
  const currentSpeed = speed || simResult?.speed || 0;

  // Visual distance scale: dynamic cap so bar fills meaningfully
  const maxScaleDist = Math.max(120, Math.ceil(currentDist / 40) * 40);
  const fillPercent = Math.min(100, Math.max(4, (currentDist / maxScaleDist) * 100));

  useEffect(() => {
    // Trigger smooth CSS fill animation after mount
    const timer = setTimeout(() => {
      setAnimatedWidth(fillPercent);
    }, 60);
    return () => clearTimeout(timer);
  }, [fillPercent]);

  // Last 5 trials for comparison
  const last5Trials = trials.slice(-5);
  const currentTrialId = trials.length > 0 ? trials[trials.length - 1].id : null;

  return (
    <div style={{ maxWidth: '780px', margin: '0 auto', width: '100%' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
        <span
          style={{
            fontSize: '0.8rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: '#14B8A6',
            background: 'rgba(20, 184, 166, 0.12)',
            padding: '4px 12px',
            borderRadius: '16px',
            border: '1px solid rgba(20, 184, 166, 0.25)',
          }}
        >
          Trial Results
        </span>
        <h2 style={{ fontSize: '2rem', fontWeight: 700, margin: '8px 0 6px', color: '#fff' }}>
          Stopping Distance Measured
        </h2>
        <p style={{ color: '#9CA3AF', fontSize: '0.95rem', margin: 0 }}>
          Alex has come to a complete stop. Here is how far momentum carried the skate.
        </p>
      </div>

      {/* Main Results Card */}
      <div
        className="glass-card"
        style={{
          padding: '28px',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.5rem',
          border: '1px solid rgba(139, 92, 246, 0.3)',
          marginBottom: '1.5rem',
        }}
      >
        {/* Big Number & Conditions */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Final Stopping Distance
            </span>
            <div style={{ fontSize: '2.8rem', fontWeight: 800, color: '#F59E0B', lineHeight: 1.1, marginTop: '4px' }}>
              {currentDist.toFixed(1)} metres
            </div>
          </div>
          <div
            style={{
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '10px',
              padding: '12px 18px',
              textAlign: 'right',
            }}
          >
            <div style={{ fontSize: '0.78rem', color: '#9CA3AF', textTransform: 'uppercase' }}>Conditions Used</div>
            <div style={{ color: surfInfo.color, fontWeight: 700, fontSize: '0.98rem' }}>
              {surfInfo.label} (μ = {surfInfo.mu})
            </div>
            <div style={{ color: '#E5E7EB', fontSize: '0.9rem', fontWeight: 600 }}>
              Speed: {currentSpeed} m/s
            </div>
          </div>
        </div>

        {/* Animated Distance Bar */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#9CA3AF', marginBottom: '6px' }}>
            <span>0 m (Brakes start)</span>
            <span>Scale max: {maxScaleDist} m</span>
          </div>
          <div
            style={{
              width: '100%',
              height: '18px',
              background: 'rgba(255, 255, 255, 0.06)',
              borderRadius: '9px',
              padding: '3px',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${animatedWidth}%`,
                background: 'linear-gradient(90deg, #F59E0B 0%, #FBBF24 100%)',
                borderRadius: '6px',
                boxShadow: '0 0 12px rgba(245, 158, 11, 0.5)',
                transition: 'width 0.9s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            />
          </div>
        </div>

        {/* Note on scientific method */}
        <div
          style={{
            background: 'rgba(139, 92, 246, 0.08)',
            borderLeft: '4px solid #8B5CF6',
            padding: '12px 16px',
            borderRadius: '0 8px 8px 0',
            fontSize: '0.88rem',
            color: '#D1D5DB',
          }}
        >
          💡 <strong>Scientific Tip:</strong> Try changing one thing at a time to understand what matters most!
        </div>

        {/* Trial Comparison Table */}
        {last5Trials.length > 0 && (
          <div>
            <h4 style={{ fontSize: '0.9rem', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0 0 10px' }}>
              Trial Comparison (Last {last5Trials.length})
            </h4>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', color: '#9CA3AF', fontSize: '0.78rem' }}>
                    <th style={{ padding: '8px 10px' }}>Trial</th>
                    <th style={{ padding: '8px 10px' }}>Surface</th>
                    <th style={{ padding: '8px 10px' }}>Speed</th>
                    <th style={{ padding: '8px 10px' }}>Decel (a)</th>
                    <th style={{ padding: '8px 10px' }}>Stopping Distance (d)</th>
                  </tr>
                </thead>
                <tbody>
                  {last5Trials.map((t, idx) => {
                    const isCurrent = t.id === currentTrialId;
                    const surfaceLabel = SURFACES[t.surface]?.label || t.surface;
                    return (
                      <tr
                        key={t.id || idx}
                        style={{
                          background: isCurrent ? 'rgba(139, 92, 246, 0.16)' : 'transparent',
                          borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                          fontWeight: isCurrent ? 700 : 400,
                        }}
                      >
                        <td style={{ padding: '10px' }}>
                          #{trials.indexOf(t) + 1} {isCurrent && '★'}
                        </td>
                        <td style={{ padding: '10px', color: SURFACES[t.surface]?.color || '#E5E7EB' }}>
                          {surfaceLabel}
                        </td>
                        <td style={{ padding: '10px' }}>{t.speed} m/s</td>
                        <td style={{ padding: '10px' }}>{t.decel.toFixed(2)} m/s²</td>
                        <td style={{ padding: '10px', color: '#F59E0B' }}>
                          {t.distance.toFixed(1)} m
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Buttons: Try Again & See the Science */}
      <div style={{ display: 'flex', gap: '12px', justifyContent: 'space-between' }}>
        <button
          onClick={onNewTrial}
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
          ↻ Try Another Trial
        </button>

        <button
          onClick={onContinue}
          style={{
            background: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)',
            color: '#fff',
            border: 'none',
            padding: '12px 28px',
            borderRadius: '8px',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 4px 18px rgba(124, 58, 237, 0.4)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <span>See the Science</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
}
