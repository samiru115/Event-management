import React from 'react';

const Footer = () => {
  return (
    <footer style={{
      backgroundColor: 'var(--bg-secondary)',
      borderTop: '1px solid var(--border-glass)',
      padding: '40px 0 20px',
      marginTop: '60px',
      color: 'var(--text-secondary)',
      fontSize: '14px'
    }}>
      <div className="container" style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '20px'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          width: '100%',
          flexWrap: 'wrap',
          gap: '24px'
        }}>
          <div>
            <h3 style={{ color: 'var(--text-primary)', marginBottom: '12px', fontFamily: 'var(--font-heading)' }}>Eventify</h3>
            <p style={{ maxWidth: '300px', lineHeight: '1.6' }}>
              Discover, organize, and manage world-class events in a single unified SaaS platform.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '48px' }}>
            <div>
              <h4 style={{ color: 'var(--text-primary)', marginBottom: '12px' }}>Platform</h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <li><a href="#" className="text-muted-color" style={{ textDecoration: 'none' }}>About Us</a></li>
                <li><a href="#" className="text-muted-color" style={{ textDecoration: 'none' }}>Features</a></li>
                <li><a href="#" className="text-muted-color" style={{ textDecoration: 'none' }}>Pricing</a></li>
              </ul>
            </div>
            <div>
              <h4 style={{ color: 'var(--text-primary)', marginBottom: '12px' }}>Support</h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <li><a href="#" className="text-muted-color" style={{ textDecoration: 'none' }}>Help Center</a></li>
                <li><a href="#" className="text-muted-color" style={{ textDecoration: 'none' }}>Terms of Service</a></li>
                <li><a href="#" className="text-muted-color" style={{ textDecoration: 'none' }}>Privacy Policy</a></li>
              </ul>
            </div>
          </div>
        </div>
        <div style={{
          borderTop: '1px solid var(--border-glass)',
          width: '100%',
          textAlign: 'center',
          paddingTop: '20px',
          marginTop: '20px',
          color: 'var(--text-muted)'
        }}>
          &copy; {new Date().getFullYear()} Eventify. Built for software engineering portfolio.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
