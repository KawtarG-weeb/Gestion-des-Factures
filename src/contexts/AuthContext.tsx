import React, { createContext, useContext, useState, ReactNode } from 'react';
import { User, UserRole } from '../types';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string, role: UserRole) => Promise<void>;
  logout: () => void;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(() => {
    // Auto-login pour le développement
    return {
      id: 'user1',
      email: 'user@example.com',
      nom: 'Jean Dupont',
      role: 'USER',
    };
  });

  const login = async (email: string, password: string, role: UserRole) => {
    // TODO: Replace with Firebase Authentication
    // Simulation de connexion
    await new Promise((resolve) => setTimeout(resolve, 500));

    setUser({
      id: role === 'ADMIN' ? 'admin1' : 'user1',
      email,
      nom: role === 'ADMIN' ? 'Admin Principal' : 'Jean Dupont',
      role,
    });
  };

  const logout = () => {
    // TODO: Replace with Firebase signOut
    setUser(null);
  };

  const isAdmin = user?.role === 'ADMIN';

  return (
    <AuthContext.Provider value={{ user, login, logout, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
