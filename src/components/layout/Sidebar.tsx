import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { LayoutDashboard, CheckSquare, Clock, FileDown, User, Users, Settings, LogOut, Briefcase } from 'lucide-react';
import { cn, probeFirstReachable } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function Sidebar() {
  const location = useLocation();
  const { user, logout } = useAuth();

  const baseNavItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/tasks', icon: CheckSquare, label: 'Task Management' },
    { path: '/time-logs', icon: Clock, label: 'Time Logs' },
    { path: '/reports', icon: FileDown, label: 'Reports' },
  ];

  const adminNavItems = [
    ...baseNavItems,
    { path: '/users', icon: Users, label: 'User Management' },
    { path: '/projects', icon: Briefcase, label: 'Projects' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ];

  const navItems = user?.role === 'admin' ? adminNavItems : baseNavItems;

  const handleLogout = () => {
    logout();
  };

  const getUserInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const { toast } = useToast();

  function SmallOpenOther() {
    const [open, setOpen] = useState(false);
    const [value, setValue] = useState<string | null>(() => {
      try {
        const envVal = (import.meta.env.VITE_OTHER_APP_URL_OVERRIDE || '').trim();
        return envVal || (typeof window !== 'undefined' ? localStorage.getItem('OTHER_APP_URL_OVERRIDE') : null);
      } catch { return null; }
    });
    const [testing, setTesting] = useState(false);

    const handle = async () => {
      const OVERRIDE_KEY = 'OTHER_APP_URL_OVERRIDE';
      const override = typeof window !== 'undefined' ? localStorage.getItem(OVERRIDE_KEY) : null;
      const host = window.location.hostname;
      const candidates = [
        override,
        `http://${host}:5174`,
        `http://${host}:8081`,
        `http://${host}:3000`,
        'http://127.0.0.1:5174',
      ].filter(Boolean) as string[];

      const url = await probeFirstReachable(candidates, 1300, { excludeOrigins: [window.location.origin] });
      if (url) {
        try { localStorage.setItem(OVERRIDE_KEY, url); setValue(url); } catch {};
        toast({ title: 'Opening', description: `Opening ${url}`, variant: 'success' });
        window.open(url, '_blank', 'noopener');
        return;
      }

      // open in-app dialog instead of browser prompt
      setValue(override);
      setOpen(true);
      toast({ title: 'Could not auto-detect', description: 'Provide the Daily Check‑in URL in the dialog that opened.', variant: 'destructive' });
    };

    const saveAndOpen = (val: string | null) => {
      if (!val || !/^https?:\/\//.test(val.trim())) {
        toast({ title: 'Invalid URL', description: 'Please enter a valid URL including http:// or https://', variant: 'destructive' });
        return;
      }
      try { localStorage.setItem('OTHER_APP_URL_OVERRIDE', val.trim()); setValue(val.trim()); } catch {}
      setOpen(false);
      window.open(val.trim(), '_blank', 'noopener');
    };

    const testConnection = async () => {
      setTesting(true);
      try {
        const host = window.location.hostname;
        const candidates = [
          value,
          `http://${host}:5174`,
          `http://${host}:5173`,
          `http://${host}:8081`,
          `http://${host}:3000`,
          'http://127.0.0.1:5174',
          'http://127.0.0.1:8081',
        ].filter(Boolean) as string[];

        const url = await probeFirstReachable(candidates, 1200, { excludeOrigins: [window.location.origin] });
        if (url) {
          try { localStorage.setItem('OTHER_APP_URL_OVERRIDE', url); setValue(url); } catch {}
          toast({ title: 'Reachable', description: `Found: ${url}`, variant: 'success' });
          return true;
        }

        toast({ title: 'Not reachable', description: `Tried: ${candidates.join(', ')}`, variant: 'destructive' });
        return false;
      } finally {
        setTesting(false);
      }
    };

    return (
      <>
        <button onClick={handle} className="w-full rounded-md bg-white border border-border/60 px-3 py-2 text-sm font-medium text-sidebar-foreground hover:bg-gray-50">
          Open Daily Check‑in
        </button>

        {value ? (
          <div className="mt-2 text-xs text-sidebar-foreground/70">
            Saved target: <a className="text-primary underline" href={value} target="_blank" rel="noreferrer">{value}</a>
            <button
              className="ml-3 text-muted-foreground hover:text-muted-foreground/90"
              onClick={() => { try { localStorage.removeItem('OTHER_APP_URL_OVERRIDE'); setValue(null); } catch {} }}
            >
              Clear
            </button>
            <button
              className="ml-2 inline-flex items-center gap-2 rounded-sm bg-muted/60 px-2 py-0.5 text-[11px]"
              onClick={testConnection}
              disabled={testing}
            >
              {testing ? 'Testing…' : 'Test connection'}
            </button>
          </div>
        ) : null}

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Set Daily Check‑in URL</DialogTitle>
              <DialogDescription>Provide the full URL of your Daily Check‑in app so the button opens it directly (no browser prompt).</DialogDescription>
            </DialogHeader>

            <div className="pt-2">
              <input
                className="w-full rounded-md border px-3 py-2"
                placeholder="https://example.com or http://localhost:8081"
                value={value ?? ''}
                onChange={e => setValue(e.target.value)}
              />

              {/* clickable candidate list to allow explicit, user-initiated navigation (avoids popup blocking) */}
              <div className="mt-3 text-sm text-sidebar-foreground/80">
                <div className="mb-2 font-medium">Quick candidates (click to open)</div>
                {(() => {
                  const host = window.location.hostname;
                  const candidates = [
                    value,
                    `http://${host}:5174`,
                    `http://${host}:5173`,
                    `http://${host}:8081`,
                    `http://${host}:3000`,
                    'http://127.0.0.1:5174',
                    'http://127.0.0.1:8081',
                  ].filter(Boolean) as string[];

                  return (
                    <div className="flex flex-col gap-2">
                      {candidates.map((c) => (
                        <div key={c} className="flex items-center justify-between gap-3">
                          <a className="truncate text-primary underline" href={c} target="_blank" rel="noreferrer">{c}</a>
                          <div className="flex items-center gap-2">
                            <button
                              className="rounded-sm bg-muted/60 px-2 py-1 text-xs"
                              onClick={() => {
                                try { localStorage.setItem('OTHER_APP_URL_OVERRIDE', c); setValue(c); } catch {}
                                window.open(c, '_blank', 'noopener');
                              }}
                            >Open</button>
                            <button
                              className="rounded-sm bg-muted/30 px-2 py-1 text-xs"
                              onClick={async () => {
                                setTesting(true);
                                try {
                                  const res = await probeFirstReachable([c], 1200, { excludeOrigins: [window.location.origin] });
                                  if (res) {
                                    try { localStorage.setItem('OTHER_APP_URL_OVERRIDE', res); setValue(res); } catch {}
                                    toast({ title: 'Reachable', description: res, variant: 'success' });
                                  } else {
                                    toast({ title: 'Not reachable', description: c, variant: 'destructive' });
                                  }
                                } finally { setTesting(false); }
                              }}
                              disabled={testing}
                            >{testing ? 'Testing…' : 'Test'}</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}

                <div className="mt-3 text-xs text-muted-foreground/70">Tip: use the "Open" button next to a candidate to guarantee the navigation is treated as user-initiated (prevents popup blockers).</div>
              </div>
            </div>

            <DialogFooter>
              <div className="flex gap-2">
                <button className="rounded-md bg-muted px-3 py-2 text-sm" onClick={() => setOpen(false)}>Cancel</button>
                <button className="rounded-md bg-primary px-3 py-2 text-sm text-white" onClick={() => saveAndOpen(value)}>Save & Open</button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-sidebar text-sidebar-foreground flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-sidebar-border">
        <h1 className="text-xl font-bold text-sidebar-primary">TaskFlow</h1>
        <p className="text-xs text-sidebar-foreground/60 mt-1">
          {user?.role === 'admin' ? 'Admin Portal' : 'Employee Time Tracker'}
        </p>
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

        {/* quick link to the other app (probes common local ports if env not set) */}
        <div className="mt-3 px-4">
          <SmallOpenOther />
        </div>
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-sidebar-border">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-sidebar-accent cursor-pointer hover:bg-sidebar-accent/80 transition-colors">
              <Avatar className="h-10 w-10">
                <AvatarFallback className="bg-sidebar-primary text-sidebar-primary-foreground">
                  {user ? getUserInitials(user.name) : 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 text-left">
                <p className="font-medium text-sm truncate">{user?.name || 'User'}</p>
                <p className="text-xs text-sidebar-foreground/60 capitalize">
                  {user?.role || 'Guest'}
                </p>
              </div>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <div className="px-2 py-1.5 text-sm">
              <div className="font-medium">{user?.name}</div>
              <div className="text-sidebar-foreground/60">{user?.email}</div>
              <div className="text-xs text-sidebar-foreground/40 capitalize mt-1">
                {user?.department} • {user?.position}
              </div>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/profile" className="w-full">
                <User className="mr-2 h-4 w-4" />
                Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/settings" className="w-full">
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="text-red-600">
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  );
}
