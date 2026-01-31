import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { User, UserRole, AuthState, AuthContextType, LoginCredentials, RegisterData } from '@/types/auth';
import { generateId } from '@/lib/timeUtils';

// Sample users data
const sampleUsers: User[] = [
  {
    id: 'admin-1',
    email: 'admin@taskflow.com',
    name: 'Admin User',
    role: 'admin',
    department: 'Management',
    position: 'System Administrator',
    hourlyRate: 0,
    isActive: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  },
  {
    id: 'emp-1',
    email: 'john.doe@taskflow.com',
    name: 'John Doe',
    role: 'employee',
    department: 'Development',
    position: 'Frontend Developer',
    hourlyRate: 50,
    isActive: true,
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
  },
  {
    id: 'emp-2',
    email: 'jane.smith@taskflow.com',
    name: 'Jane Smith',
    role: 'employee',
    department: 'Design',
    position: 'UI/UX Designer',
    hourlyRate: 45,
    isActive: true,
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date('2024-01-20'),
  },
];

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
  });

  const [users, setUsers] = useState<User[]>(sampleUsers);

  // Check for existing session on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('taskflow_user');
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        setState({
          user,
          isAuthenticated: true,
          isLoading: false,
        });
      } catch (error) {
        console.error('Failed to parse saved user:', error);
        localStorage.removeItem('taskflow_user');
        setState(prev => ({ ...prev, isLoading: false }));
      }
    } else {
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    setState(prev => ({ ...prev, isLoading: true }));
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const user = users.find(
      u => u.email === credentials.email && u.isActive
    );

    if (!user) {
      setState(prev => ({ ...prev, isLoading: false }));
      throw new Error('Invalid credentials or user not found');
    }

    // In a real app, you'd verify the password here
    // For demo purposes, we'll accept any password that matches the email domain
    
    const userToSave = { ...user, updatedAt: new Date() };
    localStorage.setItem('taskflow_user', JSON.stringify(userToSave));
    
    setState({
      user: userToSave,
      isAuthenticated: true,
      isLoading: false,
    });
  }, [users]);

  const logout = useCallback(() => {
    localStorage.removeItem('taskflow_user');
    setState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
    });
  }, []);

  const register = useCallback(async (data: RegisterData) => {
    setState(prev => ({ ...prev, isLoading: true }));
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Check if user already exists
    const existingUser = users.find(u => u.email === data.email);
    if (existingUser) {
      setState(prev => ({ ...prev, isLoading: false }));
      throw new Error('User with this email already exists');
    }

    const newUser: User = {
      id: generateId(),
      email: data.email,
      name: data.name,
      role: data.role || 'employee',
      department: data.department,
      position: data.position,
      hourlyRate: data.hourlyRate,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    setUsers(prev => [...prev, newUser]);
    setState(prev => ({ ...prev, isLoading: false }));
  }, [users]);

  const updateUser = useCallback((id: string, updates: Partial<User>) => {
    setUsers(prev => prev.map(user => 
      user.id === id 
        ? { ...user, ...updates, updatedAt: new Date() }
        : user
    ));

    // Update current user if it's the same
    if (state.user && state.user.id === id) {
      const updatedUser = { ...state.user, ...updates, updatedAt: new Date() };
      setState(prev => ({ ...prev, user: updatedUser }));
      localStorage.setItem('taskflow_user', JSON.stringify(updatedUser));
    }
  }, [state.user]);

  const deleteUser = useCallback((id: string) => {
    setUsers(prev => prev.map(user => 
      user.id === id 
        ? { ...user, isActive: false, updatedAt: new Date() }
        : user
    ));

    // Logout if deleting current user
    if (state.user && state.user.id === id) {
      logout();
    }
  }, [state.user, logout]);

  const getAllUsers = useCallback(() => {
    return users.filter(user => user.isActive);
  }, [users]);

  const getUserById = useCallback((id: string) => {
    return users.find(user => user.id === id && user.isActive);
  }, [users]);

  const value: AuthContextType = {
    ...state,
    login,
    logout,
    register,
    updateUser,
    deleteUser,
    getAllUsers,
    getUserById,
  };

  return (
    <AuthContext.Provider value={value}>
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

// Permission checking helper
export function usePermissions() {
  const { user } = useAuth();
  
  const hasPermission = useCallback((resource: string, action: string): boolean => {
    if (!user) return false;
    
    const userRole = user.role;
    const permissions = userRole === 'admin' 
      ? [
          { resource: 'tasks', actions: ['create', 'read', 'update', 'delete'] },
          { resource: 'time_entries', actions: ['create', 'read', 'update', 'delete'] },
          { resource: 'reports', actions: ['read', 'create'] },
          { resource: 'users', actions: ['create', 'read', 'update', 'delete'] },
          { resource: 'projects', actions: ['create', 'read', 'update', 'delete'] },
          { resource: 'system_settings', actions: ['read', 'update'] },
          { resource: 'audit_logs', actions: ['read'] },
          { resource: 'own_profile', actions: ['read', 'update'] },
        ]
      : [
          { resource: 'own_tasks', actions: ['create', 'read', 'update', 'delete'] },
          { resource: 'own_time_entries', actions: ['create', 'read', 'update', 'delete'] },
          { resource: 'own_reports', actions: ['read'] },
          { resource: 'own_profile', actions: ['read', 'update'] },
        ];

    // Check for direct permission match
    const permission = permissions.find(p => p.resource === resource);
    if (permission && permission.actions.includes(action as any)) {
      return true;
    }

    // Check for "own_" permissions (employees can only access their own data)
    if (userRole === 'employee' && resource.startsWith('own_')) {
      const baseResource = resource.replace('own_', '');
      const ownPermission = permissions.find(p => p.resource === resource);
      return ownPermission?.actions.includes(action as any) || false;
    }

    return false;
  }, [user]);

  const isAdmin = user?.role === 'admin';
  const isEmployee = user?.role === 'employee';

  return {
    hasPermission,
    isAdmin,
    isEmployee,
    user,
  };
}
