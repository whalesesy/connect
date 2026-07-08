import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api, { setAuthToken } from '../services/api';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check if token exists in storage on app launch
  useEffect(() => {
    const loadStoredAuth = async () => {
      try {
        const storedToken = await AsyncStorage.getItem('auth_token');
        const storedUser = await AsyncStorage.getItem('auth_user');

        if (storedToken && storedUser) {
          const parsedUser = JSON.parse(storedUser);
          setToken(storedToken);
          setUser(parsedUser);
          setAuthToken(storedToken);
          
          // Verify with backend in the background to ensure session freshness
          api.get('/auth/me')
            .then(res => {
              setUser(res.data);
              AsyncStorage.setItem('auth_user', JSON.stringify(res.data));
            })
            .catch(err => {
              console.log('[AuthContext] Background token verification failed:', err.message);
              // If token expired, clear it
              if (err.response && err.response.status === 401) {
                logout();
              }
            });
        }
      } catch (e) {
        console.error('[AuthContext] Failed to load stored auth session:', e);
      } finally {
        setIsLoading(false);
      }
    };

    loadStoredAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      const { token, user: userData } = res.data;

      await AsyncStorage.setItem('auth_token', token);
      await AsyncStorage.setItem('auth_user', JSON.stringify(userData));

      setToken(token);
      setUser(userData);
      setAuthToken(token);
      return { success: true };
    } catch (err) {
      console.error('[AuthContext] Login error:', err.response?.data || err.message);
      return {
        success: false,
        message: err.response?.data?.message || 'Login failed. Please check credentials.'
      };
    }
  };

  const register = async (formData) => {
    try {
      // Must use FormData since registration involves uploading profile documents/CVs
      const res = await api.post('/auth/register', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      const { token, user: userData } = res.data;

      await AsyncStorage.setItem('auth_token', token);
      await AsyncStorage.setItem('auth_user', JSON.stringify(userData));

      setToken(token);
      setUser(userData);
      setAuthToken(token);
      return { success: true };
    } catch (err) {
      console.error('[AuthContext] Registration error:', err.response?.data || err.message);
      return {
        success: false,
        message: err.response?.data?.message || 'Registration failed.'
      };
    }
  };

  const updateProfile = async (formData) => {
    try {
      const res = await api.put('/users/profile', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      const updatedUser = res.data;
      await AsyncStorage.setItem('auth_user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      return { success: true, user: updatedUser };
    } catch (err) {
      console.error('[AuthContext] Profile update error:', err.response?.data || err.message);
      return {
        success: false,
        message: err.response?.data?.message || 'Failed to update profile.'
      };
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('auth_token');
      await AsyncStorage.removeItem('auth_user');
      setToken(null);
      setUser(null);
      setAuthToken(null);
    } catch (e) {
      console.error('[AuthContext] Logout storage clearing error:', e);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, register, updateProfile, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
