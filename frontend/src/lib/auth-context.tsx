import React, { createContext, useContext, useState, useEffect } from 'react';

type Role = 'resident' | 'guard' | 'admin' | null;

interface UserData {
  name: string;
  flatNumber?: string;
  residentId?: string;
}

interface AuthContextType {
  role: Role;
  user: UserData | null;
  login: (role: Role, user: UserData) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<Role>(null);
  const [user, setUser] = useState<UserData | null>(null);

  useEffect(() => {
    const storedRole = localStorage.getItem('smart_society_role') as Role;
    const storedUser = localStorage.getItem('smart_society_user');
    
    if (storedRole && storedUser) {
      setRole(storedRole);
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const login = (newRole: Role, newUser: UserData) => {
    setRole(newRole);
    setUser(newUser);
    localStorage.setItem('smart_society_role', newRole || '');
    localStorage.setItem('smart_society_user', JSON.stringify(newUser));
  };

  const logout = () => {
    setRole(null);
    setUser(null);
    localStorage.removeItem('smart_society_role');
    localStorage.removeItem('smart_society_user');
  };

  return (
    <AuthContext.Provider value={{ role, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
