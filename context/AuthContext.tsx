import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Member, AuthContextType } from '../types';
import { dummyMembers } from '../utils/dummyData';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<Member | null>(null);
  const [loading, setLoading] = useState(true);
  const [members] = useLocalStorage<Member[]>('members', dummyMembers);

  useEffect(() => {
    try {
      const memberId = sessionStorage.getItem('currentUserId');
      if (memberId) {
        const user = members.find(m => m.id === memberId);
        if (user) {
          setCurrentUser(user);
        }
      }
    } catch (error) {
      console.error("Could not parse user from session storage", error);
    } finally {
        setLoading(false);
    }
  }, [members]);

  const login = (memberId: string) => {
    const user = members.find(m => m.id === memberId);
    if (user) {
      setCurrentUser(user);
      sessionStorage.setItem('currentUserId', user.id);
    } else {
        console.error("Login failed: member not found");
    }
  };

  const logout = () => {
    setCurrentUser(null);
    sessionStorage.removeItem('currentUserId');
  };

  const value = {
    currentUser,
    login,
    logout,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};