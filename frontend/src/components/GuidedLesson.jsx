import React, { useState } from 'react';
import { renderLatex } from '../utils/katex';
import DensityCalculator from './DensityCalculator';
import DefectsPanel from './DefectsPanel';
import ElectricalMagneticPanel from './ElectricalMagneticPanel';

function Section({ title, defaultOpen = false, accent = '#8B5CF6', children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={{ marginBottom: '6px', borderRadius: '10px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.06)' }}>
      <button
        className="collapsible-header"
        onClick={() => setOpen(o => !o)}
        style={{ borderRadius: 0 }}
      >
        <span>{title}</span>
        <span style={{ color: accent, fontSize: '1.1rem', fontWeight: 400, transition: 'transform 0.2s', display: 'inline-block', transform: open ? 'rotate(45deg)' : 'none' }}>
          +
        </span>
      </button>
      {open && (
        <div className="collapsible-body" style={{ background: 'rgba(0,0,0,0.18)', padding: '20px 22px' }}>
          {children}
        </div>
      )}
    </div>
  );
}

function AtomsPerCellSection({ lattice, latticeData }) {
  const explanations = {
    SC: {
      tex: '8 \\times \\dfrac{1}{8} = 1',
      desc: '8 corner atoms, each shared by 8 unit cells → contribution = ⅛ each',
    },
    BCC: {
      tex: '8 \\times \\dfrac{1}{8} \\;+\\; 1 \\times 1 = 2',
      desc: '8 corner atoms (×⅛) + 1 body-centre atom (×1)',
    },
    FCC: {
      tex: '8 \\times \\dfrac{1}{8} \\;+\\; 6 \\times \\dfrac{1}{2} = 4',
      desc: '8 corner atoms (×⅛) + 6 face-centre atoms (×½)',
    },
  };
  const { tex, desc } = explanations[lattice] || {};

  return (
    <div>
      <p style={{ color: '#9CA3AF', marginBottom: '12px', fontSize: '0.9rem' }}>{desc}</p>
      {tex && (
        <div className="katex-block" dangerouslySetInnerHTML={{ __html: renderLatex(`Z = ${tex}`) }} />
      )}
      {latticeData && (
        <p style={{ marginTop: '8px', color: '#A78BFA' }}>
          ✓ Confirmed by engine: <strong>Z = {latticeData.atoms_per_cell}</strong>
        </p>
      )}
    </div>
  );
}

