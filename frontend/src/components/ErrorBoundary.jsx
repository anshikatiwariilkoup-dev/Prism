import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('Prism component error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          background: 'rgba(220,38,38,0.1)',
          border: '1px solid rgba(220,38,38,0.3)',
          borderRadius: '12px',
          padding: '20px',
          color: '#F87171',
          fontFamily: 'monospace',
          fontSize: '0.85rem'
        }}>
          <strong>⚠ Component error{this.props.label ? ` in ${this.props.label}` : ''}:</strong>
          <pre style={{ marginTop: '8px', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
            {this.state.error?.message}
          </pre>
          <button
            onClick={() => this.setState({ hasError: false, error: null })}
            style={{ marginTop: '12px', background: 'rgba(220,38,38,0.3)', border: '1px solid #F87171', color: '#F87171', borderRadius: '6px', padding: '6px 12px', cursor: 'pointer' }}
          >
            Retry
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
