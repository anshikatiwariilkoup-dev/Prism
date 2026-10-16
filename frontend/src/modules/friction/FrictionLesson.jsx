import React, { useState } from 'react';
import { renderLatex } from '../../utils/katex';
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
          color: '#E5E7EB', fontSize: '1.05rem', fontWeight: 600, textAlign: 'left'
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
      <h2 style={{ marginBottom: '1.2rem', color: '#fff' }}>Science & Physics Fundamentals</h2>
      
      <Section title="1 · Types of Friction (Static vs Kinetic vs Rolling)" defaultOpen={true}>
        <p style={{ color: '#D1D5DB', lineHeight: 1.6 }}>
          Friction is the contact force resisting the relative motion of solid surfaces sliding against each other.
        </p>
        <ul style={{ paddingLeft: '1.5rem', margin: '0.8rem 0', color: '#9CA3AF', lineHeight: 1.8 }}>
          <li>
            <strong style={{ color: '#E5E7EB' }}>Static friction:</strong> Prevents motion from starting.{' '}
            <span dangerouslySetInnerHTML={{ __html: renderLatex('f_s \\le \\mu_s N', false) }} />
          </li>
          <li>
            <strong style={{ color: '#E5E7EB' }}>Kinetic friction:</strong> Opposes sliding once moving.{' '}
            <span dangerouslySetInnerHTML={{ __html: renderLatex('f_k = \\mu_k N', false) }} />
          </li>
          <li>
            <strong style={{ color: '#E5E7EB' }}>Rolling friction:</strong> Resistance encountered by skateboard wheels or bearings. Typically 10× to 100× smaller than sliding friction!
          </li>
        </ul>
        <div style={{ marginTop: '1rem', overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Surface Contact</th>
                <th>Coefficient (μ)</th>
                <th>Real-World Example</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Steel Blade on Ice</td><td>0.02 – 0.04</td><td>Ice Skating / Speed Skating</td></tr>
              <tr><td>Polyurethane Wheel on Hardwood</td><td>0.15 – 0.25</td><td>Indoor Roller Rink</td></tr>
              <tr><td>Skate Wheels on Concrete</td><td>0.50 – 0.65</td><td>Street Skateboarding</td></tr>
              <tr><td>Rubber Sole on Track Mat</td><td>0.75 – 0.90</td><td>Athletic Gym Flooring</td></tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="2 · Mathematical Derivation (Why Mass Cancels!)" defaultOpen={true}>
        <p style={{ color: '#D1D5DB', lineHeight: 1.6 }}>
          To determine how fast a skater decelerates, we apply Newton's Second Law and the kinetic friction formula:
        </p>
        <div className="katex-block" dangerouslySetInnerHTML={{ __html: renderLatex('N = mg \\qquad f_k = \\mu_k N = \\mu_k mg') }} />
        <div className="katex-block" dangerouslySetInnerHTML={{ __html: renderLatex('a = \\frac{f_k}{m} = \\frac{\\mu_k mg}{m} = \\mu_k g') }} />
        <p style={{ color: '#10B981', fontWeight: 700, margin: '10px 0' }}>
          💡 Notice that mass (<span dangerouslySetInnerHTML={{ __html: renderLatex('m', false) }} />) cancels out completely!
        </p>
        <p style={{ color: '#9CA3AF', fontSize: '0.9rem', lineHeight: 1.6 }}>
          This means acceleration due to friction depends <strong>solely on the surface coefficient μ and gravity g</strong>. Both a 40 kg child and an 85 kg adult on the same skateboard on the same surface will stop in the exact same distance from the same initial speed:
        </p>
        <div className="katex-block" dangerouslySetInnerHTML={{ __html: renderLatex('d = \\frac{v_0^2}{2a} = \\frac{v_0^2}{2\\mu_k g}') }} />

        {simResult && simResult.formula_latex && (
          <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(20, 184, 166, 0.1)', borderLeft: '4px solid #14B8A6', borderRadius: '4px' }}>
            <p style={{ margin: '0 0 0.5rem 0', fontWeight: 'bold', color: '#14B8A6' }}>Worked Calculation for Your Run:</p>
            <div dangerouslySetInnerHTML={{ __html: renderLatex(simResult.formula_latex) }} />
          </div>
        )}
      </Section>

      <Section title="3 · Work & Energy Dissipation (Where Does the Speed Go?)" defaultOpen={true}>
        <p style={{ color: '#D1D5DB', lineHeight: 1.6 }}>
          Kinetic Energy (KE) is converted into microscopic internal thermal energy (heat) by the work done by friction:
        </p>
        <div className="katex-block" dangerouslySetInnerHTML={{ __html: renderLatex('E_k = \\frac{1}{2}mv_0^2 \\qquad W_{\\text{friction}} = -f_k \\cdot d = -\\mu_k m g d') }} />
        <p style={{ color: '#9CA3AF', fontSize: '0.9rem' }}>
          By the Work-Energy Theorem: <span dangerouslySetInnerHTML={{ __html: renderLatex('\\Delta E_k = W_{\\text{net}} \\implies 0 - \\frac{1}{2}mv_0^2 = -\\mu_k mg d', false) }} />
        </p>
        {simResult && (
          <div style={{ marginTop: '1rem', background: 'rgba(139, 92, 246, 0.1)', border: '1px solid rgba(139, 92, 246, 0.25)', padding: '1rem', borderRadius: '8px' }}>
            <p style={{ margin: 0, color: '#E5E7EB' }}>Initial Kinetic Energy: <strong style={{ color: '#A78BFA' }}>{Math.round(simResult.kinetic_energy_j)} Joules</strong></p>
            <p style={{ margin: '4px 0 0', color: '#9CA3AF' }}>Thermal Heat Dissipated: <strong style={{ color: '#F59E0B' }}>{Math.round(simResult.kinetic_energy_j)} Joules</strong> (Generated at skate contact points)</p>
          </div>
        )}
      </Section>

      <Section title="4 · Real Skating Techniques & Physics" defaultOpen={false}>
        <ul style={{ paddingLeft: '1.5rem', color: '#9CA3AF', lineHeight: 1.8 }}>
          <li>
            <strong style={{ color: '#E5E7EB' }}>Why Ice Skates are so slippery:</strong> Contrary to older theories of pressure melting, modern surface physics shows that ice naturally maintains a permanent quasi-liquid layer of mobile water molecules even below 0°C, acting as an atomic lubricant.
          </li>
          <li>
            <strong style={{ color: '#E5E7EB' }}>The Hockey Stop:</strong> Players rapidly turn skate blades perpendicular to motion. This bites into the ice, switching from low sliding friction to macroscopic "plowing" friction with ice gouging, stopping them in under 1 second!
          </li>
          <li>
            <strong style={{ color: '#E5E7EB' }}>Power Slides on Skateboards:</strong> Turning 90° forces rolling wheels into sliding friction, rapidly dumping kinetic energy.
          </li>
        </ul>
      </Section>

      <Section title="5 · Performance Telemetry Charts" defaultOpen={false}>
        <FrictionChart simResult={simResult} />
      </Section>
    </div>
  );
}
