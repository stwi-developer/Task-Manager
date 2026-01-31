export type UserRole = 'employee' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  department?: string;
  position?: string;
  hourlyRate?: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  role?: UserRole;
  department?: string;
  position?: string;
  hourlyRate?: number;
}

export interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  register: (data: RegisterData) => Promise<void>;
  updateUser: (id: string, updates: Partial<User>) => void;
  deleteUser: (id: string) => void;
  getAllUsers: () => User[];
  getUserById: (id: string) => User | undefined;
}

export interface Permission {
  resource: string;
  actions: ('create' | 'read' | 'update' | 'delete')[];
}

export interface RolePermissions {
  employee: Permission[];
  admin: Permission[];
}

export const ROLE_PERMISSIONS: RolePermissions = {
  employee: [
    { resource: 'own_tasks', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'own_time_entries', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'own_reports', actions: ['read'] },
    { resource: 'own_profile', actions: ['read', 'update'] },
  ],
  admin: [
    { resource: 'tasks', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'time_entries', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'reports', actions: ['read', 'create'] },
    { resource: 'users', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'projects', actions: ['create', 'read', 'update', 'delete'] },
    { resource: 'system_settings', actions: ['read', 'update'] },
    { resource: 'audit_logs', actions: ['read'] },
    { resource: 'own_profile', actions: ['read', 'update'] },
  ],
};
