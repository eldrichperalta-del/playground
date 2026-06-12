import React from 'react';

/**
 * Functional Component: TraineeDashboard
 * Purpose: Simple welcome confirmation layout dashboard for verified trainees
 */
export default function TraineeDashboard({ onLogout }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
      <div className="card">
        <h1>Welcome, Trainee!</h1>
        <p>Your access request has been approved by the institution.</p>
        <button className="btn-out" onClick={onLogout}>Sign Out</button>
      </div>
    </div>
  );
}