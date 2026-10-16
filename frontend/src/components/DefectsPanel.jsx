import React from 'react';

/* ── Schottky SVG ── */
function SchottkyDiagram() {
  const rows = 4, cols = 4;
  const missing = new Set(['1-1', '2-3']); // (row-col) missing pairs
  const gap = 48, r = 18, offset = 24;

  return (
    <svg width={cols * gap} height={rows * gap} viewBox={`0 0 ${cols * gap} ${rows * gap}`} style={{ display: 'block', margin: '12px auto' }}>
      {Array.from({ length: rows }, (_, row) =>
        Array.from({ length: cols }, (_, col) => {
          const key = `${row}-${col}`;
          const isMissing = missing.has(key);
          const isCation = (row + col) % 2 === 0;
          const cx = offset + col * gap;
          const cy = offset + row * gap;
          return isMissing ? (
            <circle key={key} cx={cx} cy={cy} r={r} fill="none" stroke="#14B8A6" strokeWidth={2} strokeDasharray="5 4" />
          ) : (
            <circle key={key} cx={cx} cy={cy} r={r} fill={isCation ? '#8B5CF6' : '#14B8A6'} />
          );
        })
      )}
      {/* Legend */}
      <circle cx={10} cy={rows * gap - 8} r={5} fill="#8B5CF6" />
      <text x={18} y={rows * gap - 4} fill="#9CA3AF" fontSize="9">Cation</text>
      <circle cx={55} cy={rows * gap - 8} r={5} fill="#14B8A6" />
      <text x={63} y={rows * gap - 4} fill="#9CA3AF" fontSize="9">Anion</text>
      <circle cx={100} cy={rows * gap - 8} r={5} fill="none" stroke="#14B8A6" strokeWidth={1.5} strokeDasharray="3 3" />
      <text x={108} y={rows * gap - 4} fill="#9CA3AF" fontSize="9">Vacancy</text>
    </svg>
  );
}

/* ── Frenkel SVG ── */
function FrenkelDiagram() {
  const rows = 4, cols = 4;
  const missingPos = '1-2';
  const interstitialPos = { cx: 96, cy: 96 }; // between (1,1) and (2,2)
  const gap = 48, r = 18, offset = 24;

  return (
    <svg width={cols * gap} height={rows * gap} viewBox={`0 0 ${cols * gap} ${rows * gap}`} style={{ display: 'block', margin: '12px auto' }}>
      {Array.from({ length: rows }, (_, row) =>
        Array.from({ length: cols }, (_, col) => {
          const key = `${row}-${col}`;
          const isMissing = key === missingPos;
          const isCation = (row + col) % 2 === 0;
          const cx = offset + col * gap;
          const cy = offset + row * gap;
          return isMissing ? (
            <circle key={key} cx={cx} cy={cy} r={r} fill="none" stroke="#8B5CF6" strokeWidth={2} strokeDasharray="5 4" />
          ) : (
            <circle key={key} cx={cx} cy={cy} r={r} fill={isCation ? '#8B5CF6' : '#14B8A6'} />
          );
        })
      )}
      {/* Interstitial displaced cation */}
      <circle cx={interstitialPos.cx} cy={interstitialPos.cy} r={13} fill="#F59E0B" stroke="#FCD34D" strokeWidth={1.5} />
      <text x={interstitialPos.cx} y={interstitialPos.cy + 4} fill="#fff" fontSize="8" textAnchor="middle">i</text>
      {/* Legend */}
      <circle cx={10} cy={rows * gap - 8} r={5} fill="#F59E0B" />
      <text x={18} y={rows * gap - 4} fill="#9CA3AF" fontSize="9">Interstitial cation</text>
    </svg>
  );
}

