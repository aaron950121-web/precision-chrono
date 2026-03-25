import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { UserProfile } from '../types';

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  login: (pin: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkUser = async () => {
      const storedUserId = localStorage.getItem('precision_chrono_user');
      if (storedUserId) {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', storedUserId)
          .single();
        
        if (data && !error) {
          setUser(data);
        } else {
          localStorage.removeItem('precision_chrono_user');
        }
      }
      setIsLoading(false);
    };
    checkUser();
  }, []);

  const login = async (pin: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('pin', pin)
        .single();
        
      if (error || !data) {
        return false;
      }
      
      setUser(data);
      localStorage.setItem('precision_chrono_user', data.id);
      return true;
    } catch (e) {
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('precision_chrono_user');
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout, isLoading }}>
      {children}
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
