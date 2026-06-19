import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { 
  Users, Calendar, Ticket, Shield, Search, UserCheck, Trash2, AlertCircle
} from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [userLoading, setUserLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch admin stats
  const fetchStats = async () => {
    try {
      const res = await api.get('/dashboards/stats/');
      setStats(res.data.stats);
      setCategories(res.data.categories || []);
    } catch (err) {
      console.error("Failed to fetch admin stats", err);
      setError("Failed to load platform statistics.");
    }
  };

  // Fetch users list
  const fetchUsers = async (search = '') => {
    setUserLoading(true);
    try {
      const res = await api.get(`/admin/users/${search ? `?search=${search}` : ''}`);
      // Filter out self so admin doesn't demote themselves accidentally
      setUsers(res.data.results || res.data);
    } catch (err) {
      console.error("Failed to fetch users", err);
    } finally {
      setUserLoading(false);
    }
  };

  useEffect(() => {
    const initData = async () => {
      await fetchStats();
      await fetchUsers();
      setLoading(false);
    };
    initData();
  }, []);

  // Handle user search
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchUsers(userSearch);
  };

  // Promote / Demote / Change User Role
  const handleRoleChange = async (userId, newRole) => {
    if (!window.confirm(`Are you sure you want to change this user's role to ${newRole}?`)) {
      return;
    }
    
    try {
      await api.patch(`/admin/users/${userId}/`, { role: newRole });
      alert("User role updated successfully!");
      fetchUsers(userSearch);
      fetchStats(); // Update counters
    } catch (err) {
      console.error("Failed to update user role", err);
      alert("Failed to update user role: " + (err.response?.data?.role?.[0] || err.message));
    }
  };

  if (loading) {
    return (
      <div className="flex-center" style={{ minHeight: '60vh' }}>
        <div style={{
          width: '40px',
          height: '40px',
          border: '4px solid rgba(99, 102, 241, 0.1)',
          borderTopColor: 'var(--primary)',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }}></div>
      </div>
    );
  }

  return (
    <div className="container dashboard-layout">
      <div className="dashboard-header">
        <div>
          <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>Admin Dashboard</h1>
          <p className="text-muted-color">Oversee platform activities, monitor statistics, and manage user permissions.</p>
        </div>
      </div>

      {error && (
        <div style={{ color: 'var(--danger)', backgroundColor: 'var(--danger-bg)', padding: '12px', borderRadius: '8px', marginBottom: '24px' }}>
          {error}
        </div>
      )}

      {/* Stats row */}
      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ color: 'var(--primary)', backgroundColor: 'var(--primary-glow)' }}><Users size={22} /></div>
            <div>
              <p className="stat-label">Total Users</p>
              <h3 className="stat-number">{stats.total_users}</h3>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ color: 'var(--accent)', backgroundColor: 'rgba(139, 92, 246, 0.1)' }}><Shield size={22} /></div>
            <div>
              <p className="stat-label">Organizers</p>
              <h3 className="stat-number">{stats.total_organizers}</h3>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ color: 'var(--secondary)', backgroundColor: 'rgba(236, 72, 153, 0.1)' }}><Calendar size={22} /></div>
            <div>
              <p className="stat-label">Total Events</p>
              <h3 className="stat-number">{stats.total_events}</h3>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ color: 'var(--success)', backgroundColor: 'var(--success-bg)' }}><Ticket size={22} /></div>
            <div>
              <p className="stat-label">Tickets Sold</p>
              <h3 className="stat-number">{stats.total_tickets}</h3>
            </div>
          </div>
        </div>
      )}

      {/* Layout Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '32px' }}>
        
        {/* User Management Section */}
        <div>
          <div className="flex-between" style={{ marginBottom: '16px' }}>
            <h3 style={{ fontSize: '22px' }}>User & Permissions Management</h3>
            
            {/* Search form */}
            <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '8px' }}>
              <div className="search-input-wrapper" style={{ minWidth: '200px' }}>
                <Search className="search-icon" size={16} />
                <input
                  type="text"
                  className="form-control search-input"
                  placeholder="Search user..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  style={{ padding: '8px 12px 8px 36px', fontSize: '13px' }}
                />
              </div>
              <button type="submit" className="btn btn-secondary" style={{ padding: '8px 12px', fontSize: '13px' }}>
                Search
              </button>
            </form>
          </div>

          {userLoading ? (
            <div className="flex-center" style={{ padding: '40px' }}>
              <div style={{
                width: '30px',
                height: '30px',
                border: '3px solid rgba(99, 102, 241, 0.1)',
                borderTopColor: 'var(--primary)',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite'
              }}></div>
            </div>
          ) : users.length === 0 ? (
            <div style={{ padding: '32px', textAlign: 'center', background: 'var(--bg-secondary)', borderRadius: '8px' }}>
              <p className="text-muted-color">No users found.</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="dashboard-table">
                <thead>
                  <tr>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Current Role</th>
                    <th>Administrative Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((usr) => (
                    <tr key={usr.id}>
                      <td style={{ fontWeight: '600' }}>{usr.username}</td>
                      <td>{usr.email}</td>
                      <td>
                        <span style={{ 
                          fontSize: '11px', 
                          fontWeight: 'bold', 
                          color: usr.role === 'ADMIN' ? 'var(--accent)' : usr.role === 'ORGANIZER' ? 'var(--primary)' : 'var(--text-secondary)',
                          border: `1px solid ${usr.role === 'ADMIN' ? 'var(--accent)' : usr.role === 'ORGANIZER' ? 'var(--primary)' : 'var(--border-glass)'}`,
                          padding: '2px 6px',
                          borderRadius: '4px'
                        }}>
                          {usr.role}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          {usr.role !== 'ORGANIZER' && (
                            <button 
                              onClick={() => handleRoleChange(usr.id, 'ORGANIZER')} 
                              className="btn btn-secondary"
                              style={{ padding: '4px 8px', fontSize: '12px' }}
                            >
                              Make Organizer
                            </button>
                          )}
                          {usr.role !== 'ATTENDEE' && (
                            <button 
                              onClick={() => handleRoleChange(usr.id, 'ATTENDEE')} 
                              className="btn btn-secondary"
                              style={{ padding: '4px 8px', fontSize: '12px' }}
                            >
                              Make Attendee
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Category Breakdown Sidebar */}
        <div>
          <h3 style={{ fontSize: '22px', marginBottom: '16px' }}>Event Categories</h3>
          <div className="card" style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-glass)', padding: '24px' }}>
            {categories.length === 0 ? (
              <p className="text-muted-color">No active categories.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {categories.map((cat, idx) => (
                  <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div className="flex-between" style={{ fontSize: '14px' }}>
                      <span style={{ fontWeight: '600' }}>{cat.category}</span>
                      <span className="text-muted-color">{cat.count} events</span>
                    </div>
                    {/* Visual Bar representation */}
                    <div style={{ width: '100%', height: '6px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ 
                        width: `${stats.total_events > 0 ? (cat.count / stats.total_events) * 100 : 0}%`, 
                        height: '100%', 
                        backgroundColor: idx % 3 === 0 ? 'var(--primary)' : idx % 3 === 1 ? 'var(--accent)' : 'var(--secondary)',
                        borderRadius: '3px'
                      }}></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
