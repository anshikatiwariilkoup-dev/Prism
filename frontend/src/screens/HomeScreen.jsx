import { useState, useEffect } from 'react'
import { getWorldProgress } from '../storage.js'

const GREETINGS = ['Hey Explorer! 👋', 'Welcome back! 🌟', 'Ready for science? 🚀', 'Let\'s discover! 🔬']

function LevelBadge({ level }) {
  return (
    <div style={{
      background: 'linear-gradient(135deg, #6C63FF, #8B85FF)',
      borderRadius: '50%',
      width: 44, height: 44,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: '1rem', fontWeight: 900,
      boxShadow: '0 0 15px rgba(108,99,255,0.5)',
      flexShrink: 0,
    }}>
      {level}
    </div>
  )
}

function XPBar({ xp }) {
  const current = xp % 100
  const nextLevelXP = 100
  return (
    <div style={{ flex: 1 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 4 }}>
        <span>XP: {xp}</span>
        <span>Next level: {nextLevelXP - current} XP away</span>
      </div>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${current}%` }} />
      </div>
    </div>
  )
}

function QuickTip() {
  const tips = [
    '💡 Try skating on different surfaces to see what happens!',
    '🧊 Ice is super slippery — dare to cross it?',
    '🏔️ What happens when you go downhill? Find out!',
    '⚽ Can you stop EXACTLY before the ball? Try it!',
    '🌟 Complete missions to earn cool badges!',
  ]
  const [tip] = useState(() => tips[Math.floor(Math.random() * tips.length)])
  return (
    <div style={{
      background: 'rgba(108,99,255,0.1)',
      border: '1px solid rgba(108,99,255,0.2)',
      borderRadius: 16,
      padding: '14px 18px',
      display: 'flex', alignItems: 'center', gap: 12,
      fontSize: '0.875rem', color: 'var(--text-muted)',
    }}>
      <span style={{ fontSize: '1.4rem' }}>💡</span>
      <span>{tip}</span>
    </div>
  )
}

export default function HomeScreen({ progress, onNavigate, onOpenWorld }) {
  const [greeting] = useState(() => GREETINGS[Math.floor(Math.random() * GREETINGS.length)])
  const skatingProgress = getWorldProgress(progress, 'skating')

  return (
    <div style={{ padding: '24px 20px 20px', display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{
          width: 54, height: 54,
          background: 'linear-gradient(135deg, #6C63FF, #FF6584)',
          borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.5rem',
          boxShadow: '0 4px 20px rgba(108,99,255,0.4)',
          flexShrink: 0,
        }}>
          🧑‍🚀
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>{greeting}</div>
          <div style={{ fontSize: '1.2rem', fontWeight: 900, lineHeight: 1.2 }}>{progress.playerName}</div>
        </div>
        <div style={{
          background: 'rgba(255,217,61,0.15)',
          border: '1px solid rgba(255,217,61,0.3)',
          borderRadius: 50,
          padding: '6px 14px',
          display: 'flex', alignItems: 'center', gap: 6,
          fontSize: '0.85rem', fontWeight: 800, color: '#FFD93D',
        }}>
          🪙 {progress.coins || 0}
        </div>
      </div>

      {/* XP Progress */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px 20px' }}>
        <LevelBadge level={progress.level || 1} />
        <XPBar xp={progress.xp || 0} />
      </div>

      {/* Hero — Start Playing */}
      <div style={{
        background: 'linear-gradient(135deg, #1E1E35 0%, #252545 100%)',
        border: '1px solid rgba(108,99,255,0.3)',
        borderRadius: 24,
        padding: '28px 24px',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', top: -20, right: -20,
          fontSize: '7rem', opacity: 0.07,
          transform: 'rotate(15deg)',
          userSelect: 'none',
        }}>⛸️</div>
        <div style={{ fontSize: '3rem', marginBottom: 8, animation: 'bounce 2s ease-in-out infinite' }}>⛸️</div>
        <div style={{
          fontFamily: "'Fredoka One', cursive",
          fontSize: '1.6rem',
          marginBottom: 6,
          background: 'linear-gradient(135deg, #6C63FF, #43E97B)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          Science Adventure
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 20, lineHeight: 1.5 }}>
          Play, explore and discover real science — without even realising it! 🎮
        </p>
        <button
          className="btn btn-primary btn-lg"
          onClick={() => onOpenWorld('skating')}
          style={{ width: '100%', maxWidth: 280 }}
        >
          ⛸️ Start Skating!
        </button>
      </div>

      {/* Quick Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
        {[
          { emoji: '🎯', label: 'Missions', value: `${skatingProgress.completed}/5` },
          { emoji: '🔬', label: 'Discoveries', value: progress.discoveries?.length || 0 },
          { emoji: '🏅', label: 'Badges', value: progress.achievements?.length || 0 },
        ].map(stat => (
          <div key={stat.label} style={{
            background: 'var(--card)',
            border: '1px solid var(--border)',
            borderRadius: 16,
            padding: '14px 10px',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '1.4rem' }}>{stat.emoji}</div>
            <div style={{ fontSize: '1.2rem', fontWeight: 900, color: 'var(--primary)' }}>{stat.value}</div>
            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 700 }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Quick tip */}
      <QuickTip />

      {/* Quick actions */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <button className="btn btn-secondary" onClick={() => onNavigate('explore')} style={{ borderRadius: 16, padding: '14px 10px', flexDirection: 'column', gap: 4, fontSize: '0.85rem' }}>
          <span style={{ fontSize: '1.4rem' }}>🌍</span>
          Explore Worlds
        </button>
        <button className="btn btn-secondary" onClick={() => onNavigate('achievements')} style={{ borderRadius: 16, padding: '14px 10px', flexDirection: 'column', gap: 4, fontSize: '0.85rem' }}>
          <span style={{ fontSize: '1.4rem' }}>🏆</span>
          My Badges
        </button>
      </div>
    </div>
  )
}
