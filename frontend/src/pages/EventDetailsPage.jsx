import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import { Calendar, MapPin, Users, Clock, ArrowLeft, Ticket, CheckCircle, HelpCircle } from 'lucide-react';
import confetti from 'canvas-confetti';

const EventDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useContext(AuthContext);

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRegistered, setIsRegistered] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    const fetchEventData = async () => {
      try {
        // Fetch event details
        const eventRes = await api.get(`/events/${id}/`);
        setEvent(eventRes.data);

        // If user is logged in, check if they are already registered
        if (isAuthenticated) {
          try {
            const regRes = await api.get('/registrations/');
            // Check if any registration corresponds to this event ID
            const alreadyRegistered = regRes.data.some(
              (reg) => reg.event === parseInt(id)
            );
            setIsRegistered(alreadyRegistered);
          } catch (regErr) {
            console.error("Failed to load registration details", regErr);
          }
        }
      } catch (err) {
        console.error("Failed to load event details", err);
        setError("Event not found or failed to load details.");
      } finally {
        setLoading(false);
      }
    };

    fetchEventData();
  }, [id, isAuthenticated]);

  const handleRegister = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setRegistering(true);
    setError('');
    setSuccessMsg('');

    try {
      await api.post('/registrations/', { event: parseInt(id) });
      setIsRegistered(true);
      setSuccessMsg("Successfully registered for this event!");
      
      // Trigger canvas-confetti animation
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#6366f1', '#ec4899', '#8b5cf6', '#10b981']
      });

      // Update local event registration count representation
      setEvent(prev => ({
        ...prev,
        registered_count: prev.registered_count + 1
      }));
    } catch (err) {
      let errMsg = 'Failed to register.';
      if (err.response?.data) {
        const errors = err.response.data;
        if (Array.isArray(errors)) errMsg = errors[0];
        else if (typeof errors === 'object') {
          errMsg = errors.detail || errors.non_field_errors?.[0] || Object.values(errors)[0];
        } else {
          errMsg = errors;
        }
      }
      setError(errMsg);
    } finally {
      setRegistering(false);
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

  if (error && !event) {
    return (
      <div className="container" style={{ padding: '60px 0', textAlign: 'center' }}>
        <h3 className="text-danger-color" style={{ fontSize: '24px', marginBottom: '16px' }}>{error}</h3>
        <Link to="/" className="btn btn-secondary">
          <ArrowLeft size={16} />
          <span>Back to Explore</span>
        </Link>
      </div>
    );
  }

  const spotsLeft = Math.max(0, event.capacity - event.registered_count);
  const isSoldOut = spotsLeft === 0;
  const isPast = new Date(event.date) < new Date();

  const formattedDate = new Date(event.date).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  const defaultBanner = 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1200&q=80';
  const defaultAvatar = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80';

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      {/* Back link */}
      <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', marginBottom: '24px' }}>
        <ArrowLeft size={16} />
        <span>Back to Events</span>
      </Link>

      {/* Banner */}
      <img 
        src={event.banner_url || defaultBanner} 
        alt={event.title} 
        className="detail-banner"
        onError={(e) => { e.target.src = defaultBanner; }}
      />

      <div className="detail-layout">
        {/* Main Content */}
        <div>
          <span className="badge badge-published" style={{ marginBottom: '16px', fontSize: '12px' }}>
            {event.category}
          </span>
          <h1 style={{ fontSize: '42px', marginBottom: '20px', lineHeight: '1.2' }}>{event.title}</h1>
          
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px', marginBottom: '32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div className="stat-icon" style={{ width: '40px', height: '40px' }}><Calendar size={18} /></div>
              <div>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Date</p>
                <h5 style={{ fontSize: '15px' }}>{formattedDate}</h5>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div className="stat-icon" style={{ width: '40px', height: '40px' }}><Clock size={18} /></div>
              <div>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Time</p>
                <h5 style={{ fontSize: '15px' }}>{event.time.substring(0, 5)}</h5>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div className="stat-icon" style={{ width: '40px', height: '40px' }}><MapPin size={18} /></div>
              <div>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Location</p>
                <h5 style={{ fontSize: '15px' }}>{event.location}</h5>
              </div>
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '32px', marginBottom: '32px' }}>
            <h3 style={{ fontSize: '22px', marginBottom: '16px' }}>About the Event</h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.8', whiteSpace: 'pre-wrap' }}>
              {event.description}
            </p>
          </div>

          {/* Organizer Info */}
          <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-glass)', borderRadius: '12px', padding: '24px' }}>
            <h4 style={{ marginBottom: '16px', color: 'var(--text-primary)' }}>Event Organizer</h4>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
              <img 
                src={event.organizer?.profile_picture_url || defaultAvatar} 
                alt={event.organizer?.username} 
                style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--primary)' }}
                onError={(e) => { e.target.src = defaultAvatar; }}
              />
              <div>
                <h5 style={{ fontSize: '16px', marginBottom: '4px' }}>{event.organizer?.username}</h5>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>{event.organizer?.email}</p>
              </div>
            </div>
            {event.organizer?.bio && (
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '16px', fontStyle: 'italic', borderLeft: '3px solid var(--primary)', paddingLeft: '12px' }}>
                "{event.organizer?.bio}"
              </p>
            )}
          </div>
        </div>

        {/* Sidebar Cards */}
        <div className="detail-sidebar">
          <div className="card" style={{ padding: '28px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-glass)' }}>
            <h4 style={{ fontSize: '20px', marginBottom: '20px' }}>Registration Info</h4>

            {error && (
              <div style={{ color: 'var(--danger)', backgroundColor: 'var(--danger-bg)', padding: '10px', borderRadius: '6px', fontSize: '13px', marginBottom: '16px' }}>
                {error}
              </div>
            )}

            {successMsg && (
              <div style={{ color: 'var(--success)', backgroundColor: 'var(--success-bg)', padding: '10px', borderRadius: '6px', fontSize: '13px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <CheckCircle size={15} />
                <span>{successMsg}</span>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                <span className="text-muted-color">Capacity:</span>
                <span style={{ fontWeight: '600' }}>{event.capacity} total spots</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                <span className="text-muted-color">Registered:</span>
                <span style={{ fontWeight: '600' }}>{event.registered_count} users</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                <span className="text-muted-color">Availability:</span>
                {isSoldOut ? (
                  <span className="text-danger-color" style={{ fontWeight: '700' }}>SOLD OUT</span>
                ) : (
                  <span className="text-success-color" style={{ fontWeight: '600' }}>{spotsLeft} tickets left</span>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            {!isAuthenticated ? (
              <Link to="/login" className="btn btn-primary btn-full">
                <span>Log in to Register</span>
              </Link>
            ) : user.role !== 'ATTENDEE' ? (
              <div style={{ textAlign: 'center', padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                <HelpCircle size={16} style={{ marginBottom: '6px', color: 'var(--warning)' }} />
                <p>Register is only open to Attendees. Your current role is <strong>{user.role}</strong>.</p>
              </div>
            ) : isRegistered ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)', justifyContent: 'center', fontSize: '14px', fontWeight: '600' }}>
                  <CheckCircle size={16} />
                  <span>You are Registered!</span>
                </div>
                <Link to="/dashboard" className="btn btn-secondary btn-full">
                  <Ticket size={18} />
                  <span>View My Ticket</span>
                </Link>
              </div>
            ) : isPast ? (
              <button className="btn btn-secondary btn-full" disabled style={{ cursor: 'not-allowed', opacity: 0.5 }}>
                Event Already Ended
              </button>
            ) : isSoldOut ? (
              <button className="btn btn-secondary btn-full" disabled style={{ cursor: 'not-allowed', opacity: 0.5 }}>
                Fully Booked
              </button>
            ) : (
              <button 
                onClick={handleRegister} 
                className="btn btn-primary btn-full"
                disabled={registering}
                style={{ opacity: registering ? 0.7 : 1 }}
              >
                <Ticket size={18} />
                <span>{registering ? 'Processing...' : 'Register Now'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetailsPage;
