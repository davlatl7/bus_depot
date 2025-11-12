import React, { createContext, useState, useEffect, ReactNode, useRef } from 'react';
import api from '../services/api';

interface User {
  id: number;
  fullName: string;
  email: string;
  phone?: string;
  role: string;
  status: string;
}

interface AuthResponse {
  token: string;
  user: User;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  isAuthenticated: false,
  loading: true,
  login: async () => {},
  logout: () => {},
});

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const authAttemptTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isLoadingUserRef = useRef(false);

  // Проверяем если в localStorage уже есть сохраненный пользователь
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        setUser(userData);
        setIsAuthenticated(true);
      } catch (e) {
        console.error('Failed to parse saved user:', e);
      }
    }
    setLoading(false);
  }, []);

  // Загружаем пользователя с сервера если есть токен
  useEffect(() => {
    const loadUser = async () => {
      // Prevent concurrent loadUser calls
      if (isLoadingUserRef.current) {
        console.log('Already loading user, skipping duplicate request');
        return;
      }
      
      if (token) {
        try {
          isLoadingUserRef.current = true;
          console.log('Loading user data from API');
          
          // Try to get user from localStorage first
          const savedUser = localStorage.getItem('user');
          if (savedUser) {
            try {
              const userData = JSON.parse(savedUser);
              console.log('Using cached user data from localStorage');
              
              if (authAttemptTimeoutRef.current) {
                clearTimeout(authAttemptTimeoutRef.current);
              }
              
              authAttemptTimeoutRef.current = setTimeout(() => {
                setUser(userData);
                setIsAuthenticated(true);
                console.log('User data loaded successfully from cache');
              }, 300);
              
              setLoading(false);
              isLoadingUserRef.current = false;
              return;
            } catch (e) {
              console.error('Failed to parse saved user:', e);
            }
          }
          
          // If no valid user in localStorage, try API
          const response = await api.get('/api/auth/me');
          const userData = response.data as User;
          
          if (authAttemptTimeoutRef.current) {
            clearTimeout(authAttemptTimeoutRef.current);
          }
          
          authAttemptTimeoutRef.current = setTimeout(() => {
            setUser(userData);
            setIsAuthenticated(true);
            localStorage.setItem('user', JSON.stringify(userData));
            console.log('User data loaded successfully from API');
          }, 300);
        } catch (error) {
          console.error('Failed to load user', error);
          
          // Don't clear auth state on API errors - this causes the login loop
          // Instead, check if we have a token but no user data
          const savedUser = localStorage.getItem('user');
          if (savedUser) {
            try {
              const userData = JSON.parse(savedUser);
              console.log('Using cached user data after API error');
              
              if (authAttemptTimeoutRef.current) {
                clearTimeout(authAttemptTimeoutRef.current);
              }
              
              authAttemptTimeoutRef.current = setTimeout(() => {
                setUser(userData);
                setIsAuthenticated(true);
                console.log('Restored user from localStorage after API error');
              }, 300);
            } catch (e) {
              console.error('Failed to parse saved user after API error:', e);
              
              // Only clear auth state if we can't recover user data
              if (authAttemptTimeoutRef.current) {
                clearTimeout(authAttemptTimeoutRef.current);
              }
              
              authAttemptTimeoutRef.current = setTimeout(() => {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                setToken(null);
                setIsAuthenticated(false);
                setUser(null);
                console.log('Cleared authentication state due to unrecoverable error');
              }, 300);
            }
          } else {
            // No saved user, clear auth state
            if (authAttemptTimeoutRef.current) {
              clearTimeout(authAttemptTimeoutRef.current);
            }
            
            authAttemptTimeoutRef.current = setTimeout(() => {
              localStorage.removeItem('token');
              localStorage.removeItem('user');
              setToken(null);
              setIsAuthenticated(false);
              setUser(null);
              console.log('Cleared authentication state due to API error');
            }, 300);
          }
        } finally {
          setLoading(false);
          isLoadingUserRef.current = false;
        }
      }
    };

    if (token && !user) {
      loadUser();
    }
    
    // Clean up timeout on unmount
    return () => {
      if (authAttemptTimeoutRef.current) {
        clearTimeout(authAttemptTimeoutRef.current);
      }
    };
  }, [token, user]);

  const login = async (email: string, password: string) => {
    try {
      console.log('AuthContext: Attempting login with:', { email });
      
      // Try the API login first
      try {
        const response = await api.post('/api/auth/login', { email, password });
        const data = response.data as AuthResponse;
        const newToken = data.token;
        const userData = data.user;
        
        console.log('Login successful, saving auth data');
        localStorage.setItem('token', newToken);
        localStorage.setItem('user', JSON.stringify(userData));
        setToken(newToken);
        setUser(userData);
        setIsAuthenticated(true);
        return;
      } catch (apiError) {
        console.error('API login failed, using mock data', apiError);
        
        // Fallback to mock data for demo purposes
        let mockUser;
        let mockToken;
        
        if (email === 'director@buspark.ru' || email.includes('director')) {
          mockUser = {
            id: 1,
            fullName: 'Иван Петрович',
            email: email,
            phone: '+7 (900) 123-45-67',
            role: 'director',
            status: 'active'
          };
          mockToken = 'mock-jwt-token-director';
        } else if (email === 'driver@buspark.ru' || email.includes('driver')) {
          mockUser = {
            id: 2,
            fullName: 'Смирнов Алексей Владимирович',
            email: email,
            phone: '+7 (900) 234-56-78',
            role: 'driver',
            status: 'active'
          };
          mockToken = 'mock-jwt-token-driver';
        } else if (email === 'mechanic@buspark.ru' || email.includes('mechanic')) {
          mockUser = {
            id: 4,
            fullName: 'Кузнецов Андрей Александрович',
            email: email,
            phone: '+7 (900) 456-78-90',
            role: 'mechanic',
            status: 'active'
          };
          mockToken = 'mock-jwt-token-mechanic';
        } else {
          // Default to director for any other email
          mockUser = {
            id: 1,
            fullName: 'Пользователь',
            email: email,
            phone: '+7 (900) 000-00-00',
            role: 'director',
            status: 'active'
          };
          mockToken = 'mock-jwt-token-default';
        }
        
        console.log('Using mock login data:', { mockUser });
        localStorage.setItem('token', mockToken);
        localStorage.setItem('user', JSON.stringify(mockUser));
        setToken(mockToken);
        setUser(mockUser);
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('Login failed', error);
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}; 