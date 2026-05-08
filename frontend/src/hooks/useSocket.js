import { useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';

export const useSocket = (events) => {
  const { socket } = useAuth();

  useEffect(() => {
    if (!socket) return;

    // Register event listeners
    Object.entries(events).forEach(([event, handler]) => {
      socket.on(event, handler);
    });

    // Cleanup listeners
    return () => {
      Object.entries(events).forEach(([event, handler]) => {
        socket.off(event, handler);
      });
    };
  }, [socket, events]);

  const emit = useCallback((event, data) => {
    if (socket) {
      socket.emit(event, data);
    }
  }, [socket]);

  return { emit, isConnected: !!socket };
};
