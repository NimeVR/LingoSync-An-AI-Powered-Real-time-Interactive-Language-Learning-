import React, { createContext, useState, useEffect, useContext } from 'react';
import client from '../api/client';
import io from 'socket.io-client';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      fetchUserProfile();
    } else {
      localStorage.removeItem('token');
      setUser(null);
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (user && token) {
      const { hostname, protocol } = window.location;
      // If the page is being served from another device's IP, use that IP for the socket too
      const backendHost = hostname === 'localhost' || hostname === '127.0.0.1'
        ? 'localhost'
        : hostname;

      const newSocket = io(`${protocol}//${backendHost}:5000/friends`, {
        auth: { token },
        transports: ['websocket', 'polling'],
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      });

      newSocket.on('connect', () => console.log('Socket connected:', newSocket.id));
      newSocket.on('connect_error', (err) => console.error('Socket error:', err.message));

      setSocket(newSocket);
      return () => newSocket.close();
    } else {
      if (socket) socket.close();
      setSocket(null);
    }
  }, [user, token]);

  const fetchUserProfile = async () => {
    try {
      const res = await client.get('/user/profile');
      setUser(res.data);
    } catch (err) {
      console.error('Failed to fetch profile:', err);
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const res = await client.post('/auth/login', { email, password });
    setToken(res.data.token);
    setUser(res.data.user);
    return res.data;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  const register = async (userData) => {
    const res = await client.post('/auth/register', userData);
    return res.data;
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, register, socket, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
