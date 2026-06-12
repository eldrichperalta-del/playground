import React, { useState } from 'react';
import { supabase } from '../supabaseClient';

/**
 * Functional Component: LoginView
 * Purpose: Provides a login and registration portal interface for incoming requests
 */
export default function LoginView({ onAuthSuccess, startLoading, stopLoading }) {
  // State block: UI flags toggling view structures and input security masking
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  // State block: Form input captures
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // State block: Operational feedback tracking
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Execution block: Validates credentials and checks database roles
  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    startLoading("Verifying your credentials...");

    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;

      // Extract details to resolve profile rulesets
      const user = data.user;
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role, is_approved')
        .eq('id', user.id)
        .single();

      if (profileError || !profile) {
        throw new Error("User profile not found in database records.");
      }

      // Check registration approvals for trainees
      if (profile.role === 'trainee' && !profile.is_approved) {
        await supabase.auth.signOut();
        throw new Error("Your access request is currently pending Administrator approval.");
      }

      // Bubble valid profile back to the application state tree
      onAuthSuccess(user, profile.role);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      stopLoading();
    }
  };

  // Execution block: Dispatches new account generation tasks
  const handleSignUp = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    startLoading("Submitting your access request...");

    try {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) throw error;

      // Profile registration fallback block
      if (data.user) {
        const { error: profileError } = await supabase.from('profiles').insert([
          { id: data.user.id, email: email, role: 'trainee', is_approved: false }
        ]);
        if (profileError) throw profileError;
      }

      setSuccessMsg("Access request submitted successfully! Awaiting administrator approval.");
      setEmail('');
      setPassword('');
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      stopLoading();
    }
  };

  return (
    <div className="login-page-wrapper">
      <div className="login-container">
        {!isSignUp ? (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <h2>Welcome Back</h2>
              <p style={{ color: '#6b7280' }}>Sign in to your portal</p>
            </div>
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label>Email Address</label>
                <input type="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input type={showPassword ? "text" : "password"} required placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <div style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input type="checkbox" id="chk-login" checked={showPassword} onChange={() => setShowPassword(!showPassword)} />
                <label htmlFor="chk-login" style={{ cursor: 'pointer', fontSize: '0.875rem' }}>Show Password</label>
              </div>
              <button type="submit" className="btn" style={{ width: '100%', padding: '0.75rem', backgroundColor: '#4f46e5' }}>Sign In</button>
            </form>
            <div style={{ textAlign: 'center', marginTop: '1rem', color: '#4f46e5', cursor: 'pointer', fontSize: '0.875rem' }} onClick={() => { setIsSignUp(true); setErrorMsg(''); setSuccessMsg(''); }}>
              New Trainee? Request Access Here
            </div>
          </div>
        ) : (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <h2>Register Account</h2>
              <p style={{ color: '#6b7280' }}>Submit an access request to Admin</p>
            </div>
            <form onSubmit={handleSignUp}>
              <div className="form-group">
                <label>Email Address</label>
                <input type="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input type={showPassword ? "text" : "password"} required minLength={6} placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <div style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input type="checkbox" id="chk-sign" checked={showPassword} onChange={() => setShowPassword(!showPassword)} />
                <label htmlFor="chk-sign" style={{ cursor: 'pointer', fontSize: '0.875rem' }}>Show Password</label>
              </div>
              <button type="submit" className="btn" style={{ width: '100%', padding: '0.75rem', backgroundColor: '#10b981' }}>Submit Request</button>
            </form>
            <div style={{ textAlign: 'center', marginTop: '1rem', color: '#4f46e5', cursor: 'pointer', fontSize: '0.875rem' }} onClick={() => { setIsSignUp(false); setErrorMsg(''); setSuccessMsg(''); }}>
              Already have an account? Sign In
            </div>
          </div>
        )}
        {errorMsg && <div style={{ color: '#dc2626', fontSize: '0.875rem', marginTop: '1rem', textAlign: 'center' }}>{errorMsg}</div>}
        {successMsg && <div style={{ color: '#059669', fontSize: '0.875rem', marginTop: '1rem', textAlign: 'center' }}>{successMsg}</div>}
      </div>
    </div>
  );
}