import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // Never log PII — only log the error type and component stack shape
    console.error('[VATSALYA] Runtime error:', error.name, info.componentStack?.slice(0, 200));
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-cream flex items-center justify-center p-6">
          <div className="bg-surface rounded-card p-10 border border-line shadow-card max-w-sm w-full text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-danger/10 text-danger flex items-center justify-center mx-auto">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h1 className="font-display font-bold text-xl text-primary-deep">
              Something went wrong
            </h1>
            <p className="text-sm text-ink-muted leading-relaxed">
              Your work is safe on this device. Tap below to reload, or use the bottom navigation to go home.
            </p>
            {this.state.error && (
              <p className="text-[11px] font-mono text-ink-muted bg-cream px-3 py-2 rounded-xl border border-line">
                {this.state.error.name}: {this.state.error.message.slice(0, 80)}
              </p>
            )}
            <button
              onClick={() => {
                this.setState({ hasError: false, error: undefined });
                window.location.reload();
              }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary hover:bg-primary-hover text-white font-semibold text-sm shadow-md transition-all"
            >
              <RefreshCw className="w-4 h-4" />
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
