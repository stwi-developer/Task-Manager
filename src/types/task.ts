export type TaskStatus = 'todo' | 'in_progress' | 'completed' | 'on_hold';

export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  project: string;
  expectedTime?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TimeEntry {
  id: string;
  taskId: string;
  taskTitle: string;
  project: string;
  startTime: Date;
  endTime: Date | null;
  duration: number; // in seconds
  billable: boolean;
  date: string; // YYYY-MM-DD format for grouping
}

export interface DailyTimeSummary {
  date: string;
  totalSeconds: number;
  entries: TimeEntry[];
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
