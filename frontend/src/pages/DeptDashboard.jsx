import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { complaintService } from '../services/api';
import { LogOut, Layout, CheckCircle, Clock, AlertCircle, MapPin, Briefcase, Shield } from 'lucide-react';

const DeptDashboard = () => {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const handleLogout = () => {
    localStorage.removeItem('nagrik_token');
    navigate('/login');
  };

  useEffect(() => {
    const fetchDeptData = async () => {
      try {
        const res = await complaintService.getAll();
        setComplaints(res.data.complaints);
      } catch (error) {
        console.error('Failed to fetch dept data', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDeptData();
  }, []);

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await complaintService.updateStatus(id, newStatus);
      // Refresh data
      const res = await complaintService.getAll();
      setComplaints(res.data.complaints);
    } catch (error) {
      console.error('Failed to update status', error);
      alert('Failed to update status. Please try again.');
    }
  };

  const actionRequired = complaints.filter(c => c.status === 'Submitted' || c.status === 'Reopened').length;
  const resolved = complaints.filter(c => c.status === 'Resolved').length;

  return (
    <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h2 style={{ color: 'var(--color-primary)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Briefcase size={28} /> Departmental Wing
          </h2>
          <p style={{ color: 'var(--text-secondary)', margin: '0.25rem 0' }}>Official Command Dashboard</p>
        </div>
        <button onClick={handleLogout} className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', width: 'auto' }}>
          <LogOut size={18} /> Logout
        </button>
      </div>

      <div className="card" style={{ marginBottom: '2.5rem', display: 'flex', gap: '2rem', alignItems: 'center', background: 'linear-gradient(to right, #ffffff, #f0fdf4)', borderLeft: '5px solid var(--color-secondary)' }}>
        <div style={{ background: 'var(--color-secondary)', padding: '1.25rem', borderRadius: '16px', color: 'white' }}>
          <Shield size={40} />
        </div>
        <div style={{ flex: 1 }}>
          <h3 style={{ margin: 0, fontSize: '1.4rem' }}>Official Profile</h3>
          <p style={{ color: 'var(--text-secondary)', margin: '0.2rem 0' }}>Assigned Wing: <strong>Public Works (Potholes & Roads)</strong></p>
          <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--color-secondary)', fontWeight: '700' }}>● ONLINE</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Officer ID: NAG-OFF-902</div>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '5rem' }}>
          <p style={{ color: 'var(--text-secondary)' }}>Loading departmental queue...</p>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '2.5rem' }}>
             <div className="card" style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '1.25rem', backgroundColor: '#FEF3C750', borderColor: '#F59E0B30' }}>
                <div style={{ padding: '1rem', borderRadius: '16px', backgroundColor: '#F59E0B20', color: '#F59E0B' }}>
                  <AlertCircle size={28} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Action Required</h3>
                  <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: 0, color: '#92400E' }}>{actionRequired}</p>
                </div>
             </div>
             <div className="card" style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '1.25rem', backgroundColor: '#DCFCE750', borderColor: '#10B98130' }}>
                <div style={{ padding: '1rem', borderRadius: '16px', backgroundColor: '#10B98120', color: '#10B981' }}>
                  <CheckCircle size={28} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Total Resolved</h3>
                  <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: 0, color: '#166534' }}>{resolved}</p>
                </div>
             </div>
          </div>

          <div className="card" style={{ padding: '2rem' }}>
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Layout size={22} /> Work Assignment Queue
            </h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--border-light)' }}>
                    <th style={{ padding: '1rem' }}>ID</th>
                    <th style={{ padding: '1rem' }}>Description</th>
                    <th style={{ padding: '1rem' }}>Priority</th>
                    <th style={{ padding: '1rem' }}>SLA Deadline</th>
                    <th style={{ padding: '1rem' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {complaints.length === 0 ? (
                    <tr>
                      <td colSpan="5" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>No pending assignments</td>
                    </tr>
                  ) : (
                    complaints.map(c => (
                      <tr key={c.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                        <td style={{ padding: '1rem', fontWeight: '700', color: 'var(--color-primary)' }}>{c.complaintId}</td>
                        <td style={{ padding: '1rem' }}>
                          <div style={{ fontWeight: '600' }}>{c.category}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <MapPin size={12} /> {c.area}
                          </div>
                        </td>
                        <td style={{ padding: '1rem' }}>
                          <span style={{ 
                            color: c.priority === 'High' ? 'var(--color-error)' : 'inherit',
                            fontWeight: c.priority === 'High' ? '600' : '400'
                          }}>
                            {c.priority}
                          </span>
                        </td>
                        <td style={{ padding: '1rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
                            <Clock size={14} /> {new Date(c.slaDeadline).toLocaleDateString()}
                          </div>
                        </td>
                        <td style={{ padding: '1rem' }}>
                           <select 
                             defaultValue={c.status} 
                             onChange={(e) => handleStatusUpdate(c.complaintId, e.target.value)}
                             style={{ padding: '0.5rem', borderRadius: '8px', border: '1px solid var(--border-light)', outline: 'none', background: 'white', cursor: 'pointer' }}
                           >
                             <option value="Submitted">Submitted</option>
                             <option value="In Progress">In Progress</option>
                             <option value="Resolved">Resolved</option>
                           </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default DeptDashboard;
