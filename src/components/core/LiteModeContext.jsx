import React, { createContext, useContext, useEffect, useState } from 'react';

const LiteModeContext = createContext({
  isLiteMode: false,
  isLowPower: false,
  toggleLiteMode: () => {},
});

function detectInitialLiteMode() {
  if (typeof window === 'undefined') return false;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const saveData = Boolean(navigator.connection?.saveData);
  return Boolean(reduced || saveData);
}

function detectLowPower() {
  if (typeof navigator === 'undefined') return false;
  return typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4;
}

export function LiteModeProvider({ children }) {
  const [isLiteMode, setIsLiteMode] = useState(detectInitialLiteMode);
  const [isLowPower] = useState(detectLowPower);

  useEffect(() => {
    if (isLiteMode) {
      document.documentElement.setAttribute('data-lite-mode', 'true');
    } else {
      document.documentElement.removeAttribute('data-lite-mode');
    }
    return () => {
      document.documentElement.removeAttribute('data-lite-mode');
    };
  }, [isLiteMode]);

  const toggleLiteMode = () => setIsLiteMode((prev) => !prev);

  return (
    <LiteModeContext.Provider value={{ isLiteMode, isLowPower, toggleLiteMode }}>
      {children}
    </LiteModeContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLiteMode() {
  return useContext(LiteModeContext);
}
