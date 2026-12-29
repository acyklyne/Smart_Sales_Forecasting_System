import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed ? (
      <main className="wrap" role="alert">
        <h1>SMart couldn’t display this forecast.</h1>
        <p>Reload and import your CSV again to continue.</p>
        <button className="primary" onClick={() => location.reload()}>Reload</button>
      </main>
    ) : this.props.children;
  }
}
