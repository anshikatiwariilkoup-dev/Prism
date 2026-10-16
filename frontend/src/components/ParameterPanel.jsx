import React from 'react';

export default function ParameterPanel({
  lattice, scale, onLatticeChange, onScaleChange,
  latticeData, loading, showVoids, onShowVoidsChange
}) {
  return (
    <div>
      <h2 style={{ marginBottom: '1.5rem', color: '#A78BFA' }}>Parameters</h2>

      {/* Lattice type selector */}
      <div style={{ marginBottom: '1.2rem' }}>
        <label>Lattice Type</label>
        <select value={lattice} onChange={e => onLatticeChange(e.target.value)}>
          <option value="SC">Simple Cubic (SC)</option>
          <option value="BCC">Body-Centered Cubic (BCC)</option>
          <option value="FCC">Face-Centered Cubic (FCC)</option>
        </select>
      </div>

      {/* Scale slider */}
      <div style={{ marginBottom: '1.2rem' }}>
        <label>Lattice Constant (a) — {Number(scale).toFixed(1)} Å</label>
        <input
          type="range"
          min="0.5" max="3.0" step="0.1"
          value={scale}
          onChange={e => onScaleChange(parseFloat(e.target.value))}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#6B7280', marginTop: '-8px' }}>
          <span>0.5</span><span>1.75</span><span>3.0</span>
        </div>
      </div>

      {/* FCC void toggle */}
      {lattice === 'FCC' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.2rem', padding: '12px 16px', background: 'rgba(20,184,166,0.08)', border: '1px solid rgba(20,184,166,0.2)', borderRadius: '8px' }}>
          <input
            type="checkbox"
            id="voidsToggle"
            checked={showVoids}
            onChange={e => onShowVoidsChange(e.target.checked)}
          />
          <label htmlFor="voidsToggle" style={{ textTransform: 'none', letterSpacing: 'normal', color: '#5EEAD4', fontSize: '0.9rem', cursor: 'pointer', marginBottom: 0 }}>
            Show Octahedral / Tetrahedral Voids
          </label>
        </div>
      )}

      {/* Stats */}
      <div style={{ marginTop: '1.5rem', background: 'rgba(0,0,0,0.25)', padding: '18px', borderRadius: '10px' }}>
        <h3 style={{ color: '#9CA3AF', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px' }}>Crystal Properties</h3>
        {loading ? (
          <div className="loading-text">
            <span>⟳</span> Calculating…
          </div>
        ) : latticeData ? (
          <div>
            <div className="stat-row">
              <span className="stat-label">Atoms per Cell (Z)</span>
              <span className="stat-accent">{latticeData.atoms_per_cell}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Coordination Number</span>
              <span className="stat-value">{latticeData.coordination_number}</span>
            </div>
            <div className="stat-row" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                <span className="stat-label">Packing Efficiency</span>
                <span className="stat-value">{latticeData.packing_efficiency_percent.toFixed(2)}%</span>
              </div>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${latticeData.packing_efficiency_percent}%` }} />
              </div>
            </div>
            <div className="stat-row" style={{ border: 'none' }}>
              <span className="stat-label">Nearest Neighbour (NND)</span>
              <span className="stat-value">{latticeData.nearest_neighbor_distance?.toFixed(4)} a</span>
            </div>
          </div>
        ) : (
          <p style={{ color: '#6B7280', fontSize: '0.85rem' }}>Waiting for data…</p>
        )}
      </div>

      {/* Atom colour legend */}
      <div style={{ marginTop: '1.2rem', fontSize: '0.8rem', color: '#6B7280' }}>
        <p style={{ marginBottom: '6px', fontWeight: 600, color: '#9CA3AF' }}>Atom Colours</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span><span style={{ color: '#8B5CF6' }}>●</span> Corner atoms</span>
          {lattice === 'FCC' && <span><span style={{ color: '#A78BFA' }}>●</span> Face-centred atoms</span>}
          {lattice === 'BCC' && <span><span style={{ color: '#F59E0B' }}>●</span> Body-centred atom</span>}
          {lattice === 'FCC' && showVoids && <>
            <span><span style={{ color: '#14B8A6' }}>●</span> Octahedral voids</span>
            <span><span style={{ color: '#2DD4BF' }}>●</span> Tetrahedral voids (smaller)</span>
          </>}
        </div>
      </div>
    </div>
  );
}
