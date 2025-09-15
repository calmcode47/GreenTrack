import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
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
    if (storedToken) {
      setToken(storedToken);
      // Fetch user data if needed
      fetchUserData(storedToken);
    } else {
      setLoading(false);
    }
  }, []);

  // Multiple API URLs for Windows compatibility
  const getApiBaseUrl = () => {
    if (process.env.NEXT_PUBLIC_API_URL) {
      return process.env.NEXT_PUBLIC_API_URL;
    }
    // Fallback URLs for Windows compatibility
    const possibleUrls = [
      'http://localhost:8000',
      'http://127.0.0.1:8000',
      'http://0.0.0.0:8000'
    ];
    return possibleUrls[0]; // Default to localhost
  };
  
  const API_BASE_URL = getApiBaseUrl();

  const fetchUserData = async (jwtToken: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/users/me/`, {
        headers: {
          'Authorization': `Bearer ${jwtToken}`,
        },
      });

      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
      } else {
        // If token is invalid, clear it
        localStorage.removeItem('access_token');
        setToken(null);
      }
    } catch (err) {
      console.error('Failed to fetch user data:', err);
      // For Windows users, provide more helpful error info
      if (err instanceof TypeError && err.message.includes('fetch')) {
        console.error('Network error - Backend may not be running or accessible');
        console.error('Please check if backend server is running on:', API_BASE_URL);
      }
      localStorage.removeItem('access_token');
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const formData = new URLSearchParams();
      formData.append('username', email);
      formData.append('password', password);
      formData.append('grant_type', 'password');

      const response = await fetch(`${API_BASE_URL}/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData.toString(),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Login failed');
      }

      const data = await response.json();
      localStorage.setItem('access_token', data.access_token);
      setToken(data.access_token);
      await fetchUserData(data.access_token);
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
      const userData: {
        email: string;
        password: string;
        full_name: string;
        organization_name?: string;
      } = {
        email,
        password,
        full_name: fullName,
      };
      
      // Add organization name if provided
      if (organizationName) {
        userData.organization_name = organizationName;
      }
      
      const response = await fetch(`${API_BASE_URL}/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Registration failed');
      }

      // After successful registration, automatically log the user in
      console.log('Registration successful, attempting auto-login...');
      await login(email, password);
      console.log('Auto-login successful, user should be redirected to dashboard');
    } catch (err) {
      console.error('Registration error details:', err);
      let errorMessage = 'Registration failed';
      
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

  const logout = () => {
    localStorage.removeItem('access_token');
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
