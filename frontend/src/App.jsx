import { useState, useEffect, useCallback } from 'react'
import HomeScreen from './screens/HomeScreen.jsx'
import ExploreScreen from './screens/ExploreScreen.jsx'
import AchievementsScreen from './screens/AchievementsScreen.jsx'
import ProgressScreen from './screens/ProgressScreen.jsx'
import SettingsScreen from './screens/SettingsScreen.jsx'
import SkatingWorld from './screens/SkatingWorld.jsx'
import { loadProgress, saveProgress } from './storage.js'

// Nav icons
function HomeIcon() {
  return <svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>
}
function ExploreIcon() {
  return <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/></svg>
}
function TrophyIcon() {
  return <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H9v2h6v-2h-2v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z"/></svg>
}
function ChartIcon() {
  return <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 14H7v-2h5v2zm5-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>
}
function SettingsIcon() {
  return <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>
}

const NAV_ITEMS = [
  { id: 'home',         label: 'Home',      Icon: HomeIcon },
  { id: 'explore',      label: 'Explore',   Icon: ExploreIcon },
  { id: 'achievements', label: 'Badges',    Icon: TrophyIcon },
  { id: 'progress',     label: 'Progress',  Icon: ChartIcon },
  { id: 'settings',     label: 'Settings',  Icon: SettingsIcon },
]

// Star field background
function Stars() {
  const stars = Array.from({ length: 60 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
    size: Math.random() * 2 + 1,
    duration: `${Math.random() * 6 + 4}s`,
    delay: `${Math.random() * 6}s`,
  }))
  return (
    <div className="stars">
      {stars.map(s => (
        <div key={s.id} className="star" style={{
          left: s.left, top: s.top,
          width: s.size, height: s.size,
          animationDuration: s.duration,
          animationDelay: s.delay,
        }} />
      ))}
    </div>
  )
}

export default function App() {
  const [screen, setScreen] = useState('home')
  const [activeWorld, setActiveWorld] = useState(null)
  const [progress, setProgress] = useState(() => loadProgress())
  const [showNav, setShowNav] = useState(true)

  // Persist progress
  useEffect(() => {
    saveProgress(progress)
  }, [progress])

  const updateProgress = useCallback((updater) => {
    setProgress(prev => {
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater }
      return next
    })
  }, [])

  const openWorld = useCallback((worldId) => {
    setActiveWorld(worldId)
    setShowNav(false)
  }, [])

  const closeWorld = useCallback(() => {
    setActiveWorld(null)
    setShowNav(true)
    setScreen('explore')
  }, [])

  // If a world is active, show it full-screen
  if (activeWorld === 'skating') {
    return <SkatingWorld progress={progress} updateProgress={updateProgress} onExit={closeWorld} />
  }

  const renderScreen = () => {
    switch (screen) {
      case 'home':         return <HomeScreen progress={progress} onNavigate={setScreen} onOpenWorld={openWorld} />
      case 'explore':      return <ExploreScreen progress={progress} onOpenWorld={openWorld} />
      case 'achievements': return <AchievementsScreen progress={progress} />
      case 'progress':     return <ProgressScreen progress={progress} />
      case 'settings':     return <SettingsScreen progress={progress} updateProgress={updateProgress} />
      default:             return <HomeScreen progress={progress} onNavigate={setScreen} onOpenWorld={openWorld} />
    }
  }

  return (
    <div className="gradient-bg h-full" style={{ position: 'relative', overflow: 'hidden' }}>
      <Stars />
      <div style={{ position: 'relative', zIndex: 1, height: 'calc(100% - 70px)', overflowY: 'auto' }}>
        {renderScreen()}
      </div>
      {showNav && (
        <nav className="main-nav">
          {NAV_ITEMS.map(({ id, label, Icon }) => (
            <button
              key={id}
              className={`nav-item ${screen === id ? 'active' : ''}`}
              onClick={() => setScreen(id)}
            >
              <Icon />
              {label}
            </button>
          ))}
        </nav>
      )}
    </div>
  )
}
