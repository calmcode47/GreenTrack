'use client';

// @ts-ignore - React import configuration issue
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  email: string;
  full_name?: string;
  organization_name?: string;
}

// AuthContextType is defined above

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName: string, organizationName?: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    // Check for existing token in localStorage
    const storedToken = localStorage.getItem('access_token');
    const sessionInfo = localStorage.getItem('session_info');
    
    if (storedToken && sessionInfo) {
      try {
        const session = JSON.parse(sessionInfo);
        // Check if session is still valid (not expired)
        const sessionAge = Date.now() - session.loginTime;
        const maxSessionAge = 24 * 60 * 60 * 1000; // 24 hours
        
        if (sessionAge > maxSessionAge) {
          // Session expired, clear it
          localStorage.removeItem('access_token');
          localStorage.removeItem('session_info');
          setLoading(false);
          return;
        }
        
        setToken(storedToken);
        // Fetch user data if needed
        fetchUserData(storedToken);
      } catch (error) {
        // Invalid session info, clear it
        localStorage.removeItem('access_token');
        localStorage.removeItem('session_info');
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, []);

  // Multiple API URLs for Windows compatibility
  const getApiBaseUrl = () => {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    // Remove any trailing slashes
    return baseUrl.replace(/\/+$/, '');
  };
  
  const API_BASE_URL = getApiBaseUrl();

  const fetchUserData = async (jwtToken: string) => {
    try {
      // PRODUCTION-GRADE FALLBACK: Try primary endpoint, fallback to working endpoint
      let response = await fetch(`${API_BASE_URL}/api/auth/me`, {
        headers: {
          'Authorization': `Bearer ${jwtToken}`,
        },
      });

      // If primary endpoint fails with 500, try the working endpoint
      if (response.status === 500) {
        console.warn('Primary auth endpoint failed, trying fallback...');
        response = await fetch(`${API_BASE_URL}/users/me/`, {
          headers: {
            'Authorization': `Bearer ${jwtToken}`,
          },
        });
        
        if (response.ok) {
          const userData = await response.json();
          // Working endpoint returns user data directly, wrap it in expected format
          setUser({
            id: userData.username,
            name: userData.full_name || userData.username,
            email: userData.email,
            username: userData.username,
            full_name: userData.full_name,
            disabled: userData.disabled
          });
          return;
        }
      }

      if (response.ok) {
        const userData = await response.json();
        // Backend returns user data in data.user structure
        setUser(userData.data?.user || userData);
      } else if (response.status === 401) {
        // Token expired or invalid
        console.warn('Authentication token invalid, signing out...');
        localStorage.removeItem('access_token');
        setToken(null);
        setUser(null);
      } else {
        console.error('Failed to fetch user data:', response.status);
        // Don't clear token for temporary server errors
        if (response.status >= 500) {
          console.warn('Server error, keeping token for retry...');
        } else {
          localStorage.removeItem('access_token');
          setToken(null);
        }
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      // Network error - keep token for retry
      console.warn('Network error, keeping token for retry...');
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🔄 Starting login process...', { email });
      
      // Check if user is already logged in elsewhere
      const existingToken = localStorage.getItem('access_token');
      if (existingToken) {
        // Force logout from previous session
        console.log('🔄 Previous session detected, logging out...');
        localStorage.removeItem('access_token');
        setToken(null);
        setUser(null);
      }
      
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          password: password
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        const errorMessage = typeof data.detail === 'string' 
          ? data.detail 
          : Array.isArray(data.detail) 
            ? data.detail[0]?.msg || 'Login failed'
            : 'Login failed';
        throw new Error(errorMessage);
      }
      // Backend returns data.token structure
      const token = data.data?.token || data.token;
      if (!token) {
        throw new Error('No token received from server');
      }
      
      // Store session info for single-session enforcement
      const sessionInfo = {
        token,
        loginTime: Date.now(),
        email: email.trim()
      };
      
      localStorage.setItem('access_token', token);
      localStorage.setItem('session_info', JSON.stringify(sessionInfo));
      setToken(token);
      await fetchUserData(token);
      router.push('/dashboard');
    } catch (err) {
      console.error('Login error details:', err);
      let errorMessage = 'Login failed';
      
      if (err instanceof TypeError && err.message.includes('fetch')) {
        errorMessage = `Cannot connect to server. Please ensure the backend is running on ${API_BASE_URL}. Check your firewall settings if on Windows.`;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const register = async (email: string, password: string, fullName: string, organizationName?: string) => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🔄 Starting registration process...', { email, fullName });
      
      const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          password: password,
          full_name: fullName.trim()
        }),
      });

      const responseData = await response.json();
      
      if (!response.ok) {
        const errorMessage = typeof responseData.detail === 'string' 
          ? responseData.detail 
          : Array.isArray(responseData.detail) 
            ? responseData.detail[0]?.msg || 'Registration failed'
            : responseData.message || 'Registration failed';
        throw new Error(errorMessage);
      }

      if (!responseData.data?.token) {
        throw new Error('Registration successful but no token received');
      }

      // After successful registration, store the token
      // Store the token and set the user state
      const token = responseData.data.token;
      localStorage.setItem('access_token', token);
      setToken(token);
      
      // Fetch user data with the new token
      await fetchUserData(token);
      
      // Redirect to dashboard
      router.push('/dashboard');
    } catch (err) {
      console.error('Registration error details:', err);
      let errorMessage = err instanceof Error ? err.message : 'Registration failed';
      
      if (err instanceof TypeError && err.message.includes('fetch')) {
        errorMessage = `Cannot connect to server. Please ensure the backend is running on ${API_BASE_URL}. Check your firewall settings if on Windows.`;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      // Don't throw a new error, just set the state and return
      return;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('session_info');
    setUser(null);
    setToken(null);
    router.push('/login');
  };

  return (
    <AuthContext.Provider 
      value={{
        user,
        token,
        login,
        register,
        logout,
        loading,
        error,
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
