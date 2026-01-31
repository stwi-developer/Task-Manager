import { format } from 'date-fns';
import { 
  Clock, 
  CheckSquare, 
  TrendingUp, 
  Calendar,
  Play,
  BarChart3,
  Users,
  DollarSign,
  Activity
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatHoursMinutes, getDateString, filterEntriesByDate } from '@/lib/timeUtils';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { AdminOnly } from '@/components/auth/RoleBasedAccess';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export function Dashboard() {
  const { tasks, timeEntries, timerState, startTimer } = useApp();
  const { getAllUsers } = useAuth();
  const { user } = useAuth();

  // Today's stats
  const today = getDateString(new Date());
  const todayEntries = timeEntries.filter(e => e.date === today);
  const todaySeconds = todayEntries.reduce((sum, e) => sum + e.duration, 0);

  // Weekly stats
  const weekEntries = filterEntriesByDate(timeEntries, 'this_week');
  const weekSeconds = weekEntries.reduce((sum, e) => sum + e.duration, 0);

  // Task stats
  const todoTasks = tasks.filter(t => t.status === 'todo').length;
  const inProgressTasks = tasks.filter(t => t.status === 'in_progress').length;
  const completedTasks = tasks.filter(t => t.status === 'completed').length;

  // Chart data - last 7 days
  const chartData = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = getDateString(date);
    const dayEntries = timeEntries.filter(e => e.date === dateStr);
    const hours = dayEntries.reduce((sum, e) => sum + e.duration, 0) / 3600;
    chartData.push({
      day: format(date, 'EEE'),
      hours: Number(hours.toFixed(1)),
    });
  }

  // Admin team stats
  const allUsers = getAllUsers();
  const teamStats = {
    totalUsers: allUsers.length,
    activeToday: new Set(todayEntries.map(e => e.userId)).size,
    totalTeamHours: weekEntries.reduce((sum, e) => sum + e.duration, 0) / 3600,
    avgHoursPerUser: allUsers.length > 0 ? (weekEntries.reduce((sum, e) => sum + e.duration, 0) / 3600) / allUsers.length : 0,
  };

  // Recent tasks
  const recentTasks = [...tasks]
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
    .slice(0, 5);

  const stats = [
    {
      label: "Today's Hours",
      value: formatHoursMinutes(todaySeconds),
      icon: Clock,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      label: "Week's Hours",
      value: formatHoursMinutes(weekSeconds),
      icon: Calendar,
      color: 'text-success',
      bgColor: 'bg-success/10',
    },
    {
      label: 'Total Tasks',
      value: tasks.length.toString(),
      icon: CheckSquare,
      color: 'text-chart-4',
      bgColor: 'bg-chart-4/10',
    },
    {
      label: 'In Progress',
      value: inProgressTasks.toString(),
      icon: TrendingUp,
      color: 'text-warning',
      bgColor: 'bg-warning/10',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            {format(new Date(), 'EEEE, MMMM dd, yyyy')}
          </p>
        </div>
        {timerState.isRunning && (
          <div className="flex items-center gap-2 px-4 py-2 bg-timer text-timer-foreground rounded-lg">
            <div className="h-2 w-2 rounded-full bg-timer-foreground timer-pulse" />
            <span className="text-sm font-medium">Timer Active</span>
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <div 
            key={stat.label}
            className="bg-card border border-border rounded-lg p-5 fade-in"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">{stat.label}</span>
              <div className={cn("p-2 rounded-lg", stat.bgColor)}>
                <stat.icon className={cn("h-4 w-4", stat.color)} />
              </div>
            </div>
            <p className="text-3xl font-bold text-foreground">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Hours Chart */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-semibold text-foreground">Weekly Hours</h2>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="day" 
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                />
                <YAxis 
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                  label={{ value: 'Hours', angle: -90, position: 'insideLeft', fill: 'hsl(var(--muted-foreground))' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                  labelStyle={{ color: 'hsl(var(--foreground))' }}
                />
                <Bar 
                  dataKey="hours" 
                  fill="hsl(var(--primary))" 
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Task Status Overview */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-semibold text-foreground">Task Overview</h2>
            <Link to="/tasks">
              <Button variant="outline" size="sm">View All</Button>
            </Link>
          </div>

          {/* Progress Bars */}
          <div className="space-y-4 mb-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">To Do</span>
                <span className="text-sm font-medium">{todoTasks}</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-muted-foreground/50 rounded-full transition-all"
                  style={{ width: `${(todoTasks / (tasks.length || 1)) * 100}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">In Progress</span>
                <span className="text-sm font-medium">{inProgressTasks}</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary rounded-full transition-all"
                  style={{ width: `${(inProgressTasks / (tasks.length || 1)) * 100}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Completed</span>
                <span className="text-sm font-medium">{completedTasks}</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-success rounded-full transition-all"
                  style={{ width: `${(completedTasks / (tasks.length || 1)) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="pt-4 border-t border-border">
            <p className="text-sm text-muted-foreground mb-3">Quick Actions</p>
            <div className="flex gap-2">
              <Link to="/tasks" className="flex-1">
                <Button variant="outline" className="w-full gap-2">
                  <CheckSquare className="h-4 w-4" />
                  Manage Tasks
                </Button>
              </Link>
              <Link to="/time-logs" className="flex-1">
                <Button variant="outline" className="w-full gap-2">
                  <Clock className="h-4 w-4" />
                  Time Logs
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Tasks */}
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-foreground">Recent Tasks</h2>
          <Link to="/tasks">
            <Button variant="link" size="sm">See all</Button>
          </Link>
        </div>
        <div className="space-y-3">
          {recentTasks.map((task, index) => (
            <div 
              key={task.id} 
              className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors fade-in"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex items-center gap-3">
                <div className={cn(
                  "h-2 w-2 rounded-full",
                  task.status === 'completed' ? 'bg-success' :
                  task.status === 'in_progress' ? 'bg-primary' :
                  task.status === 'on_hold' ? 'bg-warning' :
                  'bg-muted-foreground'
                )} />
                <span className="font-medium">{task.title}</span>
                <Badge variant="outline" className="text-xs">{task.project}</Badge>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={cn(
                  "text-xs",
                  task.status === 'completed' ? 'bg-success/10 text-success' :
                  task.status === 'in_progress' ? 'bg-primary/10 text-primary' :
                  task.status === 'on_hold' ? 'bg-warning/10 text-warning' :
                  'bg-muted text-muted-foreground'
                )}>
                  {task.status.replace('_', ' ')}
                </Badge>
                {task.status !== 'completed' && !timerState.isRunning && (
                  <Button 
                    size="icon" 
                    variant="ghost"
                    className="h-8 w-8"
                    onClick={() => startTimer(task.id, task.title, task.project)}
                  >
                    <Play className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
