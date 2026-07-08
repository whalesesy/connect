import React, { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';
import { BASE_URL } from '../services/api';

const SocketContext = createContext({});

export const SocketProvider = ({ children }) => {
  const { token } = useAuth();
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!token) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      return;
    }

    // Convert API URL (e.g. http://192.168.100.10:5000/api/v1) to Socket Host (http://192.168.100.10:5000)
    const socketHost = BASE_URL.replace('/api/v1', '');
    
    console.log('[SocketContext] Connecting to WebSocket host:', socketHost);
    
    const socketInstance = io(socketHost, {
      auth: { token }
    });

    socketInstance.on('connect', () => {
      console.log('[SocketContext] Connected to server via SocketID:', socketInstance.id);
    });

    socketInstance.on('connect_error', (err) => {
      console.warn('[SocketContext] Connection error:', err.message);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, [token]);

  return (
    <SocketContext.Provider value={{ socket }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
