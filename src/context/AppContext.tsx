import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Task, TimeEntry, TimerState, TaskStatus } from '@/types/task';
import { generateId, getDateString } from '@/lib/timeUtils';
import { useAuth } from '@/context/AuthContext';

interface AppContextType {
  // Tasks
  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  updateTaskStatus: (id: string, status: TaskStatus) => void;
  
  // Time Entries
  timeEntries: TimeEntry[];
  addTimeEntry: (entry: Omit<TimeEntry, 'id'>) => void;
  deleteTimeEntry: (id: string) => void;
  
  // Timer
  timerState: TimerState;
  startTimer: (taskId: string, taskTitle: string, project: string) => void;
  stopTimer: () => void;
  resetTimer: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Sample data
const sampleTasks: Task[] = [
  {
    id: '1',
    title: 'Daily task add',
    description: 'Add daily tasks to the system',
    status: 'in_progress',
    priority: 'medium',
    project: 'STWI',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '2',
    title: 'Trewellness mail done regarding campaign',
    description: 'Send campaign emails',
    status: 'completed',
    priority: 'high',
    project: 'Tre wellness',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '3',
    title: 'Warex email',
    description: 'Handle Warex email correspondence',
    status: 'todo',
    priority: 'low',
    project: 'STWI',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '4',
    title: 'Call with tarla mam - 2',
    description: 'Follow up call',
    status: 'completed',
    priority: 'high',
    project: 'STWI',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '5',
    title: 'Wordpress Work',
    description: 'Website updates',
    status: 'in_progress',
    priority: 'medium',
    project: 'STWI',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

const today = getDateString(new Date());
const sampleTimeEntries: TimeEntry[] = [
  { id: 't1', taskId: '1', taskTitle: 'Daily task add', project: 'STWI', userId: 'emp-1', startTime: new Date(), endTime: new Date(), duration: 600, billable: true, date: today },
  { id: 't2', taskId: '2', taskTitle: 'Trewellness mail done regarding campaign', project: 'Tre wellness', userId: 'emp-1', startTime: new Date(), endTime: new Date(), duration: 660, billable: true, date: today },
  { id: 't3', taskId: '3', taskTitle: 'Warex email', project: 'STWI', userId: 'emp-2', startTime: new Date(), endTime: new Date(), duration: 960, billable: true, date: today },
  { id: 't4', taskId: '4', taskTitle: 'Call with tarla mam - 2', project: 'STWI', userId: 'emp-2', startTime: new Date(), endTime: new Date(), duration: 900, billable: true, date: today },
  { id: 't5', taskId: '5', taskTitle: 'Wordpress Work', project: 'STWI', userId: 'emp-1', startTime: new Date(), endTime: new Date(), duration: 6480, billable: true, date: today },
];

export function AppProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>(sampleTasks);
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>(sampleTimeEntries);
  const [timerState, setTimerState] = useState<TimerState>({
    isRunning: false,
    currentTaskId: null,
    currentTaskTitle: null,
    currentProject: null,
    startTime: null,
    elapsedSeconds: 0,
  });

  // Filter data based on user role
  const getFilteredTasks = useCallback(() => {
    if (!user) return [];
    if (user.role === 'admin') return tasks;
    return tasks.filter(task => task.assignedTo === user.id || !task.assignedTo);
  }, [tasks, user]);

  const getFilteredTimeEntries = useCallback(() => {
    if (!user) return [];
    if (user.role === 'admin') return timeEntries;
    return timeEntries.filter(entry => entry.userId === user.id);
  }, [timeEntries, user]);

  // Timer tick
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    
    if (timerState.isRunning && timerState.startTime) {
      interval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - timerState.startTime!.getTime()) / 1000);
        setTimerState(prev => ({ ...prev, elapsedSeconds: elapsed }));
      }, 1000);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerState.isRunning, timerState.startTime]);

  // Task functions
  const addTask = useCallback((task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newTask: Task = {
      ...task,
      id: generateId(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setTasks(prev => [...prev, newTask]);
  }, []);

  const updateTask = useCallback((id: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(task => 
      task.id === id ? { ...task, ...updates, updatedAt: new Date() } : task
    ));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks(prev => prev.filter(task => task.id !== id));
  }, []);

  const updateTaskStatus = useCallback((id: string, status: TaskStatus) => {
    updateTask(id, { status });
  }, [updateTask]);

  // Time Entry functions
  const addTimeEntry = useCallback((entry: Omit<TimeEntry, 'id'>) => {
    const newEntry: TimeEntry = {
      ...entry,
      id: generateId(),
    };
    setTimeEntries(prev => [...prev, newEntry]);
  }, []);

  const deleteTimeEntry = useCallback((id: string) => {
    setTimeEntries(prev => prev.filter(entry => entry.id !== id));
  }, []);

  // Timer functions
  const startTimer = useCallback((taskId: string, taskTitle: string, project: string) => {
    setTimerState({
      isRunning: true,
      currentTaskId: taskId,
      currentTaskTitle: taskTitle,
      currentProject: project,
      startTime: new Date(),
      elapsedSeconds: 0,
    });
  }, []);

  const stopTimer = useCallback(() => {
    if (timerState.isRunning && timerState.startTime && timerState.currentTaskId) {
      const endTime = new Date();
      const duration = Math.floor((endTime.getTime() - timerState.startTime.getTime()) / 1000);
      
      addTimeEntry({
        taskId: timerState.currentTaskId,
        taskTitle: timerState.currentTaskTitle || '',
        project: timerState.currentProject || '',
        userId: user?.id || 'unknown',
        startTime: timerState.startTime,
        endTime,
        duration,
        billable: true,
        date: getDateString(timerState.startTime),
      });
    }
    
    setTimerState({
      isRunning: false,
      currentTaskId: null,
      currentTaskTitle: null,
      currentProject: null,
      startTime: null,
      elapsedSeconds: 0,
    });
  }, [timerState, addTimeEntry]);

  const resetTimer = useCallback(() => {
    setTimerState({
      isRunning: false,
      currentTaskId: null,
      currentTaskTitle: null,
      currentProject: null,
      startTime: null,
      elapsedSeconds: 0,
    });
  }, []);

  return (
    <AppContext.Provider value={{
      tasks: getFilteredTasks(),
      addTask,
      updateTask,
      deleteTask,
      updateTaskStatus,
      timeEntries: getFilteredTimeEntries(),
      addTimeEntry,
      deleteTimeEntry,
      timerState,
      startTimer,
      stopTimer,
      resetTimer,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
