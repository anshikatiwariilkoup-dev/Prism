import React, { useState } from 'react';

/**
 * S10_DiscoverMore Screen: Cross-Curricular Discovery & Future Modules
 * Connects friction forces to crystal bonding and everyday experiences.
 * Props: { onRestart, onGoToSolidState, onClearProgress }
 */
export default function S10_DiscoverMore({
  onRestart,
  onGoToSolidState,
  onClearProgress,
}) {
  const [showConfirmClear, setShowConfirmClear] = useState(false);

  const futureModules = [
    {
      title: 'Cycling Dynamics',
      icon: '🚴',
      desc: 'Bicycle tire treads, disc brakes, and the difference between rolling and sliding friction.',
      badge: 'Coming Soon',
    },
    {
      title: 'Football Traction',
      icon: '⚽',
      desc: 'Why studded cleats grip turf, and how grass moisture changes the friction coefficient.',
      badge: 'Coming Soon',
    },
    {
      title: 'Kitchen Chemistry',
      icon: '🍳',
      desc: 'How non-stick Teflon pans reduce atomic roughness, and why cooking oil acts as a lubricant.',
      badge: 'Coming Soon',
    },
  ];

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
            color: '#14B8A6',
            background: 'rgba(20, 184, 166, 0.12)',
            padding: '4px 12px',
            borderRadius: '16px',
            border: '1px solid rgba(20, 184, 166, 0.25)',
          }}
        >
          Beyond the Lab
        </span>
        <h2 style={{ fontSize: '2rem', fontWeight: 700, margin: '8px 0 6px', color: '#fff' }}>
          Keep Exploring!
        </h2>
        <p style={{ color: '#9CA3AF', fontSize: '0.95rem', margin: 0 }}>
          Science doesn't stop at the skatepark. Connect friction to the atomic world and everyday life.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '2rem' }}>
        {/* Cross-Disciplinary Connection Card */}
        <div
          className="glass-card"
          style={{
            background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, rgba(20, 184, 166, 0.12) 100%)',
            border: '1.5px solid rgba(139, 92, 246, 0.4)',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '1.6rem' }}>⬡</span>
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#A78BFA', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Cross-Curricular Bridge
              </div>
              <h3 style={{ fontSize: '1.2rem', color: '#fff', margin: 0 }}>
                Why do atoms pack tightly in crystals?
              </h3>
            </div>
          </div>
          <p style={{ color: '#D1D5DB', fontSize: '0.95rem', lineHeight: 1.6, margin: 0 }}>
            The exact same microscopic electromagnetic forces that create friction between surfaces also determine how atoms attract, repel, and bond together into solid crystals!
          </p>
          <div>
            <button
              onClick={onGoToSolidState}
              style={{
                background: '#7C3AED',
                color: '#fff',
                border: 'none',
                padding: '12px 22px',
                borderRadius: '8px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 14px rgba(124, 58, 237, 0.4)',
              }}
            >
              <span>Explore Solid State Chemistry</span>
              <span>→</span>
            </button>
          </div>
        </div>

        {/* Fun Inquiry Question Card */}
        <div
          className="glass-card"
          style={{
            padding: '20px 24px',
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        >
          <h4 style={{ color: '#F59E0B', margin: '0 0 6px', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>💭</span> Think Like a Physicist
          </h4>
          <p style={{ color: '#D1D5DB', fontSize: '0.92rem', lineHeight: 1.6, margin: 0 }}>
            What other activities in your everyday life involve friction? Think about cycling around a sharp turn, cooking with non-stick spray, or flying a kite in the wind! Where do we want <em>more</em> friction, and where do we want <em>less</em>?
          </p>
        </div>

        {/* Future Modules Cards */}
        <div>
          <h4 style={{ fontSize: '0.9rem', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '12px' }}>
            Upcoming Labs in the Works
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
            {futureModules.map((m, idx) => (
              <div
                key={idx}
                style={{
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  borderRadius: '12px',
                  padding: '18px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  opacity: 0.7,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '1.5rem' }}>{m.icon}</span>
                  <span
                    style={{
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      background: 'rgba(255, 255, 255, 0.08)',
                      color: '#9CA3AF',
                      padding: '3px 8px',
                      borderRadius: '4px',
                    }}
                  >
                    {m.badge}
                  </span>
                </div>
                <strong style={{ color: '#E5E7EB', fontSize: '0.95rem' }}>{m.title}</strong>
                <p style={{ color: '#9CA3AF', fontSize: '0.82rem', margin: 0, lineHeight: 1.4 }}>
                  {m.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer Controls: Restart & Clear Progress */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          paddingTop: '1.5rem',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <button
          onClick={onRestart}
          style={{
            background: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)',
            color: '#fff',
            border: 'none',
            padding: '12px 24px',
            borderRadius: '8px',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 4px 16px rgba(124, 58, 237, 0.35)',
          }}
        >
          ↺ Restart Skate Lab
        </button>

        {!showConfirmClear ? (
          <button
            onClick={() => setShowConfirmClear(true)}
            style={{
              background: 'transparent',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#F87171',
              padding: '10px 16px',
              borderRadius: '8px',
              fontSize: '0.82rem',
              cursor: 'pointer',
            }}
          >
            Clear My Progress
          </button>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.8rem', color: '#F87171' }}>Reset all trials & achievements?</span>
            <button
              onClick={() => {
                setShowConfirmClear(false);
                if (onClearProgress) onClearProgress();
              }}
              style={{
                background: '#EF4444',
                color: '#fff',
                border: 'none',
                padding: '8px 12px',
                borderRadius: '6px',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Yes, Reset
            </button>
            <button
              onClick={() => setShowConfirmClear(false)}
              style={{
                background: 'rgba(255, 255, 255, 0.08)',
                color: '#E5E7EB',
                border: 'none',
                padding: '8px 12px',
                borderRadius: '6px',
                fontSize: '0.78rem',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