export default function DefectsPanel() {
  return (
    <div>
      {/* Schottky */}
      <div style={{ marginBottom: '2rem' }}>
        <h3 style={{ color: '#A78BFA', marginBottom: '8px' }}>Schottky Defect</h3>
        <p style={{ color: '#9CA3AF', fontSize: '0.9rem', marginBottom: '10px', lineHeight: 1.65 }}>
          Equal numbers of cation and anion vacancies form. Electrical neutrality is maintained.
          Density <strong style={{ color: '#E5E7EB' }}>decreases</strong>.
          Common in ionic crystals with similar-sized ions: NaCl, KCl, CsCl.
        </p>
        <div style={{ background: '#0B0E14', borderRadius: '10px', padding: '12px', border: '1px solid rgba(255,255,255,0.06)' }}>
          <SchottkyDiagram />
          <p style={{ textAlign: 'center', color: '#6B7280', fontSize: '0.78rem', marginTop: '4px' }}>Dashed circles = vacant lattice sites</p>
        </div>
      </div>

      {/* Frenkel */}
      <div style={{ marginBottom: '2rem' }}>
        <h3 style={{ color: '#A78BFA', marginBottom: '8px' }}>Frenkel Defect</h3>
        <p style={{ color: '#9CA3AF', fontSize: '0.9rem', marginBottom: '10px', lineHeight: 1.65 }}>
          A cation leaves its lattice site (creating a vacancy) and squeezes into an interstitial site.
          Density is <strong style={{ color: '#E5E7EB' }}>unchanged</strong>.
          Requires a large difference in ion sizes: AgBr, ZnS, AgCl.
        </p>
        <div style={{ background: '#0B0E14', borderRadius: '10px', padding: '12px', border: '1px solid rgba(255,255,255,0.06)' }}>
          <FrenkelDiagram />
          <p style={{ textAlign: 'center', color: '#6B7280', fontSize: '0.78rem', marginTop: '4px' }}>
            Amber = cation displaced to interstitial · Dashed = vacated site
          </p>
        </div>
      </div>

      {/* Non-stoichiometric */}
      <div style={{ marginBottom: '2rem' }}>
        <h3 style={{ color: '#A78BFA', marginBottom: '8px' }}>Non-Stoichiometric Defects</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div style={{ padding: '14px', background: 'rgba(0,0,0,0.2)', borderRadius: '8px', borderLeft: '3px solid #8B5CF6' }}>
            <p style={{ color: '#A78BFA', fontWeight: 600, marginBottom: '6px', fontSize: '0.88rem' }}>Metal Excess</p>
            <p style={{ color: '#9CA3AF', fontSize: '0.85rem', lineHeight: 1.6 }}>
              Extra metal cations at interstitial sites (e.g. ZnO turns yellow on heating — Zn²⁺ + 2e⁻ trapped → <em>n</em>-type semiconductor).
              Anion vacancies trapping electrons create <strong style={{ color: '#E5E7EB' }}>F-centres</strong> (colour centres), e.g. yellow NaCl, blue KCl.
            </p>
          </div>
          <div style={{ padding: '14px', background: 'rgba(0,0,0,0.2)', borderRadius: '8px', borderLeft: '3px solid #14B8A6' }}>
            <p style={{ color: '#5EEAD4', fontWeight: 600, marginBottom: '6px', fontSize: '0.88rem' }}>Metal Deficiency</p>
            <p style={{ color: '#9CA3AF', fontSize: '0.85rem', lineHeight: 1.6 }}>
              Cation vacancies compensated by higher-valence cations (e.g. FeO: some Fe²⁺ sites occupied by Fe³⁺, leaving cation vacancies → <em>p</em>-type behaviour).
            </p>
          </div>
        </div>
      </div>

      {/* Impurity */}
      <div>
        <h3 style={{ color: '#A78BFA', marginBottom: '8px' }}>Impurity Defects</h3>
        <p style={{ color: '#9CA3AF', fontSize: '0.9rem', lineHeight: 1.65 }}>
          Foreign atoms are introduced into the lattice. Example: adding SrCl₂ to NaCl — each Sr²⁺ ion replaces two Na⁺ sites but occupies only one, creating <strong style={{ color: '#E5E7EB' }}>one cation vacancy</strong> per Sr²⁺ to maintain charge neutrality.
          In semiconductors, this is the basis of <em>n</em>-type (Group 15 dopant: P, As) and <em>p</em>-type (Group 13 dopant: B, Ga) doping.
        </p>
      </div>
    </div>
  );
}
