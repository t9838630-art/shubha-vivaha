import React from 'react';
import ErrorBoundary from './components/core/ErrorBoundary';
import { LiteModeProvider } from './components/core/LiteModeContext';
import SceneController from './components/core/SceneController';

export default function App() {
  return (
    <ErrorBoundary>
      <LiteModeProvider>
        <SceneController />
      </LiteModeProvider>
    </ErrorBoundary>
  );
}
