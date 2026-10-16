import React, { useEffect, useRef } from 'react';

export default function PackingChart() {
  const containerRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    import('plotly.js-dist-min').then((Plotly) => {
      if (cancelled || !containerRef.current) return;
      Plotly.newPlot(
        containerRef.current,
        [{
          x: ['SC', 'BCC', 'FCC'],
          y: [52.36, 68.02, 74.05],
          type: 'bar',
          marker: { color: ['#14B8A6', '#F59E0B', '#8B5CF6'] },
          text: ['52.4%', '68.0%', '74.0%'],
          textposition: 'outside',
        }],
        {
          paper_bgcolor: 'rgba(0,0,0,0)',
          plot_bgcolor: 'rgba(18,22,31,0.5)',
          font: { color: '#E5E7EB', family: 'Inter, system-ui' },
          yaxis: {
            title: 'Packing Efficiency (%)',
            range: [0, 90],
            gridcolor: 'rgba(255,255,255,0.06)',
            zerolinecolor: 'rgba(255,255,255,0.1)',
          },
          xaxis: { gridcolor: 'rgba(255,255,255,0.06)' },
          margin: { t: 20, r: 20, l: 55, b: 40 },
        },
        { displayModeBar: false, responsive: true }
      );
    }).catch((err) => console.error('Plotly load error:', err));

    return () => {
      cancelled = true;
      if (containerRef.current) {
        import('plotly.js-dist-min')
          .then((Plotly) => Plotly.purge(containerRef.current))
          .catch(() => {});
      }
    };
  }, []);

  return <div ref={containerRef} style={{ width: '100%', minHeight: '320px' }} />;
}
