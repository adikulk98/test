import React, { createContext, useContext, useState, useEffect } from 'react';
import { tokenManager } from '../utils/tokenManager';
import apiService from '../api/apiService';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in on mount
    const checkAuth = async () => {
      const token = tokenManager.getToken();
      if (token && !tokenManager.isTokenExpired()) {
        setIsAuthenticated(true);
        // Fetch user info
        try {
          const userInfo = await apiService.getMyInfo();
          if (userInfo.success) {
            setUser(userInfo.employee_data);
          }
        } catch (error) {
          console.error('Error fetching user info:', error);
          tokenManager.removeToken();
          setIsAuthenticated(false);
        }
      } else {
        tokenManager.removeToken();
        setIsAuthenticated(false);
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (employee_id, password) => {
    try {
      const response = await apiService.login(employee_id, password);
      if (response.success) {
        tokenManager.setToken(response.access_token);
        tokenManager.setEmployeeId(response.employee_id);
        setIsAuthenticated(true);
        
        // Fetch user info after login
        const userInfo = await apiService.getMyInfo();
        if (userInfo.success) {
          setUser(userInfo.employee_data);
        }
        
        return { success: true };
      }
      return { success: false, message: response.message };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.detail || 'Login failed',
      };
    }
  };

  const logout = async () => {
    try {
      await apiService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      tokenManager.removeToken();
      setIsAuthenticated(false);
      setUser(null);
    }
  };

  const value = {
    isAuthenticated,
    user,
    loading,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
