import { useState } from 'react'
import { resetProgress } from '../storage.js'

function Toggle({ checked, onChange }) {
  return (
    <div
      onClick={() => onChange(!checked)}
      style={{
        width: 50, height: 28,
        background: checked ? 'var(--primary)' : 'var(--card2)',
        borderRadius: 14,
        position: 'relative',
        cursor: 'pointer',
        transition: 'background 0.2s',
        flexShrink: 0,
        border: '2px solid',
        borderColor: checked ? 'var(--primary)' : 'var(--border)',
      }}
    >
      <div style={{
        position: 'absolute',
        top: 2, left: checked ? 22 : 2,
        width: 20, height: 20,
        background: 'white',
        borderRadius: '50%',
        transition: 'left 0.2s',
        boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
      }} />
    </div>
  )
}

function SettingRow({ icon, label, children }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '14px 0',
      borderBottom: '1px solid var(--border)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: '1.2rem' }}>{icon}</span>
        <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{label}</span>
      </div>
      {children}
    </div>
  )
}

export default function SettingsScreen({ progress, updateProgress }) {
  const [showResetConfirm, setShowResetConfirm] = useState(false)
  const [nameEdit, setNameEdit] = useState(false)
  const [nameInput, setNameInput] = useState(progress.playerName || 'Explorer')

  const settings = progress.settings || {}

  const toggleSetting = (key) => {
    updateProgress(prev => ({
      ...prev,
      settings: { ...prev.settings, [key]: !prev.settings?.[key] },
    }))
  }

  const saveName = () => {
    const name = nameInput.trim() || 'Explorer'
    updateProgress({ playerName: name })
    setNameEdit(false)
  }

  const handleReset = () => {
    resetProgress()
    window.location.reload()
  }

  return (
    <div style={{ padding: '24px 20px 20px' }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{
          fontFamily: "'Fredoka One', cursive",
          fontSize: '1.8rem',
          color: 'var(--text)',
          marginBottom: 4,
        }}>
          ⚙️ Settings
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Customise your adventure!
        </p>
      </div>

      {/* Profile */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 14, letterSpacing: '0.5px' }}>
          PROFILE
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
          <div style={{
            width: 60, height: 60,
            background: 'linear-gradient(135deg, #6C63FF, #FF6584)',
            borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.6rem',
          }}>
            🧑‍🚀
          </div>
          <div style={{ flex: 1 }}>
            {nameEdit ? (
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  value={nameInput}
                  onChange={e => setNameInput(e.target.value)}
                  maxLength={20}
                  style={{
                    flex: 1, background: 'var(--card2)',
                    border: '1px solid var(--primary)',
                    borderRadius: 10, padding: '8px 12px',
                    color: 'var(--text)', fontFamily: 'Nunito, sans-serif',
                    fontSize: '0.95rem', fontWeight: 700,
                  }}
                  onKeyDown={e => e.key === 'Enter' && saveName()}
                  autoFocus
                />
                <button className="btn btn-primary btn-sm" onClick={saveName}>Save</button>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontWeight: 800, fontSize: '1.1rem' }}>{progress.playerName}</span>
                <button className="btn btn-secondary btn-sm" onClick={() => setNameEdit(true)}>✏️ Edit</button>
              </div>
            )}
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
              Level {progress.level || 1} · {progress.xp || 0} XP
            </div>
          </div>
        </div>
      </div>

      {/* Audio */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 14, letterSpacing: '0.5px' }}>
          AUDIO
        </div>
        <SettingRow icon="🔊" label="Sound Effects">
          <Toggle checked={settings.sfx !== false} onChange={() => toggleSetting('sfx')} />
        </SettingRow>
        <SettingRow icon="🎵" label="Music">
          <Toggle checked={settings.music !== false} onChange={() => toggleSetting('music')} />
        </SettingRow>
      </div>

      {/* Graphics */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 14, letterSpacing: '0.5px' }}>
          GRAPHICS
        </div>
        <SettingRow icon="✨" label="Quality">
          <div style={{ display: 'flex', gap: 6 }}>
            {['low', 'medium', 'high'].map(q => (
              <button
                key={q}
                onClick={() => updateProgress(prev => ({ ...prev, settings: { ...prev.settings, quality: q } }))}
                style={{
                  padding: '6px 12px',
                  borderRadius: 8,
                  border: `1px solid ${settings.quality === q ? 'var(--primary)' : 'var(--border)'}`,
                  background: settings.quality === q ? 'var(--primary)' : 'var(--card2)',
                  color: 'white',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontFamily: 'Nunito, sans-serif',
                  textTransform: 'capitalize',
                }}
              >
                {q}
              </button>
            ))}
          </div>
        </SettingRow>
      </div>

      {/* Controls info */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 14, letterSpacing: '0.5px' }}>
          KEYBOARD CONTROLS
        </div>
        {[
          ['⬆️ / W', 'Skate forward'],
          ['⬇️ / S', 'Brake'],
          ['⬅️ ➡️ / A D', 'Steer left / right'],
          ['Space', 'Jump!'],
          ['P', 'Pause game'],
          ['R', 'Respawn'],
        ].map(([key, desc]) => (
          <div key={key} style={{
            display: 'flex', justifyContent: 'space-between',
            padding: '8px 0',
            borderBottom: '1px solid var(--border)',
            fontSize: '0.85rem',
          }}>
            <code style={{
              background: 'var(--card2)',
              padding: '2px 8px',
              borderRadius: 6,
              fontSize: '0.8rem',
              color: 'var(--accent2)',
              fontWeight: 700,
            }}>{key}</code>
            <span style={{ color: 'var(--text-muted)' }}>{desc}</span>
          </div>
        ))}
      </div>

      {/* Danger zone */}
      <div className="card" style={{ borderColor: 'rgba(255,101,132,0.2)' }}>
        <div style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--secondary)', marginBottom: 14, letterSpacing: '0.5px' }}>
          RESET
        </div>
        {showResetConfirm ? (
          <div style={{ textAlign: 'center' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 16 }}>
              ⚠️ This will delete ALL your progress and discoveries. Are you sure?
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-danger w-full" onClick={handleReset}>Yes, Reset!</button>
              <button className="btn btn-secondary w-full" onClick={() => setShowResetConfirm(false)}>Cancel</button>
            </div>
          </div>
        ) : (
          <button className="btn btn-secondary w-full" onClick={() => setShowResetConfirm(true)}
            style={{ borderColor: 'rgba(255,101,132,0.3)', color: 'var(--secondary)' }}>
            🗑️ Reset All Progress
          </button>
        )}
      </div>

      {/* Version */}
      <div style={{ textAlign: 'center', marginTop: 20, color: 'var(--text-muted)', fontSize: '0.75rem' }}>
        Science Adventure v1.0 · PRISM Project
      </div>
    </div>
  )
}
