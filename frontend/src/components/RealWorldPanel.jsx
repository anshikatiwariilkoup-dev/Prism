import React from 'react';

const MATERIALS = {
  FCC: [
    { name: 'Copper', symbol: 'Cu', a: '361 pm', note: 'Excellent electrical conductor' },
    { name: 'Aluminium', symbol: 'Al', a: '405 pm', note: 'Lightweight structural metal' },
    { name: 'Silver', symbol: 'Ag', a: '409 pm', note: 'Highest electrical conductivity' },
  ],
  BCC: [
    { name: 'Iron (α)', symbol: 'Fe', a: '287 pm', note: 'Ferromagnetic, used in steel' },
    { name: 'Chromium', symbol: 'Cr', a: '288 pm', note: 'Hard, corrosion-resistant' },
    { name: 'Tungsten', symbol: 'W', a: '316 pm', note: 'Highest melting point of metals' },
  ],
  SC: [
    { name: 'Polonium', symbol: 'Po', a: '335 pm', note: 'Only natural SC metal (α-form)' },
  ],
};

const ACCENT = { FCC: '#8B5CF6', BCC: '#F59E0B', SC: '#14B8A6' };

export default function RealWorldPanel({ lattice }) {
  const examples = MATERIALS[lattice] || [];
  const accent = ACCENT[lattice];

  return (
    <div className="glass-card">
      <h2 style={{ marginBottom: '0.4rem' }}>Real-World Materials</h2>
      <p style={{ color: '#9CA3AF', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
        Elements that crystallise in the <strong style={{ color: accent }}>{lattice}</strong> structure
      </p>

      {/* Material cards */}
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
        {examples.map(ex => (
          <div key={ex.symbol} className="material-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
              <h4 style={{ color: '#E5E7EB', fontFamily: 'Sora, sans-serif' }}>{ex.name}</h4>
              <span style={{ background: accent, color: '#fff', borderRadius: '6px', padding: '2px 8px', fontSize: '0.8rem', fontWeight: 700 }}>{ex.symbol}</span>
            </div>
            <p style={{ color: accent, fontSize: '0.88rem', marginBottom: '4px', fontWeight: 600 }}>a = {ex.a}</p>
            <p style={{ color: '#9CA3AF', fontSize: '0.82rem' }}>{ex.note}</p>
          </div>
        ))}
      </div>

      {/* Other solid types */}
      <h3 style={{ marginBottom: '0.8rem', fontSize: '1rem', color: '#9CA3AF' }}>Other Solid Types</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '12px' }}>
        {[
          { type: 'Ionic', color: '#14B8A6', examples: 'NaCl — Na⁺ and Cl⁻ each occupy FCC sublattices offset by ½a', },
          { type: 'Covalent / Network', color: '#A78BFA', examples: 'Diamond — each C bonded to 4 others in tetrahedral arrangement (not shown in 3D here)', },
          { type: 'Molecular', color: '#F59E0B', examples: 'Dry ice (CO₂), Iodine (I₂) — molecules held by van der Waals forces', },
        ].map(s => (
          <div key={s.type} style={{ padding: '14px 16px', background: 'rgba(0,0,0,0.2)', borderRadius: '10px', borderLeft: `3px solid ${s.color}` }}>
            <p style={{ color: s.color, fontWeight: 600, marginBottom: '5px', fontSize: '0.88rem' }}>{s.type}</p>
            <p style={{ color: '#9CA3AF', fontSize: '0.82rem', lineHeight: 1.5 }}>{s.examples}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