export default function GuidedLesson({ lattice, latticeData }) {
  return (
    <div className="glass-card">
      <h2 style={{ marginBottom: '0.4rem' }}>Guided Lesson</h2>
      <p style={{ color: '#9CA3AF', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
        Interactive explanations tied to the live simulation above, plus full reference material.
      </p>

      {/* ── INTERACTIVE ── */}
      <p style={{ color: '#8B5CF6', fontWeight: 600, fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>Interactive</p>

      <Section title="1 · Atoms per Unit Cell" defaultOpen={true}>
        <AtomsPerCellSection lattice={lattice} latticeData={latticeData} />
      </Section>

      <Section title="2 · Packing Efficiency" defaultOpen={true}>
        <p style={{ color: '#9CA3AF', marginBottom: '10px', fontSize: '0.9rem' }}>
          The Atomic Packing Factor (APF) is the fraction of cell volume occupied by atoms, derived symbolically via SymPy:
        </p>
        {latticeData?.packing_factor_formula_latex ? (
          <div className="katex-block" dangerouslySetInnerHTML={{ __html: renderLatex(latticeData.packing_factor_formula_latex) }} />
        ) : (
          <p style={{ color: '#6B7280' }}>Waiting for backend…</p>
        )}
        {latticeData && (
          <p style={{ marginTop: '8px', color: '#14B8A6', fontWeight: 600 }}>
            Packing efficiency = {latticeData.packing_efficiency_percent.toFixed(2)}%
          </p>
        )}
      </Section>

      <Section title="3 · Density Calculator" defaultOpen={true}>
        <p style={{ color: '#9CA3AF', marginBottom: '14px', fontSize: '0.9rem' }}>
          Enter real values to calculate density using the engine formula:{' '}
          <span dangerouslySetInnerHTML={{ __html: renderLatex('d = \\dfrac{Z \\times M}{a^3 \\times N_A}', false) }} />
        </p>
        <DensityCalculator lattice={lattice} />
      </Section>

      <Section title="4 · Close-Packed Structures & Voids" defaultOpen={true}>
        <p style={{ marginBottom: '10px', fontSize: '0.9rem', color: '#D1D5DB' }}>
          In the FCC structure (and HCP — text only here), atoms are arranged in the most efficient close-packed layers (ABCABC… stacking). The empty spaces between atoms are called <em>voids</em>:
        </p>
        <ul style={{ color: '#9CA3AF', paddingLeft: '1.4rem', fontSize: '0.9rem', lineHeight: 1.8 }}>
          <li><strong style={{ color: '#14B8A6' }}>Octahedral voids:</strong> Surrounded by 6 atoms. In FCC: 1 at body-centre + 12 at edge-midpoints → 4 per unit cell. Radius ratio limit r/R = 0.414.</li>
          <li><strong style={{ color: '#2DD4BF' }}>Tetrahedral voids:</strong> Surrounded by 4 atoms. In FCC: 8 along body diagonals (¼,¼,¼ positions) → 8 per unit cell. Radius ratio limit r/R = 0.225.</li>
        </ul>
        <p style={{ marginTop: '12px', color: '#8B5CF6', fontSize: '0.88rem' }}>
          💡 Select <strong>FCC</strong> and enable "Show Voids" in the Parameters panel to visualise these positions in the 3D scene.
        </p>
        <p style={{ marginTop: '8px', color: '#9CA3AF', fontSize: '0.85rem' }}>
          HCP (hexagonal close-packed, ABABAB… stacking) has the same packing efficiency (74.05%) and the same number of octahedral/tetrahedral voids per atom, but is not modelled in the current 3D engine.
        </p>
      </Section>

      {/* ── REFERENCE ── */}
      <p style={{ color: '#9CA3AF', fontWeight: 600, fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '20px 0 8px' }}>Reference</p>

      <Section title="5 · General Characteristics of Solids">
        <ul style={{ color: '#9CA3AF', paddingLeft: '1.4rem', fontSize: '0.9rem', lineHeight: 1.85 }}>
          <li><strong style={{ color: '#E5E7EB' }}>Definite shape & volume:</strong> Constituent particles occupy fixed positions.</li>
          <li><strong style={{ color: '#E5E7EB' }}>Rigidity:</strong> Particles can only oscillate about mean positions; no translational flow.</li>
          <li><strong style={{ color: '#E5E7EB' }}>Incompressibility:</strong> Inter-particle distances are already at energy minima; very small compressibility.</li>
          <li><strong style={{ color: '#E5E7EB' }}>High density & mechanical strength:</strong> Strong short-range intermolecular forces.</li>
        </ul>
      </Section>

      <Section title="6 · Crystalline vs Amorphous Solids">
        <table>
          <thead>
            <tr><th>Property</th><th>Crystalline</th><th>Amorphous</th></tr>
          </thead>
          <tbody>
            <tr><td>Shape</td><td>Definite geometric shape</td><td>Irregular</td></tr>
            <tr><td>Melting Point</td><td>Sharp, characteristic</td><td>Gradual, over a range</td></tr>
            <tr><td>Cleavage</td><td>Clean planar surfaces</td><td>Irregular fracture</td></tr>
            <tr><td>Anisotropy</td><td>Anisotropic</td><td>Isotropic (pseudo-solid)</td></tr>
            <tr><td>Long-range order</td><td>Yes</td><td>No (short-range only)</td></tr>
            <tr><td>Examples</td><td>NaCl, diamond, iron</td><td>Glass, rubber, plastics</td></tr>
          </tbody>
        </table>
      </Section>

      <Section title="7 · Classification of Crystalline Solids">
        <table>
          <thead>
            <tr><th>Type</th><th>Constituent Particles</th><th>Bonding</th><th>Examples</th><th>Properties</th></tr>
          </thead>
          <tbody>
            <tr>
              <td>Molecular</td><td>Molecules</td><td>van der Waals / H-bond / dipole</td>
              <td>H₂O (ice), CO₂, I₂, CCl₄</td>
              <td>Soft, low mp, non-conductors</td>
            </tr>
            <tr>
              <td>Ionic</td><td>Cations + Anions</td><td>Electrostatic (Coulombic)</td>
              <td>NaCl, MgO, ZnS, CsCl</td>
              <td>Hard, brittle, high mp; insulator in solid, conductor when molten/dissolved</td>
            </tr>
            <tr>
              <td>Metallic</td><td>Metal cations + delocalised e⁻</td><td>Metallic bonding</td>
              <td>Fe, Cu, Ag, Mg, Al</td>
              <td>Malleable, ductile, lustrous, good conductors of heat & electricity</td>
            </tr>
            <tr>
              <td>Covalent / Network</td><td>Atoms</td><td>Covalent bonds</td>
              <td>Diamond, SiO₂, SiC, graphite</td>
              <td>Very hard, very high mp; usually insulators (graphite is exception)</td>
            </tr>
          </tbody>
        </table>
      </Section>

      <Section title="8 · Crystal Systems & Unit Cells">
        <p style={{ color: '#9CA3AF', fontSize: '0.9rem', marginBottom: '12px' }}>
          There are <strong style={{ color: '#E5E7EB' }}>7 primitive crystal systems</strong> (defined by axial lengths a, b, c and angles α, β, γ), which combined with centring types give <strong style={{ color: '#8B5CF6' }}>14 Bravais lattices</strong>:
        </p>
        <table>
          <thead><tr><th>System</th><th>Axes</th><th>Angles</th><th>Bravais Types</th></tr></thead>
          <tbody>
            <tr><td>Cubic</td><td>a = b = c</td><td>α = β = γ = 90°</td><td>SC, BCC, FCC</td></tr>
            <tr><td>Tetragonal</td><td>a = b ≠ c</td><td>α = β = γ = 90°</td><td>P, I</td></tr>
            <tr><td>Orthorhombic</td><td>a ≠ b ≠ c</td><td>α = β = γ = 90°</td><td>P, C, I, F</td></tr>
            <tr><td>Hexagonal</td><td>a = b ≠ c</td><td>α = β = 90°, γ = 120°</td><td>P</td></tr>
            <tr><td>Trigonal (Rhombohedral)</td><td>a = b = c</td><td>α = β = γ ≠ 90°</td><td>P</td></tr>
            <tr><td>Monoclinic</td><td>a ≠ b ≠ c</td><td>α = γ = 90°, β ≠ 90°</td><td>P, C</td></tr>
            <tr><td>Triclinic</td><td>a ≠ b ≠ c</td><td>α ≠ β ≠ γ ≠ 90°</td><td>P</td></tr>
          </tbody>
        </table>
        <p style={{ color: '#9CA3AF', fontSize: '0.85rem', marginTop: '12px' }}>
          <strong style={{ color: '#E5E7EB' }}>Centring types:</strong> P = Primitive · I = Body-centred · F = Face-centred · C = End/Base-centred
        </p>
      </Section>

      <Section title="9 · Defects in Solids">
        <DefectsPanel />
      </Section>

      <Section title="10 · Electrical & Magnetic Properties">
        <ElectricalMagneticPanel />
      </Section>
    </div>
  );
}
