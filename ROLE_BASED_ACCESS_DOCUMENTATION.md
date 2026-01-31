# Role-Based Access Control (RBAC) Documentation

## Overview

This document describes the comprehensive role-based access control system implemented for the TaskFlow time tracking application. The system provides two primary roles: **Employee** and **Admin**, each with distinct permissions and features.

## Architecture

### Core Components

1. **Authentication Types** (`src/types/auth.ts`)
   - User interface with role definitions
   - Permission system
   - Role-based access control types

2. **Authentication Context** (`src/context/AuthContext.tsx`)
   - User authentication state management
   - Login/logout functionality
   - User management operations
   - Permission checking utilities

3. **Route Protection** (`src/components/auth/ProtectedRoute.tsx`)
   - Route-level access control
   - Role-based route restrictions
   - Authentication state checking

4. **Role-Based Components** (`src/components/auth/RoleBasedAccess.tsx`)
   - Component-level access control
   - Conditional rendering based on permissions
   - Admin/Employee wrapper components

## User Roles and Permissions

### Employee Role

**Base Features:**
- Personal dashboard with own time statistics
- Create and manage own tasks
- Start/stop timer for own tasks
- View own time logs and entries
- Generate personal reports
- Edit own profile information

**Permissions:**
- `own_tasks`: create, read, update, delete
- `own_time_entries`: create, read, update, delete
- `own_reports`: read
- `own_profile`: read, update

### Admin Role

**Employee Features + Additional:**
- User management (add, edit, delete users)
- Team overview and analytics
- Advanced reports with team metrics
- Project management
- System settings
- Audit logs access

**Permissions:**
- `tasks`: create, read, update, delete
- `time_entries`: create, read, update, delete
- `reports`: read, create
- `users`: create, read, update, delete
- `projects`: create, read, update, delete
- `system_settings`: read, update
- `audit_logs`: read
- `own_profile`: read, update

## Implementation Details

### Authentication Flow

1. **Login Process**
   - User enters credentials
   - System validates against user database
   - JWT token/session created
   - User state updated in context
   - Redirect to appropriate dashboard

2. **Route Protection**
   - Each protected route wrapped in `ProtectedRoute`
   - Authentication state checked before rendering
   - Role validation for admin-only routes
   - Redirect to login if not authenticated

3. **Data Filtering**
   - Employees see only their own data
   - Admins see all team data
   - Context-level filtering for tasks and time entries
   - Role-based API calls (when backend implemented)

### Key Files and Their Functions

#### `src/types/auth.ts`
```typescript
// Defines user roles and permissions
export type UserRole = 'employee' | 'admin';
export interface User { ... }
export interface AuthContextType { ... }
export const ROLE_PERMISSIONS: RolePermissions = { ... }
```

#### `src/context/AuthContext.tsx`
```typescript
// Authentication state management
export function AuthProvider({ children }: { children: ReactNode }) { ... }
export function useAuth() { ... }
export function usePermissions() { ... }
```

#### `src/components/auth/ProtectedRoute.tsx`
```typescript
// Route protection wrapper
export function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) { ... }
```

#### `src/components/auth/RoleBasedAccess.tsx`
```typescript
// Component-level access control
export function RoleBasedAccess({ children, resource, action, fallback }: RoleBasedAccessProps) { ... }
export function AdminOnly({ children, fallback }: AdminOnlyProps) { ... }
export function EmployeeOnly({ children, fallback }: EmployeeOnlyProps) { ... }
```

## Features by Role

### Employee Features

1. **Personal Dashboard**
   - Today's time tracking
   - Weekly statistics
   - Task progress overview
   - Recent activity

2. **Task Management**
   - Create, edit, delete own tasks
   - Update task status
   - Assign projects to tasks
   - Track task progress

3. **Time Tracking**
   - Start/stop timer
   - Manual time entry
   - Edit time entries
   - View time history

4. **Reports**
   - Personal time reports
   - Productivity analytics
   - Export personal data

### Admin Features

1. **User Management** (`/users`)
   - Add new users
   - Edit user profiles
   - Deactivate users
   - Manage user roles
   - View user statistics

2. **Team Reports** (`/reports`)
   - Team performance analytics
   - User productivity comparison
   - Project time distribution
   - Billable vs non-billable hours
   - Export team data
   - Advanced filtering options

