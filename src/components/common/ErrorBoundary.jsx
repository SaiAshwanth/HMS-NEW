import React from 'react';
import { Stethoscope, RotateCcw, AlertTriangle, Home, ExternalLink } from 'lucide-react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoDoctorPortal = () => {
    window.location.href = '/portal/doctor';
  };

  handleGoStandalonePortal = () => {
    window.location.href = '/doctor-portal.html';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#06080F] text-slate-100 flex items-center justify-center p-4 sm:p-6 font-sans">
          <div className="w-full max-w-xl bg-slate-900/90 backdrop-blur-2xl rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-2xl space-y-6 text-center">
            {/* Header Icon */}
            <div className="w-16 h-16 rounded-2xl bg-teal-950/80 border border-teal-500/30 text-teal-400 flex items-center justify-center mx-auto shadow-lg shadow-teal-950/50">
              <Stethoscope className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-mono font-bold tracking-widest text-teal-400 bg-teal-950/60 border border-teal-500/30 px-3 py-1 rounded-full uppercase inline-block">
                Clinical Interface Recovery
              </span>
              <h2 className="text-2xl font-black text-white tracking-tight">
                LUNAR Hospitals Workstation
              </h2>
              <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                The visual presentation layer encountered a temporary interruption. All clinical data, patient queues, and portal modules remain fully accessible below.
              </p>
            </div>

            {/* Quick Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                onClick={this.handleGoDoctorPortal}
                className="w-full py-3.5 px-4 bg-teal-700 hover:bg-teal-600 text-white font-bold text-xs rounded-2xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <Stethoscope className="w-4 h-4 text-teal-200" />
                <span>Open Doctor Portal Directly</span>
              </button>

              <button
                onClick={this.handleGoStandalonePortal}
                className="w-full py-3.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-bold text-xs rounded-2xl border border-slate-700 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <ExternalLink className="w-4 h-4 text-slate-400" />
                <span>Standalone Token Portal</span>
              </button>
            </div>

            <div className="pt-2 flex items-center justify-center gap-4 text-xs">
              <button
                onClick={this.handleReload}
                className="text-slate-400 hover:text-teal-300 font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reload Page</span>
              </button>
              <span className="text-slate-700">•</span>
              <a
                href="/"
                className="text-slate-400 hover:text-teal-300 font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Home</span>
              </a>
            </div>

            {/* Optional Collapsible Technical Details */}
            {this.state.error && (
              <details className="text-left bg-black/40 rounded-xl p-3 border border-slate-800/80 text-[11px] text-slate-400">
                <summary className="cursor-pointer text-[10px] uppercase font-mono text-slate-500 font-bold hover:text-slate-300">
                  Technical Diagnostics
                </summary>
                <p className="mt-2 font-mono text-rose-400 break-words">
                  {this.state.error.toString()}
                </p>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
