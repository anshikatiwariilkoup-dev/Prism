import React from 'react';
import { SURFACES } from '../physics';

/**
 * SimpleSkateDiagram: Clean SVG visualization of test track with markers.
 */
function SimpleSkateDiagram({ surface }) {
  const surf = SURFACES[surface] || SURFACES.ordinary;

  return (
    <div
      style={{
        background: 'rgba(11, 14, 20, 0.7)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '12px',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', fontSize: '0.8rem', color: '#9CA3AF' }}>
        <span>Track Setup</span>
        <span style={{ color: surf.color, fontWeight: 600 }}>{surf.label}</span>
      </div>

      <svg viewBox="0 0 200 80" width="100%" height="110" style={{ maxWidth: '280px' }} fill="none">
        {/* Track Bed */}
        <rect x="10" y="46" width="180" height="12" rx="3" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />

        {/* Active Surface Overlay on Track */}
        <rect x="50" y="47" width="138" height="10" rx="2" fill={surf.color} opacity="0.4" />

        {/* Start Line */}
        <line x1="25" y1="36" x2="25" y2="62" stroke="#14B8A6" strokeWidth="2" strokeLinecap="round" />
        <text x="25" y="30" fill="#14B8A6" fontSize="7" fontWeight="bold" textAnchor="middle">START</text>

        {/* Braking Marker */}
        <line x1="50" y1="36" x2="50" y2="62" stroke="#8B5CF6" strokeWidth="2" strokeLinecap="round" />
        <text x="50" y="30" fill="#A78BFA" fontSize="7" fontWeight="bold" textAnchor="middle">COAST</text>

        {/* Question Mark End Target */}
        <line x1="165" y1="36" x2="165" y2="62" stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="2 2" />
        <circle cx="165" cy="28" r="7" fill="rgba(245, 158, 11, 0.2)" stroke="#F59E0B" strokeWidth="1" />
        <text x="165" y="31" fill="#FDE68A" fontSize="9" fontWeight="bold" textAnchor="middle">?</text>

        {/* Skater dot at coasting start point */}
        <circle cx="50" cy="42" r="5" fill="#8B5CF6" stroke="#fff" strokeWidth="1.5" />
        {/* Velocity arrow */}
        <path d="M 58 42 L 72 42 M 68 39 L 72 42 L 68 45" stroke="#14B8A6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>

      <span style={{ fontSize: '0.75rem', color: '#6B7280', textAlign: 'center' }}>
        Friction force slows Alex down once coasting begins at the marker.
      </span>
    </div>
  );
}

/**
 * S05_Experiment Screen: Lab Experimentation Interface
 * Props: { surface, speed, onSurface, onSpeed, onRun, loading, trialCount, trials, onReset }
 */
