import React, { createContext, useState, useEffect } from 'react';
import api from '../utils/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Check if user is already logged in on mount
    const checkLoggedIn = async () => {
      const token = localStorage.getItem('access_token');
      const savedUser = localStorage.getItem('user');
      
      if (token && savedUser) {
        try {
          setUser(JSON.parse(savedUser));
          
          // Verify user details by hitting profile endpoint
          const res = await api.get('/auth/profile/');
          setUser(res.data);
          localStorage.setItem('user', JSON.stringify(res.data));
        } catch (err) {
          console.error("Token verification failed, logging out", err);
          logout();
        }
      }
      setLoading(false);
    };

    checkLoggedIn();
  }, []);

  const login = async (username, password) => {
    setError(null);
    try {
      const res = await api.post('/auth/login/', { username, password });
      
      const { access, refresh, user: userData } = res.data;
      
      localStorage.setItem('access_token', access);
      localStorage.setItem('refresh_token', refresh);
      localStorage.setItem('user', JSON.stringify(userData));
      
      setUser(userData);
      return userData;
    } catch (err) {
      const errMsg = err.response?.data?.detail || 'Invalid credentials';
      setError(errMsg);
      throw new Error(errMsg);
    }
  };

  const registerUser = async (username, email, password, role, bio = '', profilePictureUrl = '') => {
    setError(null);
    try {
      const payload = {
        username,
        email,
        password,
        role,
        bio,
        profile_picture_url: profilePictureUrl
      };
      
      await api.post('/auth/register/', payload);
      
      // Auto login after registration
      return await login(username, password);
    } catch (err) {
      // Parse registration validation errors elegantly
      let errMsg = 'Registration failed';
      if (err.response?.data) {
        const errors = err.response.data;
        if (typeof errors === 'object') {
          const firstErrorKey = Object.keys(errors)[0];
          const firstErrorVal = errors[firstErrorKey];
          errMsg = `${firstErrorKey}: ${Array.isArray(firstErrorVal) ? firstErrorVal[0] : firstErrorVal}`;
        } else {
          errMsg = errors;
        }
      }
      setError(errMsg);
      throw new Error(errMsg);
    }
  };

  const updateProfile = async (profileData) => {
    setError(null);
    try {
      const res = await api.put('/auth/profile/', profileData);
      setUser(res.data);
      localStorage.setItem('user', JSON.stringify(res.data));
      return res.data;
    } catch (err) {
      const errMsg = err.response?.data?.detail || 'Failed to update profile';
      setError(errMsg);
      throw new Error(errMsg);
    }
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    setUser(null);
    setError(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        registerUser,
        updateProfile,
        logout,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'ADMIN',
        isOrganizer: user?.role === 'ORGANIZER',
        isAttendee: user?.role === 'ATTENDEE'
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
