// src/contexts/AuthContext.tsx
import React, { createContext, useState, useContext, useEffect, ReactNode, useMemo, useCallback } from 'react';
import { AuthUser, Role, JwtResponse, UserDto } from '../types/user.types'; // Import types
import apiClient from '../lib/axios'; // Import apiClient for potential use

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean; // To handle initial auth check
  login: (jwtResponse: JwtResponse) => void;
  logout: () => void;
  updateAuthUser: (updatedData: Partial<UserDto>) => void;
  isAuthenticated: () => boolean;
  hasRole: (role: Role) => boolean;
}

// Provide default values matching the interface
const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  isLoading: true, // Start loading initially
  login: () => {},
  logout: () => {},
  updateAuthUser: () => {},
  isAuthenticated: () => false,
  hasRole: () => false,
});

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true); // Loading state

  // Check for existing token on initial load
  useEffect(() => {
    setIsLoading(true);
    const storedToken = localStorage.getItem('authToken');
    const storedUser = localStorage.getItem('authUser');

    if (storedToken && storedUser) {
      try { 
        const parsedUser: AuthUser = JSON.parse(storedUser);

        // Simplified version without expiry check on load:
        setToken(storedToken);
        setUser(parsedUser);
        // Ensure axios instance has the token if it was initialized before this effect ran
        apiClient.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;

      } catch (error) {
        console.error("Failed to parse stored user data:", error);
        localStorage.removeItem('authToken');
        localStorage.removeItem('authUser');
      }
    }
    setIsLoading(false); // Finished loading/checking
  }, []);

  const login = useCallback((jwtResponse: JwtResponse) => {
    const { token: newToken, ...userData } = jwtResponse;
    const authUser: AuthUser = {
        id: userData.id,
        username: userData.username,
        email: userData.email,
        roles: userData.roles,
    };

    localStorage.setItem('authToken', newToken);
    localStorage.setItem('authUser', JSON.stringify(authUser));
    setToken(newToken);
    setUser(authUser);
    // Set token for subsequent requests in the current session
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
    console.log('User logged in:', authUser.username);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('authUser');
    setToken(null);
    setUser(null);
    // Remove token from axios defaults
    delete apiClient.defaults.headers.common['Authorization'];
    console.log('User logged out');
    // Optional: Redirect to login page using navigate from react-router-dom
    // navigate('/login'); // Need to get navigate from hook if used inside component
  }, []);

  const updateAuthUser = useCallback((updatedData: Partial<UserDto>) => {
    setUser(prevUser => {
        if (!prevUser) return null;
        const newUser = { ...prevUser, ...updatedData };
        localStorage.setItem('authUser', JSON.stringify(newUser));
        console.log('AuthContext user updated:', newUser.username);
        return newUser;
    });
}, []);

  const isAuthenticated = useCallback((): boolean => {
    // Check if user and token exist
    // Optional: Add token expiration check here as well for robustness
    return !!user && !!token;
  }, [user, token]);

  const hasRole = useCallback((role: Role): boolean => {
    return user?.roles?.includes(role) ?? false;
  }, [user]);

  // Use useMemo to prevent unnecessary re-renders of consumers
  const value = useMemo(() => ({
    user,
    token,
    isLoading,
    login,
    logout,
    updateAuthUser,
    isAuthenticated,
    hasRole,
  }), [user, token, isLoading, login, logout, updateAuthUser, isAuthenticated, hasRole]);

  return (
      <AuthContext.Provider value={value}>
          {children}
      </AuthContext.Provider>
  );
};

// Custom hook to easily use the AuthContext
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};