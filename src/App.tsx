import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ConfiguratorLayout } from './components/configurator/ConfiguratorLayout';

interface AppErrorState {
  hasError: boolean;
  error: string;
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  AppErrorState
> {
  state: AppErrorState = { hasError: false, error: '' };

  static getDerivedStateFromError(error: Error): AppErrorState {
    return { hasError: true, error: error.message || String(error) };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6 text-center">
          <div className="max-w-md rounded-xl border border-rose-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-bold text-rose-700">
              Application Error
            </h2>
            <p className="mt-2 text-xs text-slate-600">{this.state.error}</p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function App() {
  return (
    <AppErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<ConfiguratorLayout isEmbed={false} />} />
          <Route path="/embed/canopy" element={<ConfiguratorLayout isEmbed={true} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppErrorBoundary>
  );
}

export default App;
