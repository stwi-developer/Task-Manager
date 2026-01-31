import { useState, useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useApp } from '@/context/AppContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Area,
  AreaChart
} from 'recharts';
import {
  Download,
  Calendar as CalendarIcon,
  Users,
  Clock,
  TrendingUp,
  DollarSign,
  Target,
  Activity
} from 'lucide-react';

export function TeamReports() {
  const { getAllUsers } = useAuth();
  const { tasks, timeEntries } = useApp();
  const [dateRange, setDateRange] = useState<'this_week' | 'this_month' | 'custom'>('this_month');
  const [selectedUser, setSelectedUser] = useState<string>('all');
  const [customStartDate, setCustomStartDate] = useState<Date>();
  const [customEndDate, setCustomEndDate] = useState<Date>();

  const allUsers = getAllUsers();
  const filteredUsers = selectedUser === 'all' 
    ? allUsers 
    : allUsers.filter(u => u.id === selectedUser);

  // Calculate date range
  const getDateRange = useMemo(() => {
    const now = new Date();
    let start: Date;
    let end: Date = now;

    switch (dateRange) {
      case 'this_week':
        start = new Date(now);
        start.setDate(now.getDate() - 7);
        break;
      case 'this_month':
        start = new Date(now);
        start.setDate(now.getDate() - 30);
        break;
      case 'custom':
        start = customStartDate || new Date(now);
        end = customEndDate || now;
        break;
      default:
        start = new Date(now);
        start.setDate(now.getDate() - 30);
    }

    return { start, end };
  }, [dateRange, customStartDate, customEndDate]);

  // Filter time entries based on date range and users
  const filteredTimeEntries = useMemo(() => {
    return timeEntries.filter(entry => {
      const entryDate = new Date(entry.startTime);
      const inDateRange = entryDate >= getDateRange.start && entryDate <= getDateRange.end;
      const inUserFilter = selectedUser === 'all' || entry.userId === selectedUser;
      return inDateRange && inUserFilter;
    });
  }, [timeEntries, getDateRange, selectedUser]);

  // Calculate metrics
  const metrics = useMemo(() => {
    const totalHours = filteredTimeEntries.reduce((sum, entry) => sum + entry.duration, 0) / 3600;
    const billableHours = filteredTimeEntries.filter(e => e.billable).reduce((sum, entry) => sum + entry.duration, 0) / 3600;
    const totalEntries = filteredTimeEntries.length;
    const uniqueUsers = new Set(filteredTimeEntries.map(e => e.userId)).size;

    return {
      totalHours,
      billableHours,
      totalEntries,
      uniqueUsers,
      avgHoursPerUser: uniqueUsers > 0 ? totalHours / uniqueUsers : 0,
    };
  }, [filteredTimeEntries]);

  // User performance data
  const userPerformanceData = useMemo(() => {
    return filteredUsers.map(user => {
      const userEntries = filteredTimeEntries.filter(entry => entry.userId === user.id);
      const totalHours = userEntries.reduce((sum, entry) => sum + entry.duration, 0) / 3600;
      const billableHours = userEntries.filter(e => e.billable).reduce((sum, entry) => sum + entry.duration, 0) / 3600;
      
      return {
        name: user.name,
        totalHours,
        billableHours,
        efficiency: totalHours > 0 ? (billableHours / totalHours) * 100 : 0,
        entries: userEntries.length,
      };
    });
  }, [filteredUsers, filteredTimeEntries]);

  // Project distribution data
  const projectDistribution = useMemo(() => {
    const projectMap = new Map<string, number>();
    
    filteredTimeEntries.forEach(entry => {
      const hours = entry.duration / 3600;
      projectMap.set(entry.project, (projectMap.get(entry.project) || 0) + hours);
    });

    return Array.from(projectMap.entries()).map(([project, hours]) => ({
      name: project,
      value: hours,
    }));
  }, [filteredTimeEntries]);

  // Daily activity data
  const dailyActivityData = useMemo(() => {
    const dailyMap = new Map<string, number>();
    
    filteredTimeEntries.forEach(entry => {
      const date = format(new Date(entry.startTime), 'MMM dd');
      const hours = entry.duration / 3600;
      dailyMap.set(date, (dailyMap.get(date) || 0) + hours);
    });

    return Array.from(dailyMap.entries()).map(([date, hours]) => ({
      date,
      hours,
    }));
  }, [filteredTimeEntries]);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  const exportData = () => {
    const csvContent = [
      ['User', 'Total Hours', 'Billable Hours', 'Efficiency %', 'Entries'],
      ...userPerformanceData.map(user => [
        user.name,
        user.totalHours.toFixed(2),
        user.billableHours.toFixed(2),
        user.efficiency.toFixed(1),
        user.entries.toString(),
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `team-report-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Team Reports</h1>
          <p className="text-gray-600">Analytics and insights for team performance</p>
        </div>
        <Button onClick={exportData}>
          <Download className="w-4 h-4 mr-2" />
          Export CSV
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Date Range</Label>
              <Select value={dateRange} onValueChange={(value: any) => setDateRange(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="this_week">This Week</SelectItem>
                  <SelectItem value="this_month">This Month</SelectItem>
                  <SelectItem value="custom">Custom Range</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {dateRange === 'custom' && (
              <>
                <div className="space-y-2">
                  <Label>Start Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline">
                        <CalendarIcon className="w-4 h-4 mr-2" />
                        {customStartDate ? format(customStartDate, 'PPP') : 'Pick date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={customStartDate}
                        onSelect={setCustomStartDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label>End Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline">
                        <CalendarIcon className="w-4 h-4 mr-2" />
                        {customEndDate ? format(customEndDate, 'PPP') : 'Pick date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={customEndDate}
                        onSelect={setCustomEndDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </>
            )}

            <div className="space-y-2">
              <Label>User</Label>
              <Select value={selectedUser} onValueChange={setSelectedUser}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Users</SelectItem>
                  {allUsers.map(user => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Hours</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalHours.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground">
              Tracked hours
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Billable Hours</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.billableHours.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground">
              {metrics.totalHours > 0 ? ((metrics.billableHours / metrics.totalHours) * 100).toFixed(1) : 0}% billable
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.uniqueUsers}</div>
            <p className="text-xs text-muted-foreground">
              Team members
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Hours/User</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.avgHoursPerUser.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground">
              Per person
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Performance Chart */}
        <Card>
          <CardHeader>
            <CardTitle>User Performance</CardTitle>
            <CardDescription>Hours tracked by team members</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={userPerformanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="totalHours" fill="#8884d8" name="Total Hours" />
                <Bar dataKey="billableHours" fill="#82ca9d" name="Billable Hours" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Project Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Project Distribution</CardTitle>
            <CardDescription>Hours by project</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={projectDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {projectDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Daily Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Daily Activity</CardTitle>
            <CardDescription>Hours tracked over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={dailyActivityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="hours" stroke="#8884d8" fill="#8884d8" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* User Efficiency */}
        <Card>
          <CardHeader>
            <CardTitle>User Efficiency</CardTitle>
            <CardDescription>Billable vs total hours percentage</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={userPerformanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="efficiency" fill="#ffc658" name="Efficiency %" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Detailed User Table */}
      <Card>
        <CardHeader>
          <CardTitle>Detailed User Performance</CardTitle>
          <CardDescription>Comprehensive metrics for each team member</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {userPerformanceData.map((user, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-medium">{user.name}</div>
                    <div className="text-sm text-gray-500">{user.entries} time entries</div>
                  </div>
                </div>
                <div className="flex items-center space-x-6">
                  <div className="text-center">
                    <div className="text-lg font-semibold">{user.totalHours.toFixed(1)}h</div>
                    <div className="text-xs text-gray-500">Total</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-semibold">{user.billableHours.toFixed(1)}h</div>
                    <div className="text-xs text-gray-500">Billable</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-semibold">{user.efficiency.toFixed(1)}%</div>
                    <div className="text-xs text-gray-500">Efficiency</div>
                  </div>
                  <Badge variant={user.efficiency >= 80 ? 'default' : user.efficiency >= 60 ? 'secondary' : 'destructive'}>
                    {user.efficiency >= 80 ? 'Excellent' : user.efficiency >= 60 ? 'Good' : 'Needs Improvement'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