export default function S05_Experiment({
  surface,
  speed,
  onSurface,
  onSpeed,
  onRun,
  loading = false,
  trialCount = 0,
  trials = [],
  onReset,
}) {
  const last3Trials = trials.slice(-3).reverse();

  return (
    <div style={{ maxWidth: '840px', margin: '0 auto', width: '100%' }}>
      {/* Top Banner / Trial Counter */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
        <div>
          <h2 style={{ fontSize: '1.85rem', fontWeight: 700, margin: '0 0 4px', color: '#fff' }}>
            Skate Lab Experiment
          </h2>
          <p style={{ color: '#9CA3AF', fontSize: '0.92rem', margin: 0 }}>
            Set your conditions, launch Alex, and record the stopping data.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span
            style={{
              background: 'rgba(139, 92, 246, 0.15)',
              border: '1px solid rgba(139, 92, 246, 0.35)',
              color: '#C4B5FD',
              padding: '6px 14px',
              borderRadius: '20px',
              fontWeight: 700,
              fontSize: '0.88rem',
            }}
          >
            Trial #{trialCount + 1}
          </span>
          {onReset && (
            <button
              onClick={onReset}
              style={{
                background: 'transparent',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                color: '#9CA3AF',
                padding: '6px 12px',
                borderRadius: '8px',
                fontSize: '0.8rem',
                cursor: 'pointer',
              }}
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Main 2-Col Experiment Layout */}
      <div className="two-col" style={{ gridTemplateColumns: '1fr 1.35fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {/* Left: Diagram */}
        <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <SimpleSkateDiagram surface={surface} />

          {/* Quick info note */}
          <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '12px', borderRadius: '8px', fontSize: '0.82rem', color: '#9CA3AF', lineHeight: 1.5 }}>
            <strong style={{ color: '#E5E7EB' }}>Tip for young scientists:</strong>
            <br />
            Change only <em>one variable at a time</em> (either surface OR speed) so you can clearly see what caused the change.
          </div>
        </div>

        {/* Right: Controls */}
        <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Surface selector */}
          <div>
            <label className="stat-label" style={{ marginBottom: '8px', display: 'block', fontSize: '0.8rem', letterSpacing: '0.06em' }}>
              Select Surface Type
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
              {Object.entries(SURFACES).map(([key, s]) => {
                const isSelected = surface === key;
                return (
                  <button
                    key={key}
                    onClick={() => onSurface(key)}
                    style={{
                      background: isSelected ? 'rgba(139, 92, 246, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                      border: `1.5px solid ${isSelected ? '#8B5CF6' : 'rgba(255, 255, 255, 0.1)'}`,
                      borderRadius: '10px',
                      padding: '12px 8px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '6px',
                      cursor: 'pointer',
                      textAlign: 'center',
                      transition: 'all 0.15s ease',
                      boxShadow: isSelected ? '0 0 12px rgba(139, 92, 246, 0.3)' : 'none',
                    }}
                  >
                    <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: s.color }} />
                    <span style={{ fontSize: '0.82rem', fontWeight: 600, color: isSelected ? '#fff' : '#D1D5DB' }}>
                      {s.label}
                    </span>
                    <span style={{ fontSize: '0.72rem', color: isSelected ? '#C4B5FD' : '#9CA3AF', fontFamily: 'monospace' }}>
                      μ = {s.mu}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Speed slider */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <label className="stat-label" style={{ margin: 0, fontSize: '0.8rem', letterSpacing: '0.06em' }}>
                Initial Velocity (Starting Speed)
              </label>
              <span className="stat-value" style={{ color: '#14B8A6', fontSize: '1.05rem', fontWeight: 700 }}>
                {speed} m/s
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="20"
              step="1"
              value={speed}
              onChange={(e) => onSpeed(parseFloat(e.target.value))}
              style={{ width: '100%', accentColor: '#8B5CF6', margin: '4px 0 6px' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#6B7280' }}>
              <span>1 m/s (Gentle Push)</span>
              <span>10 m/s</span>
              <span>20 m/s (Sprint)</span>
            </div>
          </div>

          {/* Run Experiment Button */}
          <button
            onClick={onRun}
            disabled={loading}
            style={{
              padding: '14px',
              background: loading ? '#4B5563' : 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)',
              color: '#fff',
              border: 'none',
              borderRadius: '10px',
              fontSize: '1rem',
              fontWeight: 700,
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              boxShadow: loading ? 'none' : '0 4px 18px rgba(124, 58, 237, 0.45)',
              marginTop: '4px',
            }}
          >
            {loading ? (
              <>
                <span className="loading-text" style={{ padding: 0, color: '#fff' }}>Simulating Run...</span>
              </>
            ) : (
              <>
                <span>Run Experiment</span>
                <span style={{ fontSize: '1.1rem' }}>▶</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Last 3 Trials Mini Summary */}
      {last3Trials.length > 0 && (
        <div className="glass-card" style={{ padding: '16px 20px' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '10px' }}>
            Recent Trial History
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(3, last3Trials.length)}, 1fr)`, gap: '10px' }}>
            {last3Trials.map((t, idx) => {
              const surfInfo = SURFACES[t.surface] || { label: t.surface, color: '#A5F3FC' };
              return (
                <div
                  key={t.id || idx}
                  style={{
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '8px',
                    padding: '10px 12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '2px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#9CA3AF' }}>
                    <span style={{ color: surfInfo.color, fontWeight: 600 }}>{surfInfo.label}</span>
                    <span>{t.speed} m/s</span>
                  </div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#F59E0B' }}>
                    {typeof t.distance === 'number' ? t.distance.toFixed(1) : t.distance} m
                  </div>
                  <span style={{ fontSize: '0.7rem', color: '#6B7280' }}>
                    decel: {typeof t.decel === 'number' ? t.decel.toFixed(2) : t.decel} m/s²
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
