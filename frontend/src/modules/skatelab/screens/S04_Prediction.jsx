import React from 'react';

/**
 * S04_Prediction Screen: Inquiry & Hypothesis
 * Encourages hypothesis formulation without revealing the answer.
 * Props: { onPredict, onSkip }
 */
export default function S04_Prediction({ onPredict, onSkip }) {
  const options = [
    {
      id: 'slippery',
      label: 'Slippery surface',
      icon: '🧊',
      desc: 'Very smooth surface with minimal resistance.',
    },
    {
      id: 'grippy',
      label: 'Surface with more grip',
      icon: '🛹',
      desc: 'Rougher surface that resists sliding.',
    },
    {
      id: 'not_sure',
      label: "I'm not sure — let's test it!",
      icon: '🧪',
      desc: 'Great scientists start by admitting uncertainty.',
    },
  ];

  const handleSelect = (optionId) => {
    onPredict({
      questionId: 'stopping_surface',
      response: optionId,
      uncertainty: optionId === 'not_sure',
      skipped: false,
    });
  };

  const handleSkip = () => {
    if (onSkip) {
      onSkip();
    } else {
      onPredict({
        questionId: 'stopping_surface',
        response: null,
        uncertainty: false,
        skipped: true,
      });
    }
  };

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto', width: '100%' }}>
      {/* Step tag & Header */}
      <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
        <span
          style={{
            fontSize: '0.8rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: '#8B5CF6',
            background: 'rgba(139, 92, 246, 0.15)',
            padding: '4px 12px',
            borderRadius: '16px',
            border: '1px solid rgba(139, 92, 246, 0.3)',
          }}
        >
          Hypothesis
        </span>
        <h2 style={{ fontSize: '1.85rem', fontWeight: 700, margin: '8px 0 6px', color: '#fff' }}>
          Make a Scientific Prediction
        </h2>
        <p style={{ color: '#9CA3AF', fontSize: '0.95rem', margin: 0 }}>
          Before we collect data, what does your intuition tell you? There are no wrong guesses here!
        </p>
      </div>

      <div
        className="glass-card"
        style={{
          padding: '28px',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.5rem',
          border: '1px solid rgba(139, 92, 246, 0.25)',
        }}
      >
        {/* Core Question Card */}
        <div
          style={{
            background: 'rgba(139, 92, 246, 0.08)',
            border: '1px solid rgba(139, 92, 246, 0.25)',
            padding: '18px 20px',
            borderRadius: '12px',
            textAlign: 'center',
          }}
        >
          <p style={{ fontSize: '1.15rem', fontWeight: 600, color: '#F3F4F6', margin: 0 }}>
            Alex starts at the same speed on two surfaces. Which surface might help stop sooner?
          </p>
        </div>

        {/* Options */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {options.map((opt) => (
            <button
              key={opt.id}
              onClick={() => handleSelect(opt.id)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '16px 20px',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '10px',
                color: '#fff',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(139, 92, 246, 0.16)';
                e.currentTarget.style.borderColor = '#8B5CF6';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)';
              }}
            >
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '10px',
                  background: 'rgba(139, 92, 246, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.3rem',
                  flexShrink: 0,
                }}
              >
                {opt.icon}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '1.02rem', fontWeight: 600, color: '#E5E7EB' }}>
                  {opt.label}
                </div>
                <div style={{ fontSize: '0.82rem', color: '#9CA3AF', marginTop: '2px' }}>
                  {opt.desc}
                </div>
              </div>
              <span style={{ color: '#8B5CF6', fontSize: '1.2rem', fontWeight: 700 }}>→</span>
            </button>
          ))}
        </div>

        {/* Skip Link */}
        <div style={{ textAlign: 'center', paddingTop: '6px' }}>
          <button
            onClick={handleSkip}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#9CA3AF',
              fontSize: '0.88rem',
              cursor: 'pointer',
              textDecoration: 'underline',
              padding: '6px 12px',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#E5E7EB')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#9CA3AF')}
          >
            I want to experiment first (skip prediction)
          </button>
        </div>
      </div>
    </div>
  );
}
