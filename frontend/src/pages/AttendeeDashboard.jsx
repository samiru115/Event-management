import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { QRCodeSVG } from 'qrcode.react';
import { Ticket, Calendar, MapPin, Clock, CheckCircle2, XCircle, ChevronRight, X } from 'lucide-react';

const AttendeeDashboard = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);

  useEffect(() => {
    const fetchRegistrations = async () => {
      try {
        const res = await api.get('/registrations/');
        setRegistrations(res.data);
      } catch (err) {
        console.error("Failed to fetch registrations", err);
      } finally {
        setLoading(false);
      }
    };

    fetchRegistrations();
  }, []);

  const openTicketModal = (reg) => {
    setSelectedTicket(reg);
  };

  const closeTicketModal = () => {
    setSelectedTicket(null);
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
          <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>My Tickets</h1>
          <p className="text-muted-color">Manage registrations and check-in to your events.</p>
        </div>
      </div>

      {registrations.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          background: 'var(--bg-secondary)',
          border: '1px dashed var(--border-glass)',
          borderRadius: '12px'
        }}>
          <Ticket size={48} style={{ color: 'var(--text-muted)', marginBottom: '16px' }} />
          <h3 style={{ fontSize: '20px', marginBottom: '8px' }}>No registrations found</h3>
          <p className="text-muted-color" style={{ marginBottom: '24px' }}>You haven't registered for any events yet.</p>
          <a href="/" className="btn btn-primary">Browse Upcoming Events</a>
        </div>
      ) : (
        <div className="grid grid-cols-2">
          {registrations.map((reg) => {
            const formattedDate = new Date(reg.event_date).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            });
            const formattedTime = reg.event_time ? reg.event_time.substring(0, 5) : '';

            return (
              <div key={reg.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '200px' }}>
                <div>
                  <div className="flex-between" style={{ marginBottom: '12px' }}>
                    <span className="badge badge-published" style={{ backgroundColor: 'rgba(99, 102, 241, 0.15)', color: 'var(--primary)' }}>
                      Ticket Active
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px' }}>
                      {reg.checked_in ? (
                        <span className="text-success-color" style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: '600' }}>
                          <CheckCircle2 size={14} /> Checked In
                        </span>
                      ) : (
                        <span className="text-muted-color" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <XCircle size={14} /> Not Checked In
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <h3 style={{ fontSize: '20px', marginBottom: '12px' }}>{reg.event_title}</h3>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px', fontSize: '14px', color: 'var(--text-secondary)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Calendar size={14} style={{ color: 'var(--primary)' }} />
                      <span>{formattedDate}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Clock size={14} style={{ color: 'var(--primary)' }} />
                      <span>{formattedTime}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <MapPin size={14} style={{ color: 'var(--primary)' }} />
                      <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '280px' }}>
                        {reg.event_location}
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    Ref: {reg.ticket_code.substring(0, 8)}...
                  </span>
                  <button onClick={() => openTicketModal(reg)} className="btn btn-secondary" style={{ padding: '6px 14px', fontSize: '13px' }}>
                    <span>View QR Code</span>
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Ticket QR Modal */}
      {selectedTicket && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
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
            maxWidth: '440px',
            width: '100%',
            position: 'relative',
            overflow: 'hidden'
          }}>
            {/* Modal Header */}
            <div className="flex-between" style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-glass)' }}>
              <h4 style={{ fontSize: '18px' }}>My Digital Ticket</h4>
              <button onClick={closeTicketModal} style={{ cursor: 'pointer', color: 'var(--text-secondary)' }}>
                <X size={20} />
              </button>
            </div>

            {/* Ticket body */}
            <div style={{ padding: '28px 24px', textAlign: 'center' }}>
              <h3 style={{ fontSize: '22px', marginBottom: '8px' }}>{selectedTicket.event_title}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '20px' }}>
                Scan QR code at the event entrance to check in.
              </p>

              {/* QR Render wrapper */}
              <div className="qr-code-wrapper">
                <QRCodeSVG 
                  value={selectedTicket.ticket_code} 
                  size={200}
                  level="H"
                  includeMargin={true}
                />
              </div>

              <div style={{ margin: '16px 0', fontSize: '13px' }}>
                <span className="text-muted-color">Ticket Code: </span>
                <span style={{ fontFamily: 'monospace', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                  {selectedTicket.ticket_code}
                </span>
              </div>

              <div className="ticket-divider" style={{ margin: '20px -24px' }}></div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px', color: 'var(--text-secondary)', textAlign: 'left', background: 'rgba(255,255,255,0.02)', padding: '14px', borderRadius: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Attendee:</span>
                  <span style={{ color: 'var(--text-primary)', fontWeight: '600' }}>{selectedTicket.attendee_name}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Status:</span>
                  {selectedTicket.checked_in ? (
                    <span className="text-success-color" style={{ fontWeight: '700' }}>CHECKED IN</span>
                  ) : (
                    <span style={{ color: 'var(--warning)', fontWeight: '600' }}>READY FOR ENTRY</span>
                  )}
                </div>
                {selectedTicket.checked_in && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                    <span>Checked-in at:</span>
                    <span>{new Date(selectedTicket.checked_in_at).toLocaleString()}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendeeDashboard;
