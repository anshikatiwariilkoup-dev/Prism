import React, { useState, useEffect } from 'react';
import { fetchLattice } from './api';
import LatticeViewer from './components/LatticeViewer';
import ParameterPanel from './components/ParameterPanel';
import RealWorldPanel from './components/RealWorldPanel';
import GuidedLesson from './components/GuidedLesson';
import PackingChart from './components/PackingChart';
import ErrorBoundary from './components/ErrorBoundary';
import SkateLabFlow from './modules/skatelab/SkateLabFlow';
import FrictionModule from './modules/friction/FrictionModule';

function App() {
  const [activeModule, setActiveModule] = useState('solid-state');
  const [frictionView, setFrictionView] = useState('3d-game'); // '3d-game' | 'guided-lab'
  const [lattice, setLattice] = useState('FCC');
  const [scale, setScale] = useState(1.0);
  const [latticeData, setLatticeData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showVoids, setShowVoids] = useState(false);

  // Reset voids when lattice changes away from FCC
  useEffect(() => {
    if (lattice !== 'FCC') setShowVoids(false);
  }, [lattice]);

  // Debounced API fetch on lattice/scale change
  useEffect(() => {
    let active = true;
    const timeout = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchLattice(lattice, scale);
        if (active) {
          setLatticeData(data);
          setLoading(false);
        }
      } catch (err) {
        if (active) {
          setError('Cannot reach backend — make sure uvicorn is running on port 8000.');
          setLoading(false);
        }
      }
    }, 300);
    return () => { active = false; clearTimeout(timeout); };
  }, [lattice, scale]);

  return (
    <div className="app-container">
      {/* ── Header ── */}
      <header className="header" style={{ position: 'relative' }}>
        <a
          href="https://github.com/nitinpandey-dev/Prism"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            position: 'absolute',
            top: '1.5rem',
            right: '1rem',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(255, 255, 255, 0.06)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            color: '#E5E7EB',
            padding: '8px 16px',
            borderRadius: '20px',
            fontSize: '0.85rem',
            fontWeight: 600,
            textDecoration: 'none',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(139, 92, 246, 0.15)';
            e.currentTarget.style.borderColor = '#8B5CF6';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)';
          }}
        >
          <svg height="18" width="18" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
          </svg>
          <span>GitHub</span>
        </a>

        <h1>⬡ Prism</h1>
        <p>Interactive STEM Simulations Platform</p>
      </header>

      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '1.5rem' }}>
        {[{id:'solid-state', label:'⬡ Solid State Chemistry'}, {id:'friction', label:'⛸ Friction & Motion'}].map(tab => (
          <button key={tab.id} onClick={() => setActiveModule(tab.id)} style={{
            background: activeModule === tab.id ? '#7C3AED' : 'rgba(255,255,255,0.06)',
            border: `1px solid ${activeModule === tab.id ? '#8B5CF6' : 'rgba(255,255,255,0.1)'}`,
            padding: '10px 28px', borderRadius: '8px', fontSize: '0.95rem', fontWeight: 600,
            color: activeModule === tab.id ? '#fff' : '#9CA3AF', cursor: 'pointer',
          }}>{tab.label}</button>
        ))}
      </div>

      {activeModule === 'solid-state' && (
        <>
          {/* ── API Error banner ── */}
          {error && (
            <div className="error-banner">
              ⚠ {error}
            </div>
          )}

      {/* ── 3D Viewer + Parameters ── */}
      <div className="two-col">
        <div className="left-col glass-card">
          <ErrorBoundary label="3D Viewer">
            <LatticeViewer
              atoms={latticeData?.atoms || []}
              lattice={lattice}
              scale={scale}
              showVoids={showVoids}
            />
          </ErrorBoundary>
        </div>
        <div className="right-col glass-card">
          <ErrorBoundary label="Parameters">
            <ParameterPanel
              lattice={lattice}
              scale={scale}
              onLatticeChange={setLattice}
              onScaleChange={setScale}
              latticeData={latticeData}
              loading={loading}
              showVoids={showVoids}
              onShowVoidsChange={setShowVoids}
            />
          </ErrorBoundary>
        </div>
      </div>

      {/* ── Real World Panel ── */}
      <ErrorBoundary label="Real World Panel">
        <RealWorldPanel lattice={lattice} />
      </ErrorBoundary>

      {/* ── Guided Lesson ── */}
      <ErrorBoundary label="Guided Lesson">
        <GuidedLesson lattice={lattice} latticeData={latticeData} showVoids={showVoids} />
      </ErrorBoundary>

      {/* ── Packing Chart ── */}
      <div className="glass-card">
        <h2 style={{ marginBottom: '1.5rem' }}>Packing Efficiency Comparison</h2>
        <ErrorBoundary label="Packing Chart">
          <PackingChart />
        </ErrorBoundary>
      </div>
        </>
      )}

      {activeModule === 'friction' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
          {/* Sub-view switcher */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
            <button
              onClick={() => setFrictionView('3d-game')}
              style={{
                background: frictionView === '3d-game' ? 'linear-gradient(135deg, #10B981, #059669)' : 'rgba(255,255,255,0.06)',
                border: `1px solid ${frictionView === '3d-game' ? '#10B981' : 'rgba(255,255,255,0.1)'}`,
                color: '#fff',
                padding: '8px 20px',
                borderRadius: '20px',
                fontWeight: 700,
                fontSize: '0.88rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: frictionView === '3d-game' ? '0 0 16px rgba(16, 185, 129, 0.35)' : 'none',
              }}
            >
              <span>🎮</span> 3D Skate Physics Game & Sandbox
            </button>
            <button
              onClick={() => setFrictionView('guided-lab')}
              style={{
                background: frictionView === 'guided-lab' ? '#7C3AED' : 'rgba(255,255,255,0.06)',
                border: `1px solid ${frictionView === 'guided-lab' ? '#8B5CF6' : 'rgba(255,255,255,0.1)'}`,
                color: '#fff',
                padding: '8px 20px',
                borderRadius: '20px',
                fontWeight: 700,
                fontSize: '0.88rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span>🎯</span> Step-by-Step Guided Missions (Ages 10-15)
            </button>
          </div>

          {frictionView === '3d-game' ? (
            <ErrorBoundary label="3D Skate Game">
              <FrictionModule />
            </ErrorBoundary>
          ) : (
            <ErrorBoundary label="Skate Lab Flow">
              <SkateLabFlow onGoToSolidState={() => setActiveModule('solid-state')} />
            </ErrorBoundary>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
