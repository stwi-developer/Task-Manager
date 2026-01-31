import { ReactNode } from 'react';
import { usePermissions } from '@/context/AuthContext';

interface RoleBasedAccessProps {
  children: ReactNode;
  resource: string;
  action: string;
  fallback?: ReactNode;
}

export function RoleBasedAccess({ 
  children, 
  resource, 
  action, 
  fallback = null 
}: RoleBasedAccessProps) {
  const { hasPermission } = usePermissions();

  if (!hasPermission(resource, action)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

interface AdminOnlyProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export function AdminOnly({ children, fallback = null }: AdminOnlyProps) {
  const { isAdmin } = usePermissions();

  if (!isAdmin) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

interface EmployeeOnlyProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export function EmployeeOnly({ children, fallback = null }: EmployeeOnlyProps) {
  const { isEmployee } = usePermissions();

  if (!isEmployee) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
