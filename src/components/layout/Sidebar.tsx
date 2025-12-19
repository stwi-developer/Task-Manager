import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, CheckSquare, Clock, FileDown, User } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/tasks', icon: CheckSquare, label: 'Task Management' },
  { path: '/time-logs', icon: Clock, label: 'Time Logs' },
  { path: '/reports', icon: FileDown, label: 'Reports' },
];

export function Sidebar() {
  const location = useLocation();

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-sidebar text-sidebar-foreground flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-sidebar-border">
        <h1 className="text-xl font-bold text-sidebar-primary">TaskFlow</h1>
        <p className="text-xs text-sidebar-foreground/60 mt-1">Employee Time Tracker</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(item => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200",
                "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                isActive && "bg-sidebar-primary text-sidebar-primary-foreground"
              )}
            >
              <item.icon className="h-5 w-5" />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-sidebar-accent">
          <div className="h-10 w-10 rounded-full bg-sidebar-primary flex items-center justify-center">
            <User className="h-5 w-5 text-sidebar-primary-foreground" />
          </div>
          <div>
            <p className="font-medium text-sm">Employee</p>
            <p className="text-xs text-sidebar-foreground/60">Active</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
