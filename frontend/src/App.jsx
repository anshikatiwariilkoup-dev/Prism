import React, { useState, useEffect } from 'react';
import { fetchLattice } from './api';
import LatticeViewer from './components/LatticeViewer';
import ParameterPanel from './components/ParameterPanel';
import RealWorldPanel from './components/RealWorldPanel';
import GuidedLesson from './components/GuidedLesson';
import PackingChart from './components/PackingChart';
import ErrorBoundary from './components/ErrorBoundary';
import FrictionModule from './modules/friction/FrictionModule';

function App() {
  const [activeModule, setActiveModule] = useState('solid-state');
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
      <header className="header">
        <h1>⬡ Prism</h1>
        <p>Solid State Chemistry — Crystal Lattice Simulator</p>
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

      {activeModule === 'friction' && <FrictionModule />}
    </div>
  );
}

export default App;
