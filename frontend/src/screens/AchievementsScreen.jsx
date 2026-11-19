import { ACHIEVEMENTS, DISCOVERIES } from '../missions.js'

function AchievementCard({ achievement, earned }) {
  return (
    <div style={{
      background: earned ? 'linear-gradient(135deg, rgba(108,99,255,0.15), rgba(67,233,123,0.1))' : 'var(--card)',
      border: `1px solid ${earned ? 'rgba(108,99,255,0.3)' : 'var(--border)'}`,
      borderRadius: 16,
      padding: '16px',
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      opacity: earned ? 1 : 0.5,
      transition: 'all 0.3s',
    }}>
      <div style={{
        width: 52, height: 52,
        background: earned
          ? 'linear-gradient(135deg, #6C63FF, #43E97B)'
          : 'var(--card2)',
        borderRadius: '50%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '1.5rem',
        flexShrink: 0,
        boxShadow: earned ? '0 4px 15px rgba(108,99,255,0.4)' : 'none',
      }}>
        {achievement.emoji}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{
          fontWeight: 800, fontSize: '0.95rem',
          color: earned ? 'var(--text)' : 'var(--text-muted)',
        }}>
          {achievement.title}
        </div>
        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
          {achievement.desc}
        </div>
        {earned && (
          <div style={{ fontSize: '0.7rem', color: '#FFD93D', fontWeight: 700, marginTop: 4 }}>
            +{achievement.xp} XP earned ✨
          </div>
        )}
      </div>
      {!earned && (
        <div style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>🔒</div>
      )}
    </div>
  )
}

function DiscoveryCard({ discovery, found }) {
  return (
    <div style={{
      background: found
        ? `linear-gradient(135deg, ${discovery.color}20, ${discovery.color}08)`
        : 'var(--card)',
      border: `1px solid ${found ? discovery.color + '50' : 'var(--border)'}`,
      borderRadius: 16,
      padding: '14px 16px',
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      opacity: found ? 1 : 0.4,
    }}>
      <div style={{
        width: 44, height: 44,
        background: found ? `${discovery.color}25` : 'var(--card2)',
        border: `2px solid ${found ? discovery.color : 'var(--border)'}`,
        borderRadius: '50%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '1.3rem',
        flexShrink: 0,
      }}>
        {found ? discovery.emoji : '❓'}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 800, fontSize: '0.9rem', color: found ? discovery.color : 'var(--text-muted)' }}>
          {found ? discovery.name : '???'}
        </div>
        {found && (
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2, lineHeight: 1.4 }}>
            {discovery.description}
          </div>
        )}
        {!found && (
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Complete missions to discover!</div>
        )}
      </div>
    </div>
  )
}

export default function AchievementsScreen({ progress }) {
  const earnedCount = progress.achievements?.length || 0
  const discoveryCount = progress.discoveries?.length || 0

  return (
    <div style={{ padding: '24px 20px 20px' }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{
          fontFamily: "'Fredoka One', cursive",
          fontSize: '1.8rem',
          background: 'linear-gradient(135deg, #FFD93D, #FF6584)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: 4,
        }}>
          🏆 My Badges
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          {earnedCount} of {ACHIEVEMENTS.length} badges earned!
        </p>
      </div>

      {/* Overview */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 24 }}>
        <div style={{
          background: 'linear-gradient(135deg, rgba(255,217,61,0.15), rgba(255,101,132,0.1))',
          border: '1px solid rgba(255,217,61,0.3)',
          borderRadius: 16, padding: '16px',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '2rem', fontWeight: 900, color: '#FFD93D' }}>{earnedCount}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>Badges Earned</div>
        </div>
        <div style={{
          background: 'linear-gradient(135deg, rgba(79,172,254,0.15), rgba(108,99,255,0.1))',
          border: '1px solid rgba(79,172,254,0.3)',
          borderRadius: 16, padding: '16px',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '2rem', fontWeight: 900, color: '#4FACFE' }}>{discoveryCount}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>Discoveries</div>
        </div>
      </div>

      {/* Achievements */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontWeight: 800, fontSize: '1rem', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
          🏅 Achievement Badges
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {ACHIEVEMENTS.map(ach => (
            <AchievementCard
              key={ach.id}
              achievement={ach}
              earned={progress.achievements?.includes(ach.id)}
            />
          ))}
        </div>
      </div>

      {/* Discoveries */}
      <div>
        <div style={{ fontWeight: 800, fontSize: '1rem', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
          🔬 Science Discoveries
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {DISCOVERIES.map(d => (
            <DiscoveryCard
              key={d.id}
              discovery={d}
              found={progress.discoveries?.includes(d.id)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
