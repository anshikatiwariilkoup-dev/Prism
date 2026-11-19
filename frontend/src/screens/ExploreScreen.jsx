import { getWorldProgress } from '../storage.js'

const WORLDS = [
  {
    id: 'skating',
    title: '⛸️ Skating Park',
    subtitle: 'Friction, Momentum & Gravity',
    description: 'Race through ice, concrete and grass! Discover why some surfaces are slippery and others aren\'t.',
    color: '#6C63FF',
    gradient: 'linear-gradient(135deg, #6C63FF 0%, #4FACFE 100%)',
    emoji: '⛸️',
    available: true,
    missions: 5,
    concepts: ['Friction', 'Momentum', 'Gravity'],
  },
  {
    id: 'cycling',
    title: '🚲 Cycling Adventure',
    subtitle: 'Forces & Energy',
    description: 'Feel forces in action as you cycle uphill, downhill and around bends!',
    color: '#43E97B',
    gradient: 'linear-gradient(135deg, #43E97B 0%, #38f9d7 100%)',
    emoji: '🚲',
    available: false,
    missions: 5,
    concepts: ['Forces', 'Energy', 'Speed'],
  },
  {
    id: 'football',
    title: '⚽ Football Physics',
    subtitle: 'Motion & Impact',
    description: 'Score goals and discover the science behind every kick and bounce!',
    color: '#FFD93D',
    gradient: 'linear-gradient(135deg, #FFD93D 0%, #ff9a3c 100%)',
    emoji: '⚽',
    available: false,
    missions: 5,
    concepts: ['Projectile Motion', 'Impact', 'Air Resistance'],
  },
  {
    id: 'kite',
    title: '🪁 Kite Flying',
    subtitle: 'Wind & Air',
    description: 'Fly high and learn about air pressure, drag and lift!',
    color: '#FF6584',
    gradient: 'linear-gradient(135deg, #FF6584 0%, #ff4d6d 100%)',
    emoji: '🪁',
    available: false,
    missions: 5,
    concepts: ['Lift', 'Drag', 'Air Pressure'],
  },
  {
    id: 'cooking',
    title: '🍳 Kitchen Science',
    subtitle: 'Heat & Chemistry',
    description: 'Cook up experiments and discover the science of heat, mixing and changing materials!',
    color: '#FF9A3C',
    gradient: 'linear-gradient(135deg, #FF9A3C 0%, #ff6b35 100%)',
    emoji: '🍳',
    available: false,
    missions: 5,
    concepts: ['Heat', 'Chemistry', 'States of Matter'],
  },
]

function WorldCard({ world, progress, onOpenWorld }) {
  const wp = getWorldProgress(progress, world.id)
  const pct = world.missions > 0 ? Math.round((wp.completed / world.missions) * 100) : 0

  return (
    <div
      style={{
        background: 'var(--card)',
        border: `1px solid ${world.available ? 'rgba(108,99,255,0.3)' : 'var(--border)'}`,
        borderRadius: 20,
        overflow: 'hidden',
        opacity: world.available ? 1 : 0.65,
      }}
    >
      {/* Banner */}
      <div style={{
        background: world.gradient,
        padding: '24px 20px 20px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', right: -10, top: -10,
          fontSize: '5rem', opacity: 0.2,
          transform: 'rotate(-10deg)',
        }}>
          {world.emoji}
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '2.2rem', marginBottom: 4 }}>{world.emoji}</div>
            <div style={{ fontFamily: "'Fredoka One', cursive", fontSize: '1.3rem', color: 'white' }}>{world.title}</div>
            <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.8)', fontWeight: 600, marginTop: 2 }}>{world.subtitle}</div>
          </div>
          {!world.available && <span className="tag-coming-soon">SOON</span>}
          {world.available && pct === 100 && (
            <span style={{
              background: 'rgba(255,255,255,0.2)',
              color: 'white',
              padding: '4px 10px',
              borderRadius: 50,
              fontSize: '0.7rem',
              fontWeight: 700,
            }}>✅ Done!</span>
          )}
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: '16px 20px' }}>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: 12 }}>
          {world.description}
        </p>

        {/* Concepts */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
          {world.concepts.map(c => (
            <span key={c} style={{
              background: `${world.color}20`,
              color: world.color,
              padding: '3px 10px',
              borderRadius: 50,
              fontSize: '0.7rem',
              fontWeight: 700,
            }}>{c}</span>
          ))}
        </div>

        {/* Progress */}
        {world.available && (
          <div style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4, fontWeight: 700 }}>
              <span>Progress</span>
              <span>{wp.completed}/{world.missions} missions</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${pct}%`, background: world.gradient }} />
            </div>
          </div>
        )}

        {world.available ? (
          <button
            className="btn btn-primary w-full"
            style={{ background: world.gradient, border: 'none', boxShadow: `0 4px 20px ${world.color}40` }}
            onClick={() => onOpenWorld(world.id)}
          >
            {wp.completed > 0 ? '▶ Continue' : '🎮 Play Now'}
          </button>
        ) : (
          <button className="btn btn-secondary w-full" disabled style={{ opacity: 0.5, cursor: 'not-allowed' }}>
            🔒 Coming Soon
          </button>
        )}
      </div>
    </div>
  )
}

export default function ExploreScreen({ progress, onOpenWorld }) {
  return (
    <div style={{ padding: '24px 20px 20px' }}>
      <div style={{ marginBottom: 24 }}>
        <div style={{
          fontFamily: "'Fredoka One', cursive",
          fontSize: '1.8rem',
          background: 'linear-gradient(135deg, #6C63FF, #43E97B)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: 4,
        }}>
          🌍 Explore Worlds
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Pick a world and start discovering science through play!
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {WORLDS.map(w => (
          <WorldCard key={w.id} world={w} progress={progress} onOpenWorld={onOpenWorld} />
        ))}
      </div>
    </div>
  )
}
