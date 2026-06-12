import React from 'react';

/**
 * Functional Component: LoadingScreen
 * Purpose: Reusable modal overlay blocking UI actions during active backend updates
 * @param {boolean} isLoading - Controls visibility state
 * @param {string} message - Explanatory feedback text inside the loader view
 */
export default function LoadingScreen({ isLoading, message = "Loading..." }) {
  if (!isLoading) return null;

  return (
    <div className="loading-overlay">
      <div className="spinner"></div>
      <p style={{ color: '#4f46e5', fontWeight: 600 }}>{message}</p>
    </div>
  );
}