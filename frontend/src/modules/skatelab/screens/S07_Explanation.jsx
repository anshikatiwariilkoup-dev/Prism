import React from 'react';
import { renderLatex } from '../../../utils/katex';
import { SURFACES } from '../physics';

/**
 * S07_Explanation Screen: Scientific Principles & Reflection
 * Connects experimental findings to physical laws with non-judgmental prediction review.
 * Props: { trials, surface, simResult, prediction, onContinue }
 */
export default function S07_Explanation({
  trials = [],
  surface,
  simResult,
  prediction,
  onContinue,
}) {
  const currentSurf = (surface && SURFACES[surface]) ||
    (simResult?.surface && SURFACES[simResult.surface]) ||
    SURFACES.ordinary;

  // Non-judgmental prediction evaluation
  const renderPredictionReflection = () => {
    if (!prediction || prediction.skipped) {
      return (
        <div style={{ background: 'rgba(20, 184, 166, 0.1)', borderLeft: '4px solid #14B8A6', padding: '14px 18px', borderRadius: '0 8px 8px 0' }}>
          <strong style={{ color: '#2DD4BF', display: 'block', marginBottom: '2px' }}>
            🧪 Straight to Experimentation
          </strong>
          <span style={{ color: '#D1D5DB', fontSize: '0.92rem' }}>
            You went straight to experimenting — great scientific instinct! Testing hypotheses through hands-on observation is the bedrock of physics.
          </span>
        </div>
      );
    }

    if (prediction.uncertainty || prediction.response === 'not_sure') {
      return (
        <div style={{ background: 'rgba(245, 158, 11, 0.1)', borderLeft: '4px solid #F59E0B', padding: '14px 18px', borderRadius: '0 8px 8px 0' }}>
          <strong style={{ color: '#FBBF24', display: 'block', marginBottom: '2px' }}>
            🤔 Testing Curiosity with Evidence
          </strong>
          <span style={{ color: '#D1D5DB', fontSize: '0.92rem' }}>
            Admitting uncertainty and running trials to find the truth is what real scientists do every day. Your trials proved that surfaces with more grip produce higher friction!
          </span>
        </div>
      );
    }

    if (prediction.response === 'grippy') {
      return (
        <div style={{ background: 'rgba(16, 185, 129, 0.12)', borderLeft: '4px solid #10B981', padding: '14px 18px', borderRadius: '0 8px 8px 0' }}>
          <strong style={{ color: '#34D399', display: 'block', marginBottom: '2px' }}>
            ✓ Your prediction was on track!
          </strong>
          <span style={{ color: '#D1D5DB', fontSize: '0.92rem' }}>
            Surfaces with more grip (higher coefficient of friction μ) exert a greater braking force, bringing Alex to a halt in a much shorter distance.
          </span>
        </div>
      );
    }

    return (
      <div style={{ background: 'rgba(139, 92, 246, 0.1)', borderLeft: '4px solid #8B5CF6', padding: '14px 18px', borderRadius: '0 8px 8px 0' }}>
        <strong style={{ color: '#C4B5FD', display: 'block', marginBottom: '2px' }}>
          💡 A Surprising Discovery!
        </strong>
        <span style={{ color: '#D1D5DB', fontSize: '0.92rem' }}>
          Interesting — the results might have surprised you! That's what science is for. Smooth, slippery ice allows momentum to carry Alex much farther because there is very little friction opposing the glide.
        </span>
      </div>
    );
  };

  // Worked example calculation string
  const vVal = simResult?.speed || 10;
  const muVal = simResult?.mu || currentSurf.mu;
  const workedFormula = `d = \\frac{v_0^2}{2 \\mu g} = \\frac{(${vVal})^2}{2 \\times ${muVal} \\times 9.81} = \\frac{${vVal * vVal}}{${(2 * muVal * 9.81).toFixed(2)}} \\approx ${(vVal * vVal / (2 * muVal * 9.81)).toFixed(1)}\\text{ m}`;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', width: '100%' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
        <span
          style={{
            fontSize: '0.8rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: '#8B5CF6',
            background: 'rgba(139, 92, 246, 0.15)',
            padding: '4px 12px',
            borderRadius: '16px',
            border: '1px solid rgba(139, 92, 246, 0.3)',
          }}
        >
          Core Physics
        </span>
        <h2 style={{ fontSize: '2rem', fontWeight: 700, margin: '8px 0 6px', color: '#fff' }}>
          The Science Behind the Skate
        </h2>
        <p style={{ color: '#9CA3AF', fontSize: '0.95rem', margin: 0 }}>
          Unpacking the equations that govern motion, friction, and stopping distance.
        </p>
      </div>

      <div
        className="glass-card"
        style={{
          padding: '28px',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.75rem',
          border: '1px solid rgba(139, 92, 246, 0.25)',
          marginBottom: '1.5rem',
        }}
      >
        {/* Prediction Reflection */}
        {renderPredictionReflection()}

        {/* 1. What Friction Is */}
        <div>
          <h3 style={{ fontSize: '1.2rem', color: '#E5E7EB', marginBottom: '8px' }}>
            1. What is Friction?
          </h3>
          <p style={{ color: '#D1D5DB', fontSize: '0.95rem', lineHeight: 1.6, margin: 0 }}>
            Even surfaces that feel perfectly smooth have tiny microscopic bumps and grooves. When two materials rub together, these microscopic peaks collide and snag on each other. This electromagnetic resistance is called <strong>friction</strong>, and it always pushes in the direction opposite to motion.
          </p>
        </div>

        {/* 2. The Formula */}
        <div>
          <h3 style={{ fontSize: '1.2rem', color: '#E5E7EB', marginBottom: '8px' }}>
            2. The Friction Equations
          </h3>
          <p style={{ color: '#D1D5DB', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '12px' }}>
            The friction force <span dangerouslySetInnerHTML={{ __html: renderLatex('f', false) }} /> depends on the coefficient of friction <span dangerouslySetInnerHTML={{ __html: renderLatex('\\mu', false) }} /> and the normal force <span dangerouslySetInnerHTML={{ __html: renderLatex('N = mg', false) }} /> pressing into the ground:
          </p>

          <div className="katex-block" dangerouslySetInnerHTML={{ __html: renderLatex('f = \\mu N = \\mu m g') }} />

          <p style={{ color: '#D1D5DB', fontSize: '0.95rem', lineHeight: 1.6, margin: '12px 0' }}>
            By Newton's Second Law (<span dangerouslySetInnerHTML={{ __html: renderLatex('F = ma', false) }} />), deceleration is:
          </p>

          <div className="katex-block" dangerouslySetInnerHTML={{ __html: renderLatex('a = \\frac{f}{m} = \\frac{\\mu m g}{m} = \\mu g') }} />

          <p style={{ color: '#D1D5DB', fontSize: '0.95rem', lineHeight: 1.6, margin: '12px 0' }}>
            Using kinematic motion equations, stopping distance <span dangerouslySetInnerHTML={{ __html: renderLatex('d', false) }} /> from starting speed <span dangerouslySetInnerHTML={{ __html: renderLatex('v_0', false) }} /> is:
          </p>

          <div className="katex-block" dangerouslySetInnerHTML={{ __html: renderLatex('d = \\frac{v_0^2}{2 \\mu g}') }} />
        </div>

        {/* 3. The Key Insight: Mass Cancels! */}
        <div
          style={{
            background: 'rgba(20, 184, 166, 0.08)',
            border: '1px solid rgba(20, 184, 166, 0.3)',
            borderRadius: '10px',
            padding: '18px 20px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span style={{ fontSize: '1.3rem' }}>⚡</span>
            <h4 style={{ color: '#2DD4BF', margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>
              The Key Insight: Mass Cancels Out!
            </h4>
          </div>
          <p style={{ color: '#E5E7EB', fontSize: '0.92rem', lineHeight: 1.6, margin: 0 }}>
            Notice that mass (<span dangerouslySetInnerHTML={{ __html: renderLatex('m', false) }} />) divides out in the deceleration formula. While a heavier skater has more inertia resisting stopping, gravity presses them down harder, creating an equally larger friction force! Therefore, a heavier and a lighter skater on the same surface at the same speed stop in the <strong>exact same distance</strong>!
          </p>
        </div>

        {/* Worked Example */}
        {simResult && (
          <div
            style={{
              background: 'rgba(255, 255, 255, 0.03)',
              borderRadius: '10px',
              padding: '18px 20px',
              border: '1px solid rgba(255, 255, 255, 0.08)',
            }}
          >
            <h4 style={{ color: '#F59E0B', margin: '0 0 10px', fontSize: '0.95rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Worked Example with Your Last Trial:
            </h4>
            <div className="katex-block" dangerouslySetInnerHTML={{ __html: renderLatex(workedFormula) }} />
            <p style={{ color: '#9CA3AF', fontSize: '0.85rem', margin: '8px 0 0', textAlign: 'center' }}>
              Measured stopping distance: <strong style={{ color: '#F59E0B' }}>{simResult.stopping_distance_m.toFixed(1)} metres</strong>.
            </p>
          </div>
        )}

        {/* 4. Model Limitations Note */}
        <div>
          <h4 style={{ fontSize: '0.95rem', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>
            Real-World Physics Note
          </h4>
          <p style={{ color: '#9CA3AF', fontSize: '0.88rem', lineHeight: 1.5, margin: 0 }}>
            Our mathematical model assumes uniform surface roughness and purely kinetic sliding friction. In the real world, aerodynamics (air resistance), wheel bearing friction, wheel deformation, and ice temperature also play minor roles.
          </p>
        </div>
      </div>

      {/* Button to Challenge */}
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button
          onClick={onContinue}
          style={{
            background: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)',
            color: '#fff',
            border: 'none',
            padding: '14px 32px',
            borderRadius: '8px',
            fontWeight: 700,
            fontSize: '1rem',
            cursor: 'pointer',
            boxShadow: '0 4px 18px rgba(124, 58, 237, 0.45)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <span>Try the Challenge</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
}
