import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { User, Mail, Shield, CheckCircle, AlertCircle, Save } from 'lucide-react';

const ProfilePage = () => {
  const { user, updateProfile } = useContext(AuthContext);

  const [bio, setBio] = useState('');
  const [profilePictureUrl, setProfilePictureUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (user) {
      setBio(user.bio || '');
      setProfilePictureUrl(user.profile_picture_url || '');
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess(false);

    try {
      await updateProfile({
        bio,
        profile_picture_url: profilePictureUrl
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setSubmitting(false);
    }
  };

  const defaultAvatar = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80';

  if (!user) return null;

  return (
    <div className="container dashboard-layout" style={{ maxWidth: '650px' }}>
      <div className="dashboard-header" style={{ marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>My Profile</h1>
          <p className="text-muted-color">Manage your account information and preferences.</p>
        </div>
      </div>

      <div className="card" style={{ padding: '32px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-glass)' }}>
        {/* User Card Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '32px', flexWrap: 'wrap' }}>
          <img 
            src={user.profile_picture_url || defaultAvatar} 
            alt={user.username} 
            className="profile-avatar"
            onError={(e) => { e.target.src = defaultAvatar; }}
          />
          <div>
            <h2 style={{ fontSize: '24px', marginBottom: '4px' }}>{user.username}</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '14px', color: 'var(--text-secondary)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Mail size={14} /> {user.email}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Shield size={14} /> Role: <strong style={{ color: 'var(--primary)' }}>{user.role}</strong>
              </span>
            </div>
          </div>
        </div>

        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--danger)', backgroundColor: 'var(--danger-bg)', padding: '12px', borderRadius: '8px', fontSize: '14px', marginBottom: '20px' }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)', backgroundColor: 'var(--success-bg)', padding: '12px', borderRadius: '8px', fontSize: '14px', marginBottom: '20px' }}>
            <CheckCircle size={16} />
            <span>Profile updated successfully!</span>
          </div>
        )}

        {/* Update Form */}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="bio">Biography</label>
            <textarea
              id="bio"
              className="form-control"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell other event attendees/organizers who you are..."
              rows={4}
              style={{ resize: 'vertical' }}
            />
          </div>

          <div className="form-group" style={{ marginBottom: '28px' }}>
            <label className="form-label" htmlFor="avatar">Profile Picture URL</label>
            <input
              id="avatar"
              type="url"
              className="form-control"
              value={profilePictureUrl}
              onChange={(e) => setProfilePictureUrl(e.target.value)}
              placeholder="https://example.com/avatar.jpg"
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary btn-full"
            disabled={submitting}
            style={{ opacity: submitting ? 0.7 : 1 }}
          >
            <Save size={18} />
            <span>{submitting ? 'Saving changes...' : 'Save Profile'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
