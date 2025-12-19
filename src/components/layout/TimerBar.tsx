import { Play, Square, Clock } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { formatDuration } from '@/lib/timeUtils';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function TimerBar() {
  const { timerState, stopTimer } = useApp();

  if (!timerState.isRunning) {
    return null;
  }

  return (
    <div className="bg-card border-b border-border px-6 py-3 flex items-center justify-between fade-in">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-timer timer-pulse" />
          <span className="text-sm font-medium text-muted-foreground">Recording</span>
        </div>
        <div className="h-4 w-px bg-border" />
        <div>
          <p className="font-medium text-sm">{timerState.currentTaskTitle}</p>
          <p className="text-xs text-muted-foreground">{timerState.currentProject}</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className={cn(
          "flex items-center gap-2 px-4 py-2 rounded-lg",
          "bg-timer text-timer-foreground font-mono text-lg font-semibold"
        )}>
          <Clock className="h-4 w-4" />
          {formatDuration(timerState.elapsedSeconds)}
        </div>
        <Button
          variant="destructive"
          size="sm"
          onClick={stopTimer}
          className="gap-2"
        >
          <Square className="h-4 w-4" />
          Stop
        </Button>
      </div>
    </div>
  );
}
