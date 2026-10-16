import React, { useState, useEffect } from 'react';

/**
 * S02_Introduction Screen: Watch & Wonder
 * Dual-track comparative CSS animation demonstrating contrasting stopping distances.
 * Props: { onSkip, onReplay }
 */
export default function S02_Introduction({ onSkip, onReplay }) {
  const [animKey, setAnimKey] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      setPrefersReducedMotion(mediaQuery.matches);

      const handleChange = (e) => setPrefersReducedMotion(e.matches);
      mediaQuery.addEventListener?.('change', handleChange);
      return () => mediaQuery.removeEventListener?.('change', handleChange);
    }
  }, []);

  const handleReplay = () => {
    setAnimKey((prev) => prev + 1);
    if (onReplay) onReplay();
  };

  return (
    <div style={{ maxWidth: '720px', margin: '0 auto', width: '100%' }}>
      {/* Inline styles for CSS keyframe animations */}
      <style>{`
        @keyframes slideSlippery {
          0% { transform: translateX(0px); }
          15% { transform: translateX(90px); }
          40% { transform: translateX(250px); }
          70% { transform: translateX(380px); }
          100% { transform: translateX(430px); }
        }
        @keyframes slideGrippy {
          0% { transform: translateX(0px); }
          12% { transform: translateX(60px); }
          25% { transform: translateX(110px); }
          45% { transform: translateX(130px); }
          100% { transform: translateX(130px); }
        }
      `}</style>

      {/* Screen Header */}
      <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
        <span
          style={{
            fontSize: '0.8rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: '#14B8A6',
            background: 'rgba(20, 184, 166, 0.12)',
            padding: '4px 12px',
            borderRadius: '16px',
            border: '1px solid rgba(20, 184, 166, 0.25)',
          }}
        >
          Step 1: Observation
        </span>
        <h2 style={{ fontSize: '2rem', fontWeight: 700, margin: '8px 0 6px', color: '#fff' }}>
          Watch & Wonder
        </h2>
        <p style={{ color: '#9CA3AF', fontSize: '0.95rem', margin: 0 }}>
          Alex pushes off with identical force on two different surfaces. Notice where each skate stops.
        </p>
      </div>

      {/* Animation Container */}
      <div
        className="glass-card"
        key={animKey}
        style={{
          padding: '24px',
          marginBottom: '1.75rem',
          border: '1px solid rgba(139, 92, 246, 0.25)',
        }}
      >
        {prefersReducedMotion ? (
          <div
            style={{
              padding: '2rem',
              textAlign: 'center',
              background: 'rgba(255, 255, 255, 0.03)',
              borderRadius: '10px',
              border: '1px dashed rgba(255, 255, 255, 0.15)',
            }}
          >
            <p style={{ color: '#E5E7EB', fontSize: '1.05rem', marginBottom: '0.5rem' }}>
              <strong>Reduced Motion Mode Active:</strong>
            </p>
            <p style={{ color: '#9CA3AF', margin: 0 }}>
              On Slippery Ice, Alex traveled <strong style={{ color: '#A5F3FC' }}>146.8 metres</strong> before stopping.
              <br />
              On Rough Grip Tape, Alex stopped in only <strong style={{ color: '#6EE7B7' }}>13.3 metres</strong>!
            </p>
          </div>
        ) : (
          <div>
            {/* Lane 1: Slippery Ice */}
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#A5F3FC' }}>
                  Lane A: Slippery Ice (Low Friction)
                </span>
                <span style={{ fontSize: '0.75rem', color: '#9CA3AF' }}>Glides far</span>
              </div>
              <div
                style={{
                  position: 'relative',
                  height: '48px',
                  background: 'linear-gradient(90deg, rgba(165, 243, 252, 0.12) 0%, rgba(165, 243, 252, 0.03) 100%)',
                  borderRadius: '8px',
                  border: '1px solid rgba(165, 243, 252, 0.25)',
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '0 8px',
                }}
              >
                {/* Distance tick marks */}
                <div style={{ position: 'absolute', left: '25%', top: 0, bottom: 0, width: '1px', background: 'rgba(255,255,255,0.06)' }} />
                <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: '1px', background: 'rgba(255,255,255,0.06)' }} />
                <div style={{ position: 'absolute', left: '75%', top: 0, bottom: 0, width: '1px', background: 'rgba(255,255,255,0.06)' }} />

                {/* Animated Skater */}
                <div
                  style={{
                    position: 'absolute',
                    left: '8px',
                    width: '36px',
                    height: '32px',
                    borderRadius: '8px 4px 4px 8px',
                    background: 'linear-gradient(135deg, #38BDF8 0%, #0284C7 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 0 12px rgba(56, 189, 248, 0.45)',
                    animation: 'slideSlippery 12s cubic-bezier(0.2, 0.8, 0.2, 1) infinite',
                  }}
                >
                  <span style={{ fontSize: '1rem' }}>⛸️</span>
                </div>

                {/* Final Stop Marker */}
                <div
                  style={{
                    position: 'absolute',
                    left: '460px',
                    top: '8px',
                    bottom: '8px',
                    width: '2px',
                    background: '#A5F3FC',
                    opacity: 0.7,
                  }}
                />
              </div>
            </div>

            {/* Lane 2: Rough Grip Tape */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#6EE7B7' }}>
                  Lane B: Rough Grip Tape (High Friction)
                </span>
                <span style={{ fontSize: '0.75rem', color: '#9CA3AF' }}>Stops short</span>
              </div>
              <div
                style={{
                  position: 'relative',
                  height: '48px',
                  background: 'linear-gradient(90deg, rgba(110, 231, 183, 0.12) 0%, rgba(110, 231, 183, 0.03) 100%)',
                  borderRadius: '8px',
                  border: '1px solid rgba(110, 231, 183, 0.25)',
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '0 8px',
                }}
              >
                {/* Distance tick marks */}
                <div style={{ position: 'absolute', left: '25%', top: 0, bottom: 0, width: '1px', background: 'rgba(255,255,255,0.06)' }} />
                <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: '1px', background: 'rgba(255,255,255,0.06)' }} />
                <div style={{ position: 'absolute', left: '75%', top: 0, bottom: 0, width: '1px', background: 'rgba(255,255,255,0.06)' }} />

                {/* Animated Skater */}
                <div
                  style={{
                    position: 'absolute',
                    left: '8px',
                    width: '36px',
                    height: '32px',
                    borderRadius: '8px 4px 4px 8px',
                    background: 'linear-gradient(135deg, #10B981 0%, #047857 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 0 12px rgba(16, 185, 129, 0.45)',
                    animation: 'slideGrippy 12s cubic-bezier(0.2, 0.8, 0.2, 1) infinite',
                  }}
                >
                  <span style={{ fontSize: '1rem' }}>🛹</span>
                </div>

                {/* Final Stop Marker */}
                <div
                  style={{
                    position: 'absolute',
                    left: '160px',
                    top: '8px',
                    bottom: '8px',
                    width: '2px',
                    background: '#6EE7B7',
                    opacity: 0.7,
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Curiosity Question */}
        <div
          style={{
            marginTop: '1.5rem',
            padding: '16px',
            background: 'rgba(139, 92, 246, 0.08)',
            borderRadius: '10px',
            border: '1px solid rgba(139, 92, 246, 0.2)',
          }}
        >
          <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '1.3rem', lineHeight: 1 }}>🤔</span>
            <div>
              <h4 style={{ color: '#E5E7EB', margin: '0 0 4px', fontSize: '1rem', fontWeight: 600 }}>
                Why did Alex stop at such different places?
              </h4>
              <p style={{ color: '#9CA3AF', fontSize: '0.9rem', margin: 0, lineHeight: 1.5 }}>
                What do you think made the difference? Let's formulate an inquiry and find out through data!
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Buttons */}
      <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
        <button
          onClick={handleReplay}
          style={{
            background: 'rgba(255, 255, 255, 0.08)',
            color: '#E5E7EB',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            padding: '12px 20px',
            borderRadius: '8px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          ↻ Replay
        </button>
        <button
          onClick={onSkip}
          style={{
            background: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)',
            color: '#fff',
            border: 'none',
            padding: '12px 26px',
            borderRadius: '8px',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 4px 16px rgba(124, 58, 237, 0.35)',
          }}
        >
          Skip & Start →
        </button>
      </div>
    </div>
  );
}
