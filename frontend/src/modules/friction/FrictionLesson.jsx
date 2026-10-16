import React, { useState } from 'react';
import { InlineMath, BlockMath } from 'react-katex';
import FrictionChart from './FrictionChart';

function Section({ title, defaultOpen = false, children }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <div className="material-card" style={{ marginBottom: '1rem', padding: 0, overflow: 'hidden' }}>
      <button 
        className="collapsible-header" 
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '1rem', background: 'rgba(255,255,255,0.02)', border: 'none', cursor: 'pointer',
          color: '#E5E7EB', fontSize: '1.1rem', fontWeight: 600, textAlign: 'left'
        }}
      >
        <span>{title}</span>
        <span style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s' }}>▼</span>
      </button>
      {isOpen && (
        <div className="collapsible-body" style={{ padding: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          {children}
        </div>
      )}
    </div>
  );
}

export default function FrictionLesson({ simResult, surface }) {
  return (
    <div>
      <h2 style={{ marginBottom: '1.5rem', color: '#fff' }}>Learning Modules</h2>
      
      <Section title="Types of Friction" defaultOpen={true}>
        <p>Friction is the force resisting the relative motion of solid surfaces, fluid layers, and material elements sliding against each other.</p>
        <ul style={{ paddingLeft: '1.5rem', marginBottom: '1rem' }}>
          <li><strong>Static friction</strong> (<InlineMath math="f_s" />): Prevents motion. <InlineMath math="f_s \le \mu_s N" /></li>
          <li><strong>Kinetic friction</strong> (<InlineMath math="f_k" />): Opposes sliding motion. <InlineMath math="f_k = \mu_k N" /></li>
          <li><strong>Rolling friction</strong>: Resistance when a body rolls (wheels, balls). Much lower than kinetic friction.</li>
        </ul>
        <div style={{ marginTop: '1rem', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #374151', color: '#9CA3AF' }}>
                <th style={{ padding: '8px' }}>Type</th>
                <th style={{ padding: '8px' }}><InlineMath math="\mu" /> Range</th>
                <th style={{ padding: '8px' }}>Example</th>
              </tr>
            </thead>
            <tbody>
              <tr><td style={{ padding: '8px' }}>Ice on Ice</td><td style={{ padding: '8px' }}>0.02 - 0.04</td><td style={{ padding: '8px' }}>Ice Skating</td></tr>
              <tr><td style={{ padding: '8px' }}>Wood on Wood</td><td style={{ padding: '8px' }}>0.2 - 0.3</td><td style={{ padding: '8px' }}>Basketball Court</td></tr>
              <tr><td style={{ padding: '8px' }}>Rubber on Concrete</td><td style={{ padding: '8px' }}>0.6 - 0.8</td><td style={{ padding: '8px' }}>Car Tires (Dry)</td></tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="The Friction Formula" defaultOpen={true}>
        <p>To find how fast a skater decelerates, we use Newton's Second Law and the friction equation:</p>
        <div className="katex-block"><BlockMath math="N = mg" /></div>
        <div className="katex-block"><BlockMath math="f_k = \mu_k N = \mu_k mg" /></div>
        <div className="katex-block"><BlockMath math="a = \frac{f_k}{m} = \frac{\mu_k mg}{m} = \mu_k g" /></div>
        <p>
          Notice that <strong>mass (<InlineMath math="m" />) cancels out</strong>! 
          This means that acceleration due to friction is independent of mass. 
          A heavier and lighter skater on the same surface stop in the SAME distance if they start at the same speed!
        </p>
        {simResult && simResult.formula_latex && (
          <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(20, 184, 166, 0.1)', borderLeft: '4px solid #14B8A6', borderRadius: '4px' }}>
            <p style={{ margin: '0 0 0.5rem 0', fontWeight: 'bold', color: '#14B8A6' }}>For your simulation:</p>
            <BlockMath math={simResult.formula_latex} />
          </div>
        )}
      </Section>

      <Section title="Energy Dissipation" defaultOpen={true}>
        <p>Kinetic energy (KE) is the energy of motion. Friction does negative work, converting KE into heat energy.</p>
        <div className="katex-block"><BlockMath math="KE = \frac{1}{2}mv^2" /></div>
        <div className="katex-block"><BlockMath math="W_{\text{friction}} = -f_k d = -\mu_k mg d" /></div>
        <p>Work-Energy Theorem: <InlineMath math="KE_f - KE_i = W_{\text{net}}" /></p>
        <p>On a frictionless surface, energy is conserved. Friction acts as a non-conservative force.</p>
        {simResult && (
          <div style={{ marginTop: '1rem', background: 'rgba(139, 92, 246, 0.1)', padding: '1rem', borderRadius: '4px' }}>
            <p style={{ margin: 0 }}>Initial KE: <strong>{Math.round(simResult.kinetic_energy_j)} J</strong></p>
            <p style={{ margin: 0 }}>Work done by friction: <strong>-{Math.round(simResult.kinetic_energy_j)} J</strong> (Heat dissipated)</p>
          </div>
        )}
      </Section>

      <Section title="Skating Physics in Depth" defaultOpen={false}>
        <ul style={{ paddingLeft: '1.5rem' }}>
          <li style={{ marginBottom: '0.5rem' }}><strong>Why ice skates are nearly frictionless:</strong> Traditionally thought to be pressure-melting (the thin blade concentrates weight, lowering melting point). Modern physics actually points to surface pre-melting — a permanent microscopic liquid layer on ice at the surface.</li>
          <li style={{ marginBottom: '0.5rem' }}><strong>Hockey stops:</strong> Applying the blade at a sharp angle creates "plowing" friction, dramatically increasing the coefficient of friction and stopping you quickly.</li>
          <li style={{ marginBottom: '0.5rem' }}><strong>Curling:</strong> Sweeping the ice in front of the stone locally heats it, creating a thin water film that reduces friction on one side, causing a controlled curve.</li>
        </ul>
      </Section>

      <Section title="Surface Comparison Charts" defaultOpen={false}>
        <FrictionChart simResult={simResult} />
      </Section>
    </div>
  );
}
