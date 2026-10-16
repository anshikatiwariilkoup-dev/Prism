import React from 'react';

/**
 * S01_Discovery Screen
 * Shows the platform header and activity discovery card for Skate Lab.
 * Props: { onSelectActivity, hasActivities = true }
 */
export default function S01_Discovery({ onSelectActivity, hasActivities = true }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', padding: '1rem 0' }}>
      {/* Platform Header */}
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(139, 92, 246, 0.15)', padding: '6px 14px', borderRadius: '20px', border: '1px solid rgba(139, 92, 246, 0.3)', marginBottom: '12px' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#A78BFA', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Interactive Physics
          </span>
        </div>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 700, margin: '0 0 8px', background: 'linear-gradient(135deg, #A78BFA 0%, #8B5CF6 50%, #14B8A6 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Prism Learning Lab
        </h1>
        <p style={{ color: '#9CA3AF', fontSize: '1.05rem', margin: 0, maxWidth: '520px' }}>
          Explore the forces that shape our physical world through guided, hands-on experiments.
        </p>
      </div>

      {!hasActivities ? (
        <div className="glass-card" style={{ maxWidth: '480px', width: '100%', textAlign: 'center', padding: '2.5rem' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🔍</div>
          <h3 style={{ color: '#E5E7EB', marginBottom: '0.5rem' }}>No Activities Available</h3>
          <p style={{ color: '#9CA3AF', fontSize: '0.95rem' }}>Check back soon for new physics investigations!</p>
        </div>
      ) : (
        /* Activity Card */
        <div
          className="glass-card"
          style={{
            maxWidth: '480px',
            width: '100%',
            padding: '28px',
            border: '1px solid rgba(139, 92, 246, 0.45)',
            boxShadow: '0 12px 36px rgba(139, 92, 246, 0.15), 0 8px 30px rgba(0, 0, 0, 0.4)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.25rem',
          }}
        >
          {/* Inline SVG Illustration of Skater */}
          <div
            style={{
              width: '100%',
              height: '140px',
              borderRadius: '12px',
              background: 'linear-gradient(180deg, rgba(30, 27, 75, 0.7) 0%, rgba(15, 23, 42, 0.9) 100%)',
              border: '1px solid rgba(139, 92, 246, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* Subtle background glow */}
            <div
              style={{
                position: 'absolute',
                width: '120px',
                height: '120px',
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(139, 92, 246, 0.35) 0%, transparent 70%)',
                filter: 'blur(20px)',
              }}
            />

            <svg
              viewBox="0 0 200 120"
              width="200"
              height="120"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              style={{ position: 'relative', zIndex: 1 }}
            >
              {/* Ice/Ground surface line */}
              <line x1="10" y1="95" x2="190" y2="95" stroke="#14B8A6" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="20" y1="100" x2="180" y2="100" stroke="rgba(20, 184, 166, 0.4)" strokeWidth="1" strokeDasharray="4 4" />

              {/* Sparkles / Ice crystals */}
              <circle cx="35" cy="85" r="1.5" fill="#A5F3FC" opacity="0.8" />
              <circle cx="75" cy="80" r="1" fill="#A5F3FC" opacity="0.6" />
              <circle cx="165" cy="88" r="1.5" fill="#A5F3FC" opacity="0.9" />

              {/* Motion speed lines */}
              <path d="M 40 50 Q 55 52 70 50" stroke="#8B5CF6" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
              <path d="M 30 65 Q 50 67 65 65" stroke="#A78BFA" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
              <path d="M 45 78 Q 60 79 72 78" stroke="#14B8A6" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />

              {/* Skater Silhouette */}
              <g transform="translate(100, 25)">
                {/* Skater Head with helmet */}
                <circle cx="20" cy="12" r="7.5" fill="#A78BFA" />
                <path d="M 23 7 C 27 9 27 15 22 17" stroke="#C4B5FD" strokeWidth="1.5" strokeLinecap="round" fill="none" />

                {/* Torso leaning forward */}
                <path d="M 17 19 L 8 42" stroke="#8B5CF6" strokeWidth="6" strokeLinecap="round" />

                {/* Arms balancing */}
                <path d="M 15 24 L 2 30 L -12 28" stroke="#A78BFA" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M 16 25 L 32 32 L 40 26" stroke="#C4B5FD" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

                {/* Front Leg bent */}
                <path d="M 8 42 L 18 56 L 24 68" stroke="#8B5CF6" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />

                {/* Back Leg trailing */}
                <path d="M 8 42 L -6 52 L -18 64" stroke="#7C3AED" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />

                {/* Skateboard / Ice Blade */}
                <rect x="14" y="68" width="16" height="3" rx="1.5" fill="#14B8A6" />
                <rect x="-26" y="64" width="14" height="3" rx="1.5" fill="#14B8A6" />
                <line x1="-28" y1="67" x2="32" y2="70" stroke="#5EEAD4" strokeWidth="1.5" strokeLinecap="round" />
              </g>
            </svg>
          </div>

          {/* Badges: Difficulty & Age */}
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                background: 'rgba(20, 184, 166, 0.18)',
                color: '#2DD4BF',
                padding: '4px 10px',
                borderRadius: '6px',
                border: '1px solid rgba(20, 184, 166, 0.35)',
              }}
            >
              Beginner
            </span>
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: 600,
                background: 'rgba(255, 255, 255, 0.06)',
                color: '#D1D5DB',
                padding: '4px 10px',
                borderRadius: '6px',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              Age 10–15
            </span>
            <span style={{ fontSize: '0.75rem', color: '#9CA3AF', marginLeft: 'auto' }}>
              ~8 min
            </span>
          </div>

          {/* Title & Description */}
          <div>
            <h2 style={{ fontSize: '1.45rem', fontWeight: 700, color: '#fff', margin: '0 0 6px' }}>
              Skate Lab
            </h2>
            <p style={{ color: '#D1D5DB', fontSize: '0.92rem', lineHeight: 1.5, margin: 0 }}>
              Help Alex test stopping distances across slick ice, pavement, and grip tape to master the physics of friction.
            </p>
          </div>

          {/* Preview Question */}
          <div
            style={{
              background: 'rgba(139, 92, 246, 0.08)',
              borderLeft: '4px solid #8B5CF6',
              padding: '12px 14px',
              borderRadius: '0 8px 8px 0',
            }}
          >
            <div style={{ fontSize: '0.78rem', color: '#A78BFA', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '2px' }}>
              Core Question
            </div>
            <div style={{ color: '#F3F4F6', fontSize: '0.9rem', fontStyle: 'italic' }}>
              "Can you help Alex stop safely on different surfaces?"
            </div>
          </div>

          {/* Start Button */}
          <button
            onClick={onSelectActivity}
            style={{
              width: '100%',
              padding: '14px',
              background: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)',
              color: '#fff',
              border: 'none',
              borderRadius: '10px',
              fontSize: '1rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: '0 4px 18px rgba(124, 58, 237, 0.4)',
              transition: 'transform 0.15s ease, box-shadow 0.15s ease',
            }}
          >
            <span>Start Activity</span>
            <span style={{ fontSize: '1.1rem' }}>→</span>
          </button>
        </div>
      )}
    </div>
  );
}
