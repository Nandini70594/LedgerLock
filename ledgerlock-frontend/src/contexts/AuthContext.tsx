import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Role } from '@/types';
import { useNavigate, useLocation } from 'react-router-dom';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>; // REMOVED role param
  signup: (data: SignupData) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
  role: string | null; // ADDED
}

interface SignupData {
  name: string;
  email: string;
  password: string;
  role: Role;
  securityQuestions: { questionId: string; answer: string }[];
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

const API_BASE = 'http://localhost:5000/api';

const roleMap: Record<string, string> = {
  'LAWYER': 'officer',
  'ADMIN': 'admin', 
  'VIEWER': 'investigator'
};

// ✅ FIXED: Role-based dashboard paths
const getRoleBasedDashboard = (backendRole: string): string => {
  switch (backendRole?.toLowerCase()) {
    case 'admin': return '/admin/dashboard';
    case 'officer': 
    case 'lawyer': return '/lawyer/dashboard';
    case 'investigator':
    case 'viewer': return '/viewer/dashboard';
    default: return '/lawyer/dashboard';
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const storedToken = localStorage.getItem('ledgerlock_token');
    const storedUser = localStorage.getItem('ledgerlock_user');

    if (storedToken && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setToken(storedToken);
        setUser(parsedUser);
      } catch {
        localStorage.removeItem('ledgerlock_token');
        localStorage.removeItem('ledgerlock_user');
      }
    }
    setIsLoading(false);
  }, []);

  // ✅ NEW: Auto-redirect to correct dashboard based on role
  useEffect(() => {
    if (user && token && location.pathname) {
      const correctPath = getRoleBasedDashboard(user.role);
      const currentPath = location.pathname;

      // Redirect if wrong dashboard
      if (currentPath.includes('/lawyer') && user.role !== 'officer' && user.role !== 'lawyer') {
        navigate(correctPath, { replace: true });
      } else if (currentPath.includes('/admin') && user.role !== 'admin') {
        navigate(correctPath, { replace: true });
      } else if (currentPath.includes('/viewer') && user.role !== 'investigator') {
        navigate(correctPath, { replace: true });
      }
    }
  }, [user, token, location.pathname, navigate]);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Login failed');
      }

      const { user: backendUser, accessToken } = json.data;

      localStorage.setItem('ledgerlock_token', accessToken);
      localStorage.setItem('ledgerlock_user', JSON.stringify(backendUser));

      setToken(accessToken);
      setUser(backendUser);

      // ✅ Use backend role, not frontend role
      navigate(getRoleBasedDashboard(backendUser.role));
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (data: SignupData) => {
    setIsLoading(true);
    try {
      const backendRole = roleMap[data.role] || 'officer';

      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          password: data.password,
          role: backendRole,
          badgeNumber: `B${Date.now().toString().slice(-4)}`,
          department: 'General',
          walletAddress: '',
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Signup failed');
      }

      const { user: backendUser, accessToken } = json.data;

      localStorage.setItem('ledgerlock_token', accessToken);
      localStorage.setItem('ledgerlock_user', JSON.stringify(backendUser));

      setToken(accessToken);
      setUser(backendUser);

      navigate(getRoleBasedDashboard(backendUser.role));
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('ledgerlock_token');
    localStorage.removeItem('ledgerlock_user');
    setToken(null);
    setUser(null);
    navigate('/login');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        login,
        signup,
        logout,
        isLoading,
        role: user?.role || null, // ✅ EXPOSED role
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};



// src/contexts/AuthContext.tsx
// src/contexts/AuthContext.tsx
// import React, { createContext, useContext, useState, useEffect } from 'react';
// import { User, Role } from '@/types';
// import { useNavigate } from 'react-router-dom';
// import { getRoleBasedDashboard } from '@/lib/constants';

// interface AuthContextType {
//   user: User | null;
//   token: string | null;
//   isAuthenticated: boolean;
//   login: (email: string, password: string, role: Role) => Promise<void>;
//   signup: (data: SignupData) => Promise<void>;
//   logout: () => void;
//   isLoading: boolean;
// }

// interface SignupData {
//   name: string;
//   email: string;
//   password: string;
//   role: Role;
//   securityQuestions: { questionId: string; answer: string }[];
// }

// const AuthContext = createContext<AuthContextType | undefined>(undefined);

// export const useAuth = () => {
//   const context = useContext(AuthContext);
//   if (!context) {
//     throw new Error('useAuth must be used within AuthProvider');
//   }
//   return context;
// };

// const API_BASE = 'http://localhost:5000/api';

// // Map frontend roles to backend roles
// const roleMap: Record<string, string> = {
//   'LAWYER': 'officer',
//   'ADMIN': 'admin',
//   'VIEWER': 'investigator'
// };

// export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
//   const [user, setUser] = useState<User | null>(null);
//   const [token, setToken] = useState<string | null>(null);
//   const [isLoading, setIsLoading] = useState(true);
//   const navigate = useNavigate();

//   useEffect(() => {
//     const storedToken = localStorage.getItem('ledgerlock_token');
//     const storedUser = localStorage.getItem('ledgerlock_user');

//     if (storedToken && storedUser) {
//       try {
//         const parsedUser = JSON.parse(storedUser);
//         setToken(storedToken);
//         setUser(parsedUser);
//       } catch {
//         localStorage.removeItem('ledgerlock_token');
//         localStorage.removeItem('ledgerlock_user');
//       }
//     }
//     setIsLoading(false);
//   }, []);

//   const login = async (email: string, password: string, role: Role) => {
//     setIsLoading(true);
//     try {
//       const res = await fetch(`${API_BASE}/auth/login`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ email, password }),
//       });

//       const json = await res.json();
//       if (!res.ok || !json.success) {
//         throw new Error(json.message || 'Login failed');
//       }

//       const { user: backendUser, accessToken } = json.data;

//       localStorage.setItem('ledgerlock_token', accessToken);
//       localStorage.setItem('ledgerlock_user', JSON.stringify(backendUser));

//       setToken(accessToken);
//       setUser(backendUser);

//       navigate(getRoleBasedDashboard(role));
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // ✅ NOW CALLS REAL BACKEND
//   const signup = async (data: SignupData) => {
//     setIsLoading(true);
//     try {
//       // Map frontend role to backend role
//       const backendRole = roleMap[data.role] || 'officer';

//       const res = await fetch(`${API_BASE}/auth/register`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           name: data.name,
//           email: data.email,
//           password: data.password,
//           role: backendRole,
//           badgeNumber: `B${Date.now().toString().slice(-4)}`,
//           department: 'General',
//           walletAddress: '',
//         }),
//       });

//       const json = await res.json();
//       if (!res.ok || !json.success) {
//         throw new Error(json.message || 'Signup failed');
//       }

//       const { user: backendUser, accessToken } = json.data;

//       localStorage.setItem('ledgerlock_token', accessToken);
//       localStorage.setItem('ledgerlock_user', JSON.stringify(backendUser));

//       setToken(accessToken);
//       setUser(backendUser);

//       navigate(getRoleBasedDashboard(data.role));
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const logout = () => {
//     localStorage.removeItem('ledgerlock_token');
//     localStorage.removeItem('ledgerlock_user');
//     setToken(null);
//     setUser(null);
//     navigate('/login');
//   };

//   return (
//     <AuthContext.Provider
//       value={{
//         user,
//         token,
//         isAuthenticated: !!token && !!user,
//         login,
//         signup,
//         logout,
//         isLoading,
//       }}
//     >
//       {children}
//     </AuthContext.Provider>
//   );
// };
