import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import LoadingScreen from './components/LoadingScreen';
import LoginView from './views/LoginView';
import AdminDashboard from './views/AdminDashboard';
import AssessorDashboard from './views/AssessorDashboard';
import TraineeDashboard from './views/TraineeDashboard';

/**
 * Root Controller: App Component
 * Purpose: Manages authentication context tracking, application loading states, and view routing
 */
export default function App() {
  // Loading synchronization state block
  const [globalLoading, setGlobalLoading] = useState(true);
  const [loadingMessage, setLoadingMessage] = useState("Initializing application context...");

  // Core authenticated identity tracking states
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState(null);

  // Helper utility wrappers to streamline state changes across sub-views
  const startLoading = (msg) => {
    setLoadingMessage(msg);
    setGlobalLoading(true);
  };
  const stopLoading = () => setGlobalLoading(false);

  useEffect(() => {
    initializeSession();
  }, []);

  // Sync session validation check on app initialization
  const initializeSession = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        await synchronizeProfileContext(session.user);
      } else {
        stopLoading();
      }
    } catch (err) {
      console.error("Session verification failure:", err);
      stopLoading();
    }
  };

 // Resolves user data definitions to determine the appropriate view layout
  const synchronizeProfileContext = async (user) => {
    try {
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role, is_approved')
        .eq('id', user.id)
        .single();

      if (profileError) throw profileError;

      if (profile && (profile.role !== 'trainee' || profile.is_approved)) {
        setCurrentUser(user);
        setUserRole(profile.role);
      } else {
        // Log out users with invalid credentials or unapproved trainees
        await supabase.auth.signOut();
        setCurrentUser(null);
        setUserRole(null);
      }
    } catch (e) {
      console.error("Error synchronizing profile details:", e);
      // Force clear user states so they aren't trapped in a half-logged-in loop
      setCurrentUser(null);
      setUserRole(null);
    } finally {
      stopLoading();
    }
  };

  // Callback interface managing state switches upon login success
  const handleAuthSuccess = (user, role) => {
    setCurrentUser(user);
    setUserRole(role);
  };

  // Dispatches cleanup actions to terminate secure persistence tokens [cite: 22]
  const handleLogout = async () => {
    startLoading("Securing your connection space...");
    await supabase.auth.signOut();
    setCurrentUser(null);
    setUserRole(null);
    stopLoading();
  };

  // View routing resolution controller
  const renderViewContent = () => {
    if (!currentUser) {
      return (
        <LoginView 
          onAuthSuccess={handleAuthSuccess} 
          startLoading={startLoading} 
          stopLoading={stopLoading} 
        />
      );
    }

    switch (userRole) {
      case 'admin':
        return <AdminDashboard user={currentUser} onLogout={handleLogout} startLoading={startLoading} stopLoading={stopLoading} />;
      case 'assessor':
        return <AssessorDashboard user={currentUser} onLogout={handleLogout} startLoading={startLoading} stopLoading={stopLoading} />;
      case 'trainee':
        return <TraineeDashboard onLogout={handleLogout} />;
      default:
        return (
          <div style={{ padding: '2rem', textAlign: 'center' }}>
            <p>Role error context. Contact technical operations support.</p>
            <button className="btn-out" onClick={handleLogout}>Reset State Session</button>
          </div>
        );
    }
  };

  return (
    <>
      <LoadingScreen isLoading={globalLoading} message={loadingMessage} />
      {!globalLoading && renderViewContent()}
    </>
  );
}