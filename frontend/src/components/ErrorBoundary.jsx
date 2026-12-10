import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    this.props.onError?.(error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="container section" role="alert" aria-live="assertive">
          <div className="card">
            <div className="card-body">
              <h1>Something went wrong</h1>
              <p>We could not display this MediRescue screen. Reload the page to try again.</p>
              <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
                Reload page
              </button>
            </div>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}