3. **Project Management** (`/projects`)
   - Create and manage projects
   - Assign team members
   - Track project progress
   - Budget management
   - Project timeline

4. **System Administration**
   - Application settings
   - User activity monitoring
   - Data export capabilities
   - System health metrics

## Security Considerations

### Data Access Control

1. **Client-Side Filtering**
   - UI components filter data based on user role
   - Context-level data filtering
   - Route protection prevents unauthorized access

2. **Permission Checking**
   - `usePermissions()` hook for component-level checks
   - Role-based wrapper components
   - Resource-action permission matrix

### Authentication Security

1. **Session Management**
   - LocalStorage for session persistence
   - Automatic logout on session expiry
   - Secure token handling

2. **Input Validation**
   - Form validation for user registration
   - Email format verification
   - Role assignment restrictions

## Usage Examples

### Protecting Routes
```typescript
// Admin-only route
<Route path="/users" element={
  <ProtectedRoute requiredRole="admin">
    <Users />
  </ProtectedRoute>
} />

// Any authenticated user
<Route path="/tasks" element={
  <ProtectedRoute>
    <Tasks />
  </ProtectedRoute>
} />
```

### Component-Level Access Control
```typescript
// Admin-only component
<AdminOnly>
  <UserManagement />
</AdminOnly>

// Permission-based access
<RoleBasedAccess resource="users" action="create">
  <AddUserButton />
</RoleBasedAccess>
```

### Permission Checking
```typescript
const { hasPermission, isAdmin, user } = usePermissions();

if (hasPermission('users', 'create')) {
  // Show create user functionality
}

if (isAdmin) {
  // Show admin features
}
```

## Demo Credentials

For testing purposes, the following demo credentials are available:

### Admin Account
- **Email:** admin@taskflow.com
- **Password:** any password
- **Role:** Admin
- **Features:** Full system access

### Employee Account
- **Email:** john.doe@taskflow.com
- **Password:** any password
- **Role:** Employee
- **Features:** Personal time tracking only

## Data Structure

### User Schema
```typescript
interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  department?: string;
  position?: string;
  hourlyRate?: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

### Task Schema (Updated)
```typescript
interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  project: string;
  assignedTo?: string; // User ID
  expectedTime?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

### Time Entry Schema (Updated)
```typescript
interface TimeEntry {
  id: string;
  taskId: string;
  taskTitle: string;
  project: string;
  userId: string; // User ID who created this entry
  startTime: Date;
  endTime: Date | null;
  duration: number;
  billable: boolean;
  date: string;
}
```

## Future Enhancements

### Backend Integration
- API endpoint protection
- Server-side permission validation
- Database-level access control
- JWT token refresh mechanism

### Advanced Features
- Role hierarchy system
- Custom role creation
- Granular permission management
- Multi-tenant support

### Security Improvements
- Two-factor authentication
- Session timeout configuration
- Audit logging for all actions
- IP-based access restrictions

## Testing

### Test Scenarios

1. **Authentication Tests**
   - Login with valid credentials
   - Login with invalid credentials
   - Session persistence
   - Logout functionality

2. **Authorization Tests**
   - Access admin routes as employee
   - Access employee routes as admin
   - Component-level access control
   - Permission checking

3. **Data Filtering Tests**
   - Employee sees only own data
   - Admin sees all team data
   - Cross-user data access prevention

### Running Tests

```bash
# Run authentication tests
npm run test:auth

# Run authorization tests
npm run test:rbac

# Run integration tests
npm run test:integration
```

## Troubleshooting

### Common Issues

1. **Access Denied Errors**
   - Check user role in localStorage
   - Verify route protection configuration
   - Ensure proper permission setup

2. **Data Visibility Issues**
   - Verify context filtering logic
   - Check user ID assignment
   - Confirm role-based data access

3. **Authentication State Issues**
   - Clear localStorage and re-login
   - Check AuthProvider wrapping
   - Verify context usage

### Debug Tools

1. **Browser DevTools**
   - Check localStorage for user data
   - Inspect network requests
   - Monitor console errors

2. **React DevTools**
   - Inspect AuthContext state
   - Check component props
   - Verify context provider values

## Conclusion

The role-based access control system provides a robust foundation for securing the TaskFlow application. It ensures proper data segregation, implements comprehensive permission management, and offers a scalable architecture for future enhancements.

The system is designed with security best practices in mind while maintaining flexibility for future growth and customization.
