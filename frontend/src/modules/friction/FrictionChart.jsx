import React, { useEffect, useRef, useState } from 'react';

const MU = { ice: 0.03, wood: 0.20, concrete: 0.50, rubber: 0.80 };
const COLORS = { ice: '#A5F3FC', wood: '#FDE68A', concrete: '#9CA3AF', rubber: '#4B5563' };
const G = 9.81;

export default function FrictionChart({ simResult }) {
  const chartRef1 = useRef(null);
  const chartRef2 = useRef(null);
  const chartRef3 = useRef(null);
  const [Plotly, setPlotly] = useState(null);

  useEffect(() => {
    import('plotly.js-dist-min').then(module => {
      setPlotly(module.default || module);
    });
  }, []);

  useEffect(() => {
    if (!Plotly || !simResult || !chartRef1.current || !chartRef2.current) return;

    const stopT = simResult.stopping_time_s;
    const stopD = simResult.stopping_distance_m;
    const tSeries = simResult.time_series;
    const vSeries = simResult.velocity_series;
    const pSeries = simResult.position_series;

    const layoutBase = {
      paper_bgcolor: 'transparent',
      plot_bgcolor: 'transparent',
      font: { color: '#E5E7EB' },
      margin: { t: 40, r: 20, l: 50, b: 40 },
      xaxis: { gridcolor: '#374151', title: 'Time (s)' },
      yaxis: { gridcolor: '#374151' },
      showlegend: false
    };

    // Chart 1: Velocity vs Time
    Plotly.newPlot(chartRef1.current, [{
      x: tSeries, y: vSeries,
      type: 'scatter', mode: 'lines',
      line: { color: '#8B5CF6', width: 3 }
    }], {
      ...layoutBase,
      title: { text: 'Velocity vs Time', font: { color: '#8B5CF6' } },
      yaxis: { ...layoutBase.yaxis, title: 'Velocity (m/s)' },
      annotations: [{
        x: stopT, y: 0,
        text: 'Stopped',
        showarrow: true,
        arrowcolor: '#E5E7EB',
        ax: 0, ay: -40
      }]
    }, { responsive: true, displayModeBar: false });

    // Chart 2: Position vs Time
    Plotly.newPlot(chartRef2.current, [{
      x: tSeries, y: pSeries,
      type: 'scatter', mode: 'lines',
      line: { color: '#14B8A6', width: 3 }
    }], {
      ...layoutBase,
      title: { text: 'Position vs Time', font: { color: '#14B8A6' } },
      yaxis: { ...layoutBase.yaxis, title: 'Position (m)' },
      shapes: [{
        type: 'line',
        x0: 0, y0: stopD, x1: stopT, y1: stopD,
        line: { color: '#F59E0B', width: 2, dash: 'dash' }
      }]
    }, { responsive: true, displayModeBar: false });

  }, [Plotly, simResult]);

  useEffect(() => {
    if (!Plotly || !chartRef3.current) return;

    // Use current simResult velocity, else default to 5 m/s
    const v = simResult ? simResult.velocity_series[0] : 5;
    
    const surfaces = Object.keys(MU);
    const distances = surfaces.map(s => (v * v) / (2 * MU[s] * G));
    const colors = surfaces.map(s => COLORS[s]);
    const labels = ['Ice', 'Wood', 'Concrete', 'Rubber'];

    Plotly.newPlot(chartRef3.current, [{
      x: labels,
      y: distances,
      type: 'bar',
      marker: { color: colors },
      text: distances.map(d => d.toFixed(1) + ' m'),
      textposition: 'auto'
    }], {
      paper_bgcolor: 'transparent',
      plot_bgcolor: 'transparent',
      font: { color: '#E5E7EB' },
      margin: { t: 40, r: 20, l: 50, b: 40 },
      xaxis: { title: 'Surface Type' },
      yaxis: { gridcolor: '#374151', title: 'Stopping Distance (m)' },
      title: { text: `Comparison at v = ${v} m/s`, font: { color: '#fff' } }
    }, { responsive: true, displayModeBar: false });

  }, [Plotly, simResult]);

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
        <div ref={chartRef1} style={{ height: '300px', width: '100%' }} />
        <div ref={chartRef2} style={{ height: '300px', width: '100%' }} />
      </div>
      <div ref={chartRef3} style={{ height: '350px', width: '100%', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1rem' }} />
    </div>
  );
}
