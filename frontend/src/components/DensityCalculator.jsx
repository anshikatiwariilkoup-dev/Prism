import React, { useState } from 'react';
import { fetchDensity } from '../api';
import { renderLatex } from '../utils/katex';

const PRESETS = {
  FCC: { m: 63.55, a: 361, hint: 'Copper (Cu)' },
  BCC: { m: 55.85, a: 287, hint: 'Iron-α (Fe)' },
  SC:  { m: 209,   a: 335, hint: 'Polonium (Po)' },
};

export default function DensityCalculator({ lattice }) {
  const [molarMass, setMolarMass] = useState('');
  const [edgeLength, setEdgeLength] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const preset = PRESETS[lattice] || PRESETS.FCC;

  const handleCalculate = async (e) => {
    e.preventDefault();
    const mm = parseFloat(molarMass) || preset.m;
    const el = parseFloat(edgeLength) || preset.a;

    if (mm <= 0 || el <= 0) {
      setError('Please enter positive values for both fields.');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetchDensity(lattice, el, mm);
      setResult(res);
    } catch (err) {
      setError('Could not reach backend. Make sure uvicorn is running on port 8000.');
    } finally {
      setLoading(false);
    }
  };

  const handlePreset = () => {
    setMolarMass(String(preset.m));
    setEdgeLength(String(preset.a));
    setResult(null);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
        <p style={{ color: '#9CA3AF', fontSize: '0.88rem' }}>
          Formula: <span dangerouslySetInnerHTML={{ __html: renderLatex('d = \\frac{Z \\times M}{a^3 \\times N_A}', false) }} />
        </p>
        <button
          type="button"
          onClick={handlePreset}
          style={{ background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.3)', fontSize: '0.8rem', padding: '6px 14px' }}
        >
          Load {preset.hint}
        </button>
      </div>

      <form onSubmit={handleCalculate}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', alignItems: 'end' }}>
          <div>
            <label>Molar Mass (g/mol)</label>
            <input
              type="number"
              step="0.001"
              min="0"
              placeholder={`e.g. ${preset.m} (${preset.hint})`}
              value={molarMass}
              onChange={e => setMolarMass(e.target.value)}
              style={{ marginBottom: 0 }}
            />
          </div>
          <div>
            <label>Edge Length (pm)</label>
            <input
              type="number"
              step="0.1"
              min="0"
              placeholder={`e.g. ${preset.a} pm`}
              value={edgeLength}
              onChange={e => setEdgeLength(e.target.value)}
              style={{ marginBottom: 0 }}
            />
          </div>
        </div>
        <button type="submit" disabled={loading} style={{ marginTop: '14px' }}>
          {loading ? 'Calculating…' : 'Calculate Density'}
        </button>
      </form>

      {error && (
        <div className="error-banner" style={{ marginTop: '12px' }}>
          {error}
        </div>
      )}

      {result && (
        <div style={{ marginTop: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <span style={{ color: '#9CA3AF', fontSize: '0.9rem' }}>Result:</span>
            <span style={{ color: '#14B8A6', fontSize: '1.4rem', fontWeight: 700, fontFamily: 'Sora, sans-serif' }}>
              {result.density_g_per_cm3.toFixed(4)} g/cm³
            </span>
          </div>
          <p style={{ color: '#6B7280', fontSize: '0.8rem', marginBottom: '8px' }}>Full worked formula (values substituted in):</p>
          <div className="katex-block" dangerouslySetInnerHTML={{ __html: renderLatex(result.formula_latex) }} />
        </div>
      )}
    </div>
  );
}
