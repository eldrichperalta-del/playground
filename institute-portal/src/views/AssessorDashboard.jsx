import React, { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';

/**
 * Functional Component: AssessorDashboard
 * Purpose: Displays the trainees assigned to the currently logged-in assessor.
 * It uses a local loading state to avoid causing infinite re-render loops with the parent component.
 */
export default function AssessorDashboard({ user, onLogout }) {
  // State block: Stores the profile records fetched from the database
  const [assignedTrainees, setAssignedTrainees] = useState([]);
  
  // State block: Manages the loading spinner locally within this component only
  const [localLoading, setLocalLoading] = useState(true);
  
  // State block: Tracks error states if the database queries fail
  const [errorMsg, setErrorMsg] = useState('');

  // Lifecycle block: The empty dependency array [] ensures this runs ONLY ONCE when the component mounts
  useEffect(() => {
    if (user?.id) {
      fetchAssignedTrainees();
    }
  }, [user?.id]); // Only runs again if the logged-in user ID changes

  // Execution block: Performs a clean relational query lookup to find mapped students
  const fetchAssignedTrainees = async () => {
    setLocalLoading(true);
    setErrorMsg('');
    try {
      // Step 1: Query relational matching markers from the 'assignments' table
      const { data: assignments, error: assignError } = await supabase
        .from('assignments')
        .select('trainee_id')
        .eq('assessor_id', user.id);

      if (assignError) throw assignError;

      // If no assignments exist, stop early and clear the table state
      if (!assignments || assignments.length === 0) {
        setAssignedTrainees([]);
        return;
      }

      // Step 2: Unpack keys and batch fetch the matching trainee profile emails
      const traineeIds = assignments.map(a => a.trainee_id);
      const { data: profiles, error: profileError } = await supabase
        .from('profiles')
        .select('email')
        .in('id', traineeIds);

      if (profileError) throw profileError;
      
      // Save data to the local state variable
      setAssignedTrainees(profiles || []);
    } catch (err) {
      console.error("Failed to query portfolio links:", err);
      setErrorMsg(err.message || "Error loading assigned profiles.");
    } finally {
      // Shuts off the loading screen smoothly regardless of success or failure
      setLocalLoading(false);
    }
  };

  return (
    <div className="container" style={{ marginTop: '3rem' }}>
      {/* Header element containing the title and user logout interface */}
      <div style={{ display: 'flex', justifyScontent: 'space-between', marginBottom: '2rem', alignItems: 'center' }}>
        <h2>My Assigned Trainees</h2>
        <button className="btn-out" onClick={onLogout}>Sign Out</button>
      </div>

      {/* Conditional Rendering layout block handles loading, error, and data states */}
      {localLoading ? (
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <div className="spinner" style={{ margin: '0 auto 1rem auto' }}></div>
          <p>Loading user records...</p>
        </div>
      ) : errorMsg ? (
        <div style={{ color: '#dc2626', textAlign: 'center', padding: '1rem' }}>
          {errorMsg}
        </div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Trainee Email</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {assignedTrainees.length === 0 ? (
              <tr>
                <td colSpan="2" style={{ textAlign: 'center' }}>No students assigned to you yet.</td>
              </tr>
            ) : (
              assignedTrainees.map((trainee, idx) => (
                <tr key={idx}>
                  <td>{trainee.email}</td>
                  <td>
                    <span style={{ color: '#10b981', fontWeight: '600' }}>Active</span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}