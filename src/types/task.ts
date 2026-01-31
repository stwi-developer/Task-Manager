export type TaskStatus = 'todo' | 'in_progress' | 'completed' | 'on_hold';

export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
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

export interface TimeEntry {
  id: string;
  taskId: string;
  taskTitle: string;
  project: string;
  userId: string; // User ID who created this entry
  startTime: Date;
  endTime: Date | null;
  duration: number; // in seconds
  billable: boolean;
  date: string; // YYYY-MM-DD format for grouping
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'completed' | 'archived';
  budget?: number;
  startDate: Date;
  endDate?: Date;
  assignedUsers: string[]; // User IDs
  createdAt: Date;
  updatedAt: Date;
}

export interface DailyTimeSummary {
  date: string;
  totalSeconds: number;
  entries: TimeEntry[];
  userId?: string; // Optional user ID for personal summaries
}

export type DateFilter = 'today' | 'yesterday' | 'this_week' | 'this_month' | 'custom';

export interface TimerState {
  isRunning: boolean;
  currentTaskId: string | null;
  currentTaskTitle: string | null;
  currentProject: string | null;
  startTime: Date | null;
  elapsedSeconds: number;
}
