import React, { useContext } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Calendar, User, LogOut, Compass, LayoutDashboard, Settings } from 'lucide-react';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getDashboardPath = () => {
    if (!user) return '/';
    if (user.role === 'ADMIN') return '/admin';
    if (user.role === 'ORGANIZER') return '/organizer';
    return '/dashboard';
  };

  return (
    <nav className="navbar">
      <div className="container nav-container">
        <Link to="/" className="nav-brand">
          <Calendar size={28} />
          <span>Eventify</span>
        </Link>

        <ul className="nav-links">
          <li>
            <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
              <Compass size={18} />
              <span>Explore</span>
            </NavLink>
          </li>

          {isAuthenticated ? (
            <>
              <li>
                <NavLink 
                  to={getDashboardPath()} 
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <LayoutDashboard size={18} />
                  <span>Dashboard</span>
                </NavLink>
              </li>
              <li>
                <NavLink 
                  to="/profile" 
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <User size={18} />
                  <span>Profile</span>
                </NavLink>
              </li>
              {user.role === 'ADMIN' && (
                <li style={{ fontSize: '12px', color: 'var(--accent)', fontWeight: 'bold', border: '1px solid var(--accent)', padding: '2px 8px', borderRadius: '4px' }}>
                  ADMIN
                </li>
              )}
              {user.role === 'ORGANIZER' && (
                <li style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: 'bold', border: '1px solid var(--primary)', padding: '2px 8px', borderRadius: '4px' }}>
                  ORGANIZER
                </li>
              )}
              <li>
                <button onClick={handleLogout} className="nav-link" style={{ cursor: 'pointer', width: '100%', border: 'none', background: 'none' }}>
                  <LogOut size={18} />
                  <span>Logout</span>
                </button>
              </li>
            </>
          ) : (
            <>
              <li>
                <Link to="/login" className="btn btn-secondary" style={{ padding: '8px 16px' }}>
                  Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="btn btn-primary" style={{ padding: '8px 16px' }}>
                  Register
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
