import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[ErrorBoundary]', error, errorInfo);
  }

  render() {
    if (this.state.error) {
      return (
        <section className="loading-card error-state">
          <div>
            <h2>Runtime error</h2>
            <p>{this.state.error.message}</p>
          </div>
        </section>
      );
    }

    return this.props.children;
  }
}
