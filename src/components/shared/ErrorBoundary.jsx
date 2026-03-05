import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-navy flex flex-col items-center justify-center px-6 text-center">
          <AlertCircle size={56} className="text-red-400 mb-4" />
          <h1 className="text-xl font-display font-bold text-primary mb-2">Something went wrong</h1>
          <p className="text-secondary text-sm mb-6 max-w-xs">
            The app encountered an unexpected error. Try refreshing the page.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 px-6 py-3 rounded-full bg-gold text-navy font-semibold text-sm"
          >
            <RefreshCw size={16} />
            Refresh App
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
