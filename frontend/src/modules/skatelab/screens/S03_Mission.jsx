import React from 'react';

/**
 * S03_Mission Screen: Mission Briefing
 * Age-appropriate context, success condition, and controls preview.
 * Props: { onStart }
 */
export default function S03_Mission({ onStart }) {
  return (
    <div style={{ maxWidth: '680px', margin: '0 auto', width: '100%' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
        <span
          style={{
            fontSize: '0.8rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: '#F59E0B',
            background: 'rgba(245, 158, 11, 0.12)',
            padding: '4px 12px',
            borderRadius: '16px',
            border: '1px solid rgba(245, 158, 11, 0.25)',
          }}
        >
          Mission Briefing
        </span>
        <h2 style={{ fontSize: '2rem', fontWeight: 700, margin: '8px 0 6px', color: '#fff' }}>
          Help Alex Stop Safely
        </h2>
        <p style={{ color: '#9CA3AF', fontSize: '1rem', margin: 0 }}>
          Become a track safety engineer and discover how physics controls every stop.
        </p>
      </div>

      <div
        className="glass-card"
        style={{
          padding: '28px',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.5rem',
          border: '1px solid rgba(139, 92, 246, 0.3)',
        }}
      >
        {/* Story paragraph */}
        <div>
          <h3 style={{ fontSize: '1.15rem', color: '#E5E7EB', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>🎯</span> Your Objective
          </h3>
          <p style={{ color: '#D1D5DB', fontSize: '0.95rem', lineHeight: 1.6, margin: 0 }}>
            Alex is testing out new skate gear at the Prism test track. When Alex pushes off, there are no brakes—only friction between the skates and the ground slows Alex down. Your mission is to run experiments to figure out how surfaces and speed change the distance needed to come to a complete standstill.
          </p>
        </div>

        {/* Success condition box */}
        <div
          style={{
            background: 'rgba(20, 184, 166, 0.08)',
            border: '1.5px solid #14B8A6',
            borderRadius: '12px',
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
          }}
        >
          <div style={{ fontSize: '1.8rem' }}>🏆</div>
          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#2DD4BF', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Success Condition
            </div>
            <div style={{ fontSize: '1.05rem', fontWeight: 600, color: '#F3F4F6', marginTop: '2px' }}>
              Find out how surface grip and starting speed affect stopping distance.
            </div>
          </div>
        </div>

        {/* Controls overview */}
        <div>
          <h4 style={{ fontSize: '0.95rem', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>
            Lab Controls You'll Use
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.03)',
                padding: '14px',
                borderRadius: '8px',
                border: '1px solid rgba(255, 255, 255, 0.08)',
              }}
            >
              <div style={{ fontSize: '1.2rem', marginBottom: '6px' }}>🔲</div>
              <strong style={{ color: '#E5E7EB', fontSize: '0.92rem', display: 'block', marginBottom: '4px' }}>
                Surface Picker
              </strong>
              <span style={{ color: '#9CA3AF', fontSize: '0.85rem', lineHeight: 1.4 }}>
                Switch between Slippery Ice, Ordinary Pavement, and Rough Grip Tape to change friction.
              </span>
            </div>

            <div
              style={{
                background: 'rgba(255, 255, 255, 0.03)',
                padding: '14px',
                borderRadius: '8px',
                border: '1px solid rgba(255, 255, 255, 0.08)',
              }}
            >
              <div style={{ fontSize: '1.2rem', marginBottom: '6px' }}>⚡</div>
              <strong style={{ color: '#E5E7EB', fontSize: '0.92rem', display: 'block', marginBottom: '4px' }}>
                Speed Slider
              </strong>
              <span style={{ color: '#9CA3AF', fontSize: '0.85rem', lineHeight: 1.4 }}>
                Adjust starting speed from 1 to 20 m/s to test how velocity impacts stopping length.
              </span>
            </div>
          </div>
        </div>

        {/* Start button */}
        <button
          onClick={onStart}
          style={{
            width: '100%',
            padding: '16px',
            background: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)',
            color: '#fff',
            border: 'none',
            borderRadius: '10px',
            fontSize: '1.05rem',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 6px 20px rgba(124, 58, 237, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            marginTop: '0.5rem',
          }}
        >
          <span>Start Experiment!</span>
          <span style={{ fontSize: '1.2rem' }}>🚀</span>
        </button>
      </div>
    </div>
  );
}
