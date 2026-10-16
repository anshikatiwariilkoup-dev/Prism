import React from 'react';

/**
 * S09_Rewards Screen: Achievement Badges & Lab Stats
 * Props: { achievements = [], trials = [], onContinue, onRestart }
 */
export default function S09_Rewards({
  achievements = [],
  trials = [],
  onContinue,
  onRestart,
}) {
  const BADGES = [
    {
      id: 'explorer',
      title: 'Explorer',
      icon: '🔭',
      description: 'Ran your first experiment',
      accent: '#38BDF8',
    },
    {
      id: 'persistent',
      title: 'Persistent Problem-Solver',
      icon: '🔬',
      description: 'Tried 3+ different conditions',
      accent: '#A78BFA',
    },
    {
      id: 'detective',
      title: 'Science Detective',
      icon: '🕵️',
      description: 'Solved the stopping challenge',
      accent: '#F59E0B',
    },
    {
      id: 'skate_master',
      title: 'Skate Master',
      icon: '⛸️',
      description: 'Completed the full Skate Lab',
      accent: '#10B981',
    },
  ];

  const earnedCount = BADGES.filter((b) => achievements.includes(b.id)).length;
  const progressPercent = Math.round((earnedCount / BADGES.length) * 100);

  // Calculate best (shortest) stopping distance
  const validDistances = trials
    .map((t) => (typeof t.distance === 'number' ? t.distance : parseFloat(t.distance)))
    .filter((d) => !isNaN(d) && d > 0);
  const bestDistance = validDistances.length > 0 ? Math.min(...validDistances) : null;

  return (
    <div style={{ maxWidth: '780px', margin: '0 auto', width: '100%' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
        <span
          style={{
            fontSize: '0.8rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: '#10B981',
            background: 'rgba(16, 185, 129, 0.12)',
            padding: '4px 12px',
            borderRadius: '16px',
            border: '1px solid rgba(16, 185, 129, 0.25)',
          }}
        >
          Mission Accomplished
        </span>
        <h2 style={{ fontSize: '2rem', fontWeight: 700, margin: '8px 0 6px', color: '#fff' }}>
          Your Achievements
        </h2>
        <p style={{ color: '#9CA3AF', fontSize: '0.95rem', margin: 0 }}>
          Celebrate your scientific breakthroughs and review your mastery progress.
        </p>
      </div>

      <div
        className="glass-card"
        style={{
          padding: '28px',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.75rem',
          border: '1px solid rgba(139, 92, 246, 0.3)',
          marginBottom: '1.5rem',
        }}
      >
        {/* Progress Bar Header */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#E5E7EB' }}>
              Badges Earned
            </span>
            <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#A78BFA' }}>
              {earnedCount} / {BADGES.length} achievements
            </span>
          </div>
          <div
            style={{
              width: '100%',
              height: '10px',
              background: 'rgba(255, 255, 255, 0.08)',
              borderRadius: '5px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${progressPercent}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #8B5CF6 0%, #14B8A6 100%)',
                borderRadius: '5px',
                transition: 'width 0.6s ease',
              }}
            />
          </div>
        </div>

        {/* 4 Badges Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '14px' }}>
          {BADGES.map((b) => {
            const isEarned = achievements.includes(b.id);
            return (
              <div
                key={b.id}
                style={{
                  background: isEarned ? 'rgba(255, 255, 255, 0.04)' : 'rgba(255, 255, 255, 0.015)',
                  border: `1.5px solid ${isEarned ? b.accent : 'rgba(255, 255, 255, 0.08)'}`,
                  borderRadius: '12px',
                  padding: '16px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  gap: '8px',
                  opacity: isEarned ? 1 : 0.45,
                  boxShadow: isEarned ? `0 4px 18px ${b.accent}25` : 'none',
                  transition: 'all 0.2s ease',
                }}
              >
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    background: isEarned ? `${b.accent}20` : 'rgba(255, 255, 255, 0.05)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.6rem',
                    filter: isEarned ? 'none' : 'grayscale(100%)',
                  }}
                >
                  {b.icon}
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', color: isEarned ? '#fff' : '#9CA3AF' }}>
                  {b.title}
                </div>
                <div style={{ fontSize: '0.75rem', color: isEarned ? '#D1D5DB' : '#6B7280', lineHeight: 1.3 }}>
                  {b.description}
                </div>
                <div style={{ marginTop: 'auto', paddingTop: '4px' }}>
                  <span
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      color: isEarned ? b.accent : '#6B7280',
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                    }}
                  >
                    {isEarned ? '✓ Earned' : 'Locked'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Stats Row */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '14px',
            background: 'rgba(255, 255, 255, 0.02)',
            borderRadius: '10px',
            padding: '16px 20px',
            border: '1px solid rgba(255, 255, 255, 0.06)',
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <span style={{ fontSize: '0.78rem', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Total Trials Run
            </span>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#8B5CF6', marginTop: '2px' }}>
              {trials.length}
            </div>
          </div>

          <div style={{ textAlign: 'center', borderLeft: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <span style={{ fontSize: '0.78rem', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Best (Shortest) Stopping Distance
            </span>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#14B8A6', marginTop: '2px' }}>
              {bestDistance !== null ? `${bestDistance.toFixed(1)} metres` : 'N/A'}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
        <button
          onClick={onRestart}
          style={{
            background: 'rgba(255, 255, 255, 0.08)',
            color: '#E5E7EB',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            padding: '12px 24px',
            borderRadius: '8px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          ↻ Try Again
        </button>

        <button
          onClick={onContinue}
          style={{
            background: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)',
            color: '#fff',
            border: 'none',
            padding: '12px 28px',
            borderRadius: '8px',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 4px 18px rgba(124, 58, 237, 0.45)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <span>Discover More</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
}
