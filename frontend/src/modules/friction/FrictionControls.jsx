import React from 'react';

const SURFACES = [
  { id: 'ice',      label: 'Ice Rink',     color: '#A5F3FC', mu: 0.03 },
  { id: 'wood',     label: 'Wood Floor',   color: '#FDE68A', mu: 0.20 },
  { id: 'concrete', label: 'Concrete',     color: '#9CA3AF', mu: 0.50 },
  { id: 'rubber',   label: 'Rubber Mat',   color: '#4B5563', mu: 0.80 },
];

export default function FrictionControls({
  surface, massKg, velocityMs, onSurfaceChange, onMassChange, onVelocityChange,
  onLaunch, onReset, simResult, loading, showForces, onShowForcesChange
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      
      <div>
        <label className="stat-label" style={{ marginBottom: '0.5rem', display: 'block' }}>Surface Type</label>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
          {SURFACES.map(s => (
            <button
              key={s.id}
              onClick={() => onSurfaceChange(s.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '0.5rem',
                background: surface === s.id ? 'rgba(139, 92, 246, 0.1)' : 'rgba(255,255,255,0.05)',
                border: `1px solid ${surface === s.id ? '#8B5CF6' : 'rgba(255,255,255,0.1)'}`,
                borderRadius: '6px',
                color: '#fff',
                cursor: 'pointer',
                textAlign: 'left'
              }}
            >
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: s.color }} />
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{s.label}</span>
                <span style={{ fontSize: '0.75rem', color: '#9CA3AF' }}>μ = {s.mu}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
          <label className="stat-label">Mass (kg)</label>
          <span className="stat-value">{massKg} kg</span>
        </div>
        <input 
          type="range" 
          min="30" max="120" step="1" 
          value={massKg} 
          onChange={e => onMassChange(parseFloat(e.target.value))}
          style={{ width: '100%', accentColor: '#8B5CF6' }}
        />
      </div>

      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
          <label className="stat-label">Initial Velocity (m/s)</label>
          <span className="stat-value">{velocityMs} m/s</span>
        </div>
        <input 
          type="range" 
          min="1" max="20" step="0.5" 
          value={velocityMs} 
          onChange={e => onVelocityChange(parseFloat(e.target.value))}
          style={{ width: '100%', accentColor: '#8B5CF6' }}
        />
      </div>

      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: '#E5E7EB', cursor: 'pointer' }}>
        <input 
          type="checkbox" 
          checked={showForces}
          onChange={e => onShowForcesChange(e.target.checked)}
          style={{ accentColor: '#8B5CF6' }}
        />
        Show Force Vectors
      </label>

      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
        <button 
          onClick={onLaunch}
          disabled={loading}
          style={{
            flex: 1,
            background: '#8B5CF6',
            color: '#fff',
            border: 'none',
            padding: '12px',
            borderRadius: '6px',
            fontWeight: 'bold',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.7 : 1
          }}
        >
          {loading ? 'Calculating...' : 'Launch Skater'}
        </button>
        {simResult && (
          <button 
            onClick={onReset}
            style={{
              background: 'rgba(255,255,255,0.1)',
              color: '#E5E7EB',
              border: '1px solid rgba(255,255,255,0.2)',
              padding: '12px 16px',
              borderRadius: '6px',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >
            Reset
          </button>
        )}
      </div>

      {simResult && (
        <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <h4 style={{ margin: '0 0 1rem 0', color: '#14B8A6' }}>Simulation Results</h4>
          <div className="stat-row">
            <span className="stat-label">Stopping Distance</span>
            <span className="stat-accent">{simResult.stopping_distance_m.toFixed(2)} m</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">Stopping Time</span>
            <span className="stat-value">{simResult.stopping_time_s.toFixed(2)} s</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">Friction Force</span>
            <span className="stat-value">{simResult.friction_force_n.toFixed(1)} N</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">Deceleration</span>
            <span className="stat-value">{simResult.deceleration_ms2.toFixed(2)} m/s²</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">Initial KE</span>
            <span className="stat-value">{Math.round(simResult.kinetic_energy_j)} J</span>
          </div>
        </div>
      )}
    </div>
  );
}
