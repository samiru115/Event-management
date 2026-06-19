import React, { useState, useEffect, useContext } from 'react';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import { 
  Plus, Edit, Trash2, Calendar, Users, Percent, Check, AlertCircle, Scan, X, Save
} from 'lucide-react';

const OrganizerDashboard = () => {
  const { user } = useContext(AuthContext);

  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Ticket verify states
  const [ticketCodeInput, setTicketCodeInput] = useState('');
  const [verifyResult, setVerifyResult] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState('');

  // Event form modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    location: '',
    capacity: 50,
    category: 'WORKSHOP',
    status: 'PUBLISHED',
    banner_url: ''
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Fetch organizer stats and events
  const loadDashboardData = async () => {
    try {
      const res = await api.get('/dashboards/stats/');
      setStats(res.data.stats);
      setEvents(res.data.events_breakdown || []);
      setError('');
    } catch (err) {
      console.error("Failed to load organizer dashboard data", err);
      setError("Failed to load statistics and event breakdowns.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  // Handle verification form
  const handleVerifyTicket = async (e) => {
    e.preventDefault();
    if (!ticketCodeInput) return;
    
    setVerifying(true);
    setVerifyError('');
    setVerifyResult(null);
    
    try {
      const res = await api.post('/tickets/verify/', { ticket_code: ticketCodeInput });
      setVerifyResult(res.data);
      setTicketCodeInput('');
      
      // Reload stats to reflect check-in updates
      loadDashboardData();
    } catch (err) {
      setVerifyError(err.response?.data?.error || "Failed to verify ticket code.");
    } finally {
      setVerifying(false);
    }
  };

  // Open form for Create
  const handleOpenCreate = () => {
    setEditingEvent(null);
    setFormData({
      title: '',
      description: '',
      date: '',
      time: '',
      location: '',
      capacity: 50,
      category: 'WORKSHOP',
      status: 'PUBLISHED',
      banner_url: ''
    });
    setFormError('');
    setIsFormOpen(true);
  };

  // Open form for Edit
  const handleOpenEdit = (evt) => {
    setEditingEvent(evt);
    
    // We need to fetch detailed event information to pre-fill the form correctly
    const fetchAndFill = async () => {
      try {
        const res = await api.get(`/events/${evt.id}/`);
        const eData = res.data;
        setFormData({
          title: eData.title,
          description: eData.description,
          date: eData.date,
          time: eData.time,
          location: eData.location,
          capacity: eData.capacity,
          category: eData.category,
          status: eData.status,
          banner_url: eData.banner_url || ''
        });
        setFormError('');
        setIsFormOpen(true);
      } catch (err) {
        console.error("Failed to load event for edit", err);
        alert("Failed to load event details for editing.");
      }
    };

    fetchAndFill();
  };

  // Handle Delete Event
  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm("Are you sure you want to delete this event? This will cancel all registrations!")) {
      return;
    }
    
    try {
      await api.delete(`/events/${eventId}/`);
      loadDashboardData();
    } catch (err) {
      console.error("Failed to delete event", err);
      alert("Failed to delete the event.");
    }
  };

  // Submit create/edit form
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSubmitting(true);

    try {
      if (editingEvent) {
        // Edit flow
        await api.put(`/events/${editingEvent.id}/`, formData);
      } else {
        // Create flow
        await api.post('/events/', formData);
      }
      setIsFormOpen(false);
      loadDashboardData();
    } catch (err) {
      let errMsg = 'Failed to save event.';
      if (err.response?.data) {
        const errors = err.response.data;
        if (typeof errors === 'object') {
          errMsg = Object.entries(errors).map(([key, val]) => `${key}: ${Array.isArray(val) ? val[0] : val}`).join('; ');
        } else {
          errMsg = errors;
        }
      }
      setFormError(errMsg);
    } finally {
      setFormSubmitting(false);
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
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>Organizer Dashboard</h1>
          <p className="text-muted-color">Manage your hosted events, check registrations, and verify tickets.</p>
        </div>
        <button onClick={handleOpenCreate} className="btn btn-primary">
          <Plus size={18} />
          <span>Create Event</span>
        </button>
      </div>

      {error && (
        <div style={{ color: 'var(--danger)', backgroundColor: 'var(--danger-bg)', padding: '12px', borderRadius: '8px', marginBottom: '24px' }}>
          {error}
        </div>
      )}

      {/* Stats Cards */}
      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon"><Calendar size={22} /></div>
            <div>
              <p className="stat-label">Total Events</p>
              <h3 className="stat-number">{stats.total_events}</h3>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon"><Users size={22} /></div>
            <div>
              <p className="stat-label">Total Registrations</p>
              <h3 className="stat-number">{stats.total_tickets}</h3>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon"><Percent size={22} /></div>
            <div>
              <p className="stat-label">Attendance Rate</p>
              <h3 className="stat-number">{parseFloat(stats.check_in_rate).toFixed(1)}%</h3>
            </div>
          </div>
        </div>
      )}

      {/* Main Grid: Events table vs Ticket Verifier */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '32px' }}>
        {/* Table List of Events */}
        <div>
          <h3 style={{ fontSize: '22px', marginBottom: '16px' }}>My Events</h3>
          {events.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', background: 'var(--bg-secondary)', border: '1px dashed var(--border-glass)', borderRadius: '12px' }}>
              <p className="text-muted-color" style={{ marginBottom: '16px' }}>You haven't created any events yet.</p>
              <button onClick={handleOpenCreate} className="btn btn-primary">Create Your First Event</button>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="dashboard-table">
                <thead>
                  <tr>
                    <th>Event Title</th>
                    <th>Date</th>
                    <th>Registrations</th>
                    <th>Checked In</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((evt) => (
                    <tr key={evt.id}>
                      <td style={{ fontWeight: '600' }}>{evt.title}</td>
                      <td>{new Date(evt.date).toLocaleDateString()}</td>
                      <td>{evt.reg_count} / {evt.capacity}</td>
                      <td>{evt.checkin_count} ({evt.reg_count > 0 ? ((evt.checkin_count / evt.reg_count) * 100).toFixed(0) : 0}%)</td>
                      <td>
                        <span className={`badge badge-${evt.status.toLowerCase()}`}>
                          {evt.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button 
                            onClick={() => handleOpenEdit(evt)} 
                            className="btn btn-secondary" 
                            style={{ padding: '6px', borderRadius: '4px' }}
                            title="Edit Event"
                          >
                            <Edit size={14} />
                          </button>
                          <button 
                            onClick={() => handleDeleteEvent(evt.id)} 
                            className="btn btn-danger" 
                            style={{ padding: '6px', borderRadius: '4px' }}
                            title="Delete Event"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Ticket QR Scanner / Verifier */}
        <div>
          <h3 style={{ fontSize: '22px', marginBottom: '16px' }}>Gate Ticket Verifier</h3>
          <div className="card" style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-glass)', padding: '24px' }}>
            <div className="scanner-box" style={{ marginBottom: '24px' }}>
              <Scan size={36} style={{ color: 'var(--primary)', marginBottom: '8px' }} />
              <h4 style={{ fontSize: '15px' }}>Verify Attendance QR</h4>
              <div className="scanner-laser"></div>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Input the ticket UUID below to verify check-in.</p>
            </div>

            {verifyError && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--danger)', backgroundColor: 'var(--danger-bg)', padding: '10px', borderRadius: '6px', fontSize: '13px', marginBottom: '16px' }}>
                <AlertCircle size={16} />
                <span>{verifyError}</span>
              </div>
            )}

            {verifyResult && (
              <div style={{ 
                color: verifyResult.status === 'success' ? 'var(--success)' : 'var(--warning)', 
                backgroundColor: verifyResult.status === 'success' ? 'var(--success-bg)' : 'var(--warning-bg)', 
                padding: '12px', 
                borderRadius: '8px', 
                fontSize: '13px', 
                marginBottom: '16px' 
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 'bold', marginBottom: '4px' }}>
                  <Check size={16} />
                  <span>{verifyResult.status === 'success' ? 'Verified!' : 'Already Checked In'}</span>
                </div>
                <p><strong>Attendee:</strong> {verifyResult.attendee_name}</p>
                <p><strong>Event:</strong> {verifyResult.event_title}</p>
                <p style={{ fontSize: '11px', marginTop: '4px' }}>
                  Time: {new Date(verifyResult.checked_in_at).toLocaleTimeString()}
                </p>
              </div>
            )}

            <form onSubmit={handleVerifyTicket}>
              <div className="form-group" style={{ marginBottom: '16px' }}>
                <label className="form-label">Ticket UUID</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Paste UUID or ticket code..."
                  value={ticketCodeInput}
                  onChange={(e) => setTicketCodeInput(e.target.value)}
                  style={{ fontSize: '13px' }}
                  required
                />
              </div>
              <button 
                type="submit" 
                className="btn btn-primary btn-full"
                disabled={verifying}
                style={{ opacity: verifying ? 0.7 : 1 }}
              >
                <span>{verifying ? 'Checking...' : 'Verify & Check In'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Create/Edit Form Modal */}
      {isFormOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.85)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
          padding: '16px'
        }}>
          <div style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-glass)',
            borderRadius: '16px',
            maxWidth: '550px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            {/* Modal Header */}
            <div className="flex-between" style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-glass)' }}>
              <h3 style={{ fontSize: '20px' }}>
                {editingEvent ? `Edit: ${editingEvent.title}` : 'Create New Event'}
              </h3>
              <button onClick={() => setIsFormOpen(false)} style={{ cursor: 'pointer', color: 'var(--text-secondary)' }}>
                <X size={20} />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleFormSubmit} style={{ padding: '24px' }}>
              {formError && (
                <div style={{ color: 'var(--danger)', backgroundColor: 'var(--danger-bg)', padding: '12px', borderRadius: '8px', marginBottom: '20px', fontSize: '13px' }}>
                  {formError}
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Event Title *</label>
                <input
                  type="text"
                  className="form-control"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Next.js Hackathon"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea
                  className="form-control"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Detailed description of the event..."
                  rows={4}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Date *</label>
                  <input
                    type="date"
                    className="form-control"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Time *</label>
                  <input
                    type="time"
                    className="form-control"
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Location (Address or 'Online') *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g. Conference Hall A"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Capacity *</label>
                  <input
                    type="number"
                    className="form-control"
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) })}
                    min={1}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-control filter-select"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    <option value="CONFERENCE">Conference</option>
                    <option value="WORKSHOP">Workshop</option>
                    <option value="CONCERT">Concert</option>
                    <option value="MEETUP">Meetup</option>
                    <option value="SPORTS">Sports</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select
                    className="form-control filter-select"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    <option value="PUBLISHED">Published (Visible)</option>
                    <option value="DRAFT">Draft (Hidden)</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '28px' }}>
                <label className="form-label">Banner Image URL</label>
                <input
                  type="url"
                  className="form-control"
                  value={formData.banner_url}
                  onChange={(e) => setFormData({ ...formData, banner_url: e.target.value })}
                  placeholder="https://images.unsplash.com/... (optional)"
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button 
                  type="button" 
                  onClick={() => setIsFormOpen(false)} 
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={formSubmitting}
                  style={{ opacity: formSubmitting ? 0.7 : 1 }}
                >
                  <Save size={18} />
                  <span>{formSubmitting ? 'Saving...' : 'Save Event'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizerDashboard;
