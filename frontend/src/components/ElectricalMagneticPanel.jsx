import React from 'react';

function BandDiagram({ type }) {
  const configs = {
    Conductor:     { valY: 50, valH: 60, condY: 30, condH: 40, gapH: 0,  gapColor: 'none', overlap: true },
    Semiconductor: { valY: 90, valH: 40, condY: 20, condH: 35, gapH: 25, gapColor: '#14B8A6' },
    Insulator:     { valY: 110, valH: 30, condY: 10, condH: 25, gapH: 65, gapColor: '#F59E0B' },
  };
  const c = configs[type];
  const W = 90, H = 160;

  return (
    <div style={{ textAlign: 'center' }}>
      <p style={{ color: '#9CA3AF', fontSize: '0.82rem', marginBottom: '6px', fontWeight: 600 }}>{type}</p>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {/* Conduction band */}
        <rect x={10} y={c.condY} width={W - 20} height={c.condH} fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.2)" strokeWidth={1} />
        <text x={W/2} y={c.condY + c.condH/2 + 4} fill="#6B7280" fontSize="8" textAnchor="middle">CB</text>

        {/* Gap or overlap label */}
        {c.overlap ? (
          <text x={W/2} y={c.condY + c.condH + 8} fill="#A78BFA" fontSize="8" textAnchor="middle">Overlap</text>
        ) : c.gapH > 0 && (
          <>
            <text x={W/2} y={c.valY - c.gapH/2 + 4} fill={c.gapColor} fontSize="8" textAnchor="middle">
              {type === 'Insulator' ? 'Large gap' : 'Small gap'}
            </text>
            <line x1={10} y1={c.valY - c.gapH} x2={W-10} y2={c.valY - c.gapH} stroke={c.gapColor} strokeWidth={0.8} strokeDasharray="3 2" />
          </>
        )}

        {/* Valence band */}
        <rect x={10} y={c.valY} width={W - 20} height={c.valH} fill="#8B5CF6" opacity={0.7} rx={2} />
        <text x={W/2} y={c.valY + c.valH/2 + 4} fill="#fff" fontSize="8" textAnchor="middle">VB</text>

        {/* E axis arrow */}
        <line x1={5} y1={H - 8} x2={5} y2={5} stroke="#4B5563" strokeWidth={1} />
        <polygon points="5,4 2,10 8,10" fill="#4B5563" />
        <text x={8} y={H/2} fill="#4B5563" fontSize="7" transform={`rotate(-90, 8, ${H/2})`} textAnchor="middle">E</text>
      </svg>
    </div>
  );
}

export default function ElectricalMagneticPanel() {
  return (
    <div>
      {/* Band theory */}
      <h3 style={{ color: '#A78BFA', marginBottom: '12px' }}>Band Theory of Solids</h3>
      <div style={{ display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: '16px', background: '#0B0E14', padding: '20px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.06)', marginBottom: '1.5rem' }}>
        <BandDiagram type="Conductor" />
        <BandDiagram type="Semiconductor" />
        <BandDiagram type="Insulator" />
      </div>
      <p style={{ color: '#9CA3AF', fontSize: '0.88rem', lineHeight: 1.65, marginBottom: '1.5rem' }}>
        <strong style={{ color: '#E5E7EB' }}>Conductors</strong> have overlapping valence (VB) and conduction bands (CB) — electrons flow freely.{' '}
        <strong style={{ color: '#E5E7EB' }}>Semiconductors</strong> have a small band gap (&lt;3 eV) bridgeable by thermal energy or photons.{' '}
        <strong style={{ color: '#E5E7EB' }}>Insulators</strong> have a large gap (&gt;5 eV) — no conduction under normal conditions.
      </p>

      {/* Doping */}
      <h3 style={{ color: '#A78BFA', marginBottom: '10px' }}>Semiconductor Doping</h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '1.5rem' }}>
        <div style={{ padding: '14px 16px', background: 'rgba(0,0,0,0.2)', borderRadius: '8px', borderLeft: '3px solid #8B5CF6' }}>
          <p style={{ color: '#A78BFA', fontWeight: 600, marginBottom: '6px' }}>n-type</p>
          <p style={{ color: '#9CA3AF', fontSize: '0.85rem', lineHeight: 1.6 }}>
            Group <strong style={{ color: '#E5E7EB' }}>15</strong> dopant (P, As, Sb) added to Si/Ge.
            5 valence electrons — 4 bond covalently, 1 extra is delocalised.
            Majority carriers: <strong style={{ color: '#E5E7EB' }}>electrons</strong>.
          </p>
        </div>
        <div style={{ padding: '14px 16px', background: 'rgba(0,0,0,0.2)', borderRadius: '8px', borderLeft: '3px solid #14B8A6' }}>
          <p style={{ color: '#5EEAD4', fontWeight: 600, marginBottom: '6px' }}>p-type</p>
          <p style={{ color: '#9CA3AF', fontSize: '0.85rem', lineHeight: 1.6 }}>
            Group <strong style={{ color: '#E5E7EB' }}>13</strong> dopant (B, Al, Ga) added to Si/Ge.
            3 valence electrons — creates an electron "hole" in the lattice.
            Majority carriers: <strong style={{ color: '#E5E7EB' }}>holes</strong>.
          </p>
        </div>
      </div>

      {/* Magnetic properties */}
      <h3 style={{ color: '#A78BFA', marginBottom: '10px' }}>Magnetic Properties</h3>
      <table>
        <thead>
          <tr><th>Type</th><th>Behaviour</th><th>Origin</th><th>Examples</th></tr>
        </thead>
        <tbody>
          <tr>
            <td style={{ color: '#A78BFA' }}>Diamagnetic</td>
            <td>Weakly repelled</td>
            <td>All electrons paired — no net spin</td>
            <td>H₂O, NaCl, C₆H₆, N₂</td>
          </tr>
          <tr>
            <td style={{ color: '#A78BFA' }}>Paramagnetic</td>
            <td>Weakly attracted</td>
            <td>Unpaired electrons; random domain alignment</td>
            <td>O₂, Cu²⁺, Fe³⁺, Cr³⁺</td>
          </tr>
          <tr>
            <td style={{ color: '#F59E0B' }}>Ferromagnetic</td>
            <td>Strongly attracted; permanent magnetism possible</td>
            <td>Unpaired electrons + spontaneous domain alignment</td>
            <td>Fe, Co, Ni, CrO₂</td>
          </tr>
          <tr>
            <td style={{ color: '#A78BFA' }}>Antiferromagnetic</td>
            <td>Very weak; net moment ≈ 0</td>
            <td>Adjacent domains aligned antiparallel (equal)</td>
            <td>MnO, MnF₂</td>
          </tr>
          <tr>
            <td style={{ color: '#14B8A6' }}>Ferrimagnetic</td>
            <td>Weakly attracted; net moment &gt; 0</td>
            <td>Adjacent domains antiparallel but unequal</td>
            <td>Fe₃O₄, ferrites (MFe₂O₄)</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
