import React from 'react';
import KolamDivider from './ornaments/KolamDivider';

/**
 * GoldDivider — Re-exports KolamDivider for ceremonial section breaks.
 */
export default function GoldDivider({ compact = false }) {
  return <KolamDivider compact={compact} />;
}
