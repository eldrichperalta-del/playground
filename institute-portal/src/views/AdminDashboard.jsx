import React, { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';

/**
 * Functional Component: AdminDashboard
 * Purpose: Manages pending access authorization records without causing infinite view cycles.
 */
export default function AdminDashboard({ user, onLogout }) {
  const [assessors, setAssessors] = useState([]);
  const [pendingTrainees, setPendingTrainees] = useState([]);
  const [assignments, setAssignments] = useState({});
  const [localLoading, setLocalLoading] = useState(true);

  // Safety block: Only executes a single initialization pass when the component loads [cite: 23, 35]
  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLocalLoading(true);
    try {
      // Gather available evaluation profiles [cite: 13]
      const { data: assData } = await supabase.from('profiles').select('id, email').eq('role', 'assessor'); // [cite: 13]
      setAssessors(assData || []); // [cite: 14]

      // Pull pending unverified training candidates [cite: 15, 24]
      const { data: traineeData } = await supabase.from('profiles').select('id, email').eq('role', 'trainee').eq('is_approved', false); // [cite: 15, 24]
      setPendingTrainees(traineeData || []);
    } catch (err) {
      console.error("Dashboard error:", err); // [cite: 25, 32]
    } finally {
      setLocalLoading(false);
    }
  };

  const handleSelectAssessor = (traineeId, assessorId) => {
    setAssignments(prev => ({ ...prev, [traineeId]: assessorId }));
  };

  const handleApproveAndLink = async (traineeId) => {
    const selectedAssessorId = assignments[traineeId];
    if (!selectedAssessorId) {
      alert("Please map an Assessor first."); // [cite: 20]
      return;
    }

    try {
      setLocalLoading(true);
      // Validate registration access changes [cite: 20, 31]
      await supabase.from('profiles').update({ is_approved: true }).eq('id', traineeId); // [cite: 20, 31]

      // Map connection table entry [cite: 21]
      await supabase.from('assignments').insert([
        { admin_id: user.id, assessor_id: selectedAssessorId, trainee_id: traineeId } // [cite: 21]
      ]);

      alert("Authorized successfully!"); // [cite: 21, 33]
      await fetchDashboardData(); // [cite: 21, 34]
    } catch (err) {
      alert(err.message); // [cite: 32]
    } finally {
      setLocalLoading(false);
    }
  };

  return (
    <div className="container" style={{ marginTop: '3rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <h2>Admin Management Console</h2>
        <button className="btn-out" onClick={onLogout}>Sign Out</button>
      </div>

      <h3>Pending Access Requests</h3>
      {localLoading ? (
        <p style={{ textAlign: 'center', padding: '1rem' }}>Updating portal values...</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Trainee Email</th>
              <th>Assign Assessor</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {pendingTrainees.length === 0 ? (
              <tr><td colSpan="3">No pending access requests.</td></tr> // [cite: 16, 27]
            ) : (
              pendingTrainees.map(trainee => (
                <tr key={trainee.id}>
                  <td>{trainee.email}</td>
                  <td>
                    <select value={assignments[trainee.id] || ""} onChange={(e) => handleSelectAssessor(trainee.id, e.target.value)} style={{ padding: '0.4rem', borderRadius: '4px' }}>
                      <option value="">-- Select --</option> // [cite: 18]
                      {assessors.map(ass => (
                        <option key={ass.id} value={ass.id}>{ass.email}</option> // [cite: 17]
                      ))}
                    </select>
                  </td>
                  <td>
                    <button className="btn" onClick={() => handleApproveAndLink(trainee.id)}>Approve & Link</button> // [cite: 18]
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