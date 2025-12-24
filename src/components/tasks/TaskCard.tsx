import { Play, MoreHorizontal, Pencil, Trash2, Clock } from 'lucide-react';
import { Task, TaskStatus } from '@/types/task';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

interface TaskCardProps {
  task: Task;
  onEdit: () => void;
}

const statusConfig: Record<TaskStatus, { label: string; className: string }> = {
  todo: { label: 'To Do', className: 'bg-muted text-muted-foreground' },
  in_progress: { label: 'In Progress', className: 'bg-primary/10 text-primary' },
  completed: { label: 'Completed', className: 'bg-success/10 text-success' },
  on_hold: { label: 'On Hold', className: 'bg-warning/10 text-warning' },
};

const priorityConfig = {
  low: { label: 'Low', className: 'border-muted-foreground/30 text-muted-foreground' },
  medium: { label: 'Medium', className: 'border-warning text-warning' },
  high: { label: 'High', className: 'border-destructive text-destructive' },
};

export function TaskCard({ task, onEdit }: TaskCardProps) {
  const { updateTaskStatus, deleteTask, startTimer, timerState } = useApp();
  const isTimerRunningForTask = timerState.isRunning && timerState.currentTaskId === task.id;

  const handleStartTimer = () => {
    if (!timerState.isRunning) {
      startTimer(task.id, task.title, task.project);
    }
  };

  return (
    <div className={cn(
      "bg-card border border-border rounded-lg p-4 hover:shadow-md transition-all duration-200 slide-in",
      isTimerRunningForTask && "ring-2 ring-timer border-timer"
    )}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="font-semibold text-foreground truncate">{task.title}</h3>
            <Badge variant="outline" className="shrink-0">
              {task.project}
            </Badge>
            {task.expectedTime && (
              <div className='flex items-center gap-1 text-xs text-muted-foreground'>
                <Clock className='h-3 w-3' />
                <span>{task.expectedTime}</span>
              </div>
            )}
          </div>
          {task.description && (
            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{task.description}</p>
          )}
          <div className="flex items-center gap-3">
            <Badge className={cn("text-xs", statusConfig[task.status].className)}>
              {statusConfig[task.status].label}
            </Badge>
            <Badge variant="outline" className={cn("text-xs", priorityConfig[task.priority].className)}>
              {priorityConfig[task.priority].label}
            </Badge>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Status Dropdown */}
          <Select value={task.status} onValueChange={(v) => updateTaskStatus(task.id, v as TaskStatus)}>
            <SelectTrigger className="w-32 h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todo">To Do</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="on_hold">On Hold</SelectItem>
            </SelectContent>
          </Select>

          {/* Timer Button */}
          <Button
            size="sm"
            variant={isTimerRunningForTask ? "default" : "outline"}
            onClick={handleStartTimer}
            disabled={timerState.isRunning && !isTimerRunningForTask}
            className={cn(
              "gap-2",
              isTimerRunningForTask && "bg-timer hover:bg-timer/90"
            )}
          >
            {isTimerRunningForTask ? (
              <>
                <Clock className="h-4 w-4 animate-pulse" />
                Running
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                Start
              </>
            )}
          </Button>

          {/* Actions Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-9 w-9">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onEdit}>
                <Pencil className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onClick={() => deleteTask(task.id)}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}
