import { getWorldProgress } from '../storage.js'
import { SKATING_MISSIONS } from '../missions.js'

function MissionRow({ mission, status }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12,
      padding: '12px 16px',
      background: status?.completed ? 'rgba(67,233,123,0.08)' : 'var(--card)',
      border: `1px solid ${status?.completed ? 'rgba(67,233,123,0.2)' : 'var(--border)'}`,
      borderRadius: 14,
    }}>
      <div style={{ fontSize: '1.4rem' }}>{mission.emoji}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{mission.title}</div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>{mission.description}</div>
      </div>
      <div style={{ flexShrink: 0 }}>
        {status?.completed ? (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1.1rem' }}>{'⭐'.repeat(status.stars)}{'☆'.repeat(3 - status.stars)}</div>
          </div>
        ) : (
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>Not done</div>
        )}
      </div>
    </div>
  )
}

function StatCard({ emoji, label, value, color }) {
  return (
    <div style={{
      background: 'var(--card)',
      border: '1px solid var(--border)',
      borderRadius: 16,
      padding: '16px 12px',
      textAlign: 'center',
    }}>
      <div style={{ fontSize: '1.6rem', marginBottom: 4 }}>{emoji}</div>
      <div style={{ fontSize: '1.4rem', fontWeight: 900, color: color || 'var(--primary)' }}>{value}</div>
      <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 700 }}>{label}</div>
    </div>
  )
}

export default function ProgressScreen({ progress }) {
  const wp = getWorldProgress(progress, 'skating')
  const totalStars = Object.values(progress.missions?.skating || {}).reduce((sum, m) => sum + (m.stars || 0), 0)
  const level = progress.level || 1
  const xp = progress.xp || 0
  const currentLevelXP = xp % 100

  return (
    <div style={{ padding: '24px 20px 20px' }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{
          fontFamily: "'Fredoka One', cursive",
          fontSize: '1.8rem',
          background: 'linear-gradient(135deg, #4FACFE, #6C63FF)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: 4,
        }}>
          📊 My Progress
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Look how far you've come, {progress.playerName}! 🌟
        </p>
      </div>

      {/* Level card */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(108,99,255,0.2), rgba(67,233,123,0.1))',
        border: '1px solid rgba(108,99,255,0.3)',
        borderRadius: 20,
        padding: '24px',
        marginBottom: 20,
        textAlign: 'center',
      }}>
        <div style={{
          width: 80, height: 80,
          background: 'linear-gradient(135deg, #6C63FF, #8B85FF)',
          borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '2rem', fontWeight: 900,
          margin: '0 auto 12px',
          boxShadow: '0 0 30px rgba(108,99,255,0.5)',
        }}>
          {level}
        </div>
        <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: '1.3rem', marginBottom: 4 }}>
          Level {level} Explorer!
        </div>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 14 }}>
          {xp} XP total — {100 - currentLevelXP} XP until Level {level + 1}
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${currentLevelXP}%` }} />
        </div>
      </div>

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 24 }}>
        <StatCard emoji="⭐" label="Stars" value={totalStars} color="#FFD93D" />
        <StatCard emoji="🔬" label="Discoveries" value={progress.discoveries?.length || 0} color="#4FACFE" />
        <StatCard emoji="🏅" label="Badges" value={progress.achievements?.length || 0} color="#43E97B" />
      </div>

      {/* Skating World missions */}
      <div>
        <div style={{ fontWeight: 800, fontSize: '1rem', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
          ⛸️ Skating World — {wp.completed}/{wp.total} done
        </div>
        <div style={{ marginBottom: 12 }}>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${(wp.completed / 5) * 100}%` }} />
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {SKATING_MISSIONS.map(m => (
            <MissionRow
              key={m.id}
              mission={m}
              status={progress.missions?.skating?.[m.id]}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
