import { useState } from 'react';
import { format, parseISO, subDays, addDays } from 'date-fns';
import { ChevronLeft, ChevronRight, Calendar, Clock, Trash2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatHoursMinutes, getDateString, getTotalSecondsForDate } from '@/lib/timeUtils';
import { cn } from '@/lib/utils';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export function TimeLogs() {
  const { timeEntries, deleteTimeEntry, timerState } = useApp();
  const [selectedDate, setSelectedDate] = useState(new Date());

  const dateString = getDateString(selectedDate);
  const entriesForDate = timeEntries.filter(entry => entry.date === dateString);
  const totalSeconds = getTotalSecondsForDate(timeEntries, dateString);

  const goToPrevDay = () => setSelectedDate(prev => subDays(prev, 1));
  const goToNextDay = () => setSelectedDate(prev => addDays(prev, 1));
  const goToToday = () => setSelectedDate(new Date());

  const isToday = dateString === getDateString(new Date());

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Time Logs</h1>
          <p className="text-muted-foreground mt-1">Track time spent on each task</p>
        </div>
      </div>

      {/* Date Navigation */}
      <div className="flex items-center justify-between bg-card border border-border rounded-lg p-4">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={goToPrevDay}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={goToNextDay}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <div className="flex items-center gap-2 ml-4 px-4 py-2 bg-secondary rounded-lg">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">{format(selectedDate, 'dd-MMM-yyyy')}</span>
          </div>
          {!isToday && (
            <Button variant="ghost" size="sm" onClick={goToToday}>
              Today
            </Button>
          )}
        </div>

        {/* Timer Status */}
        {timerState.isRunning && (
          <div className="flex items-center gap-2 px-4 py-2 bg-timer text-timer-foreground rounded-lg">
            <div className="h-2 w-2 rounded-full bg-timer-foreground timer-pulse" />
            <span className="text-sm font-medium">Timer Running</span>
          </div>
        )}
      </div>

      {/* Time Entries Table */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="w-12"></TableHead>
              <TableHead>Task</TableHead>
              <TableHead>Project</TableHead>
              <TableHead>Type</TableHead>
              <TableHead className="text-right">Duration</TableHead>
              <TableHead className="w-20"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {/* Date Header Row */}
            <TableRow className="bg-primary/5 hover:bg-primary/5">
              <TableCell colSpan={4} className="font-medium text-foreground">
                {format(selectedDate, 'MMM dd, yyyy')}
              </TableCell>
              <TableCell className="text-right font-bold text-primary">
                {formatHoursMinutes(totalSeconds)}
              </TableCell>
              <TableCell></TableCell>
            </TableRow>

            {entriesForDate.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                  <Clock className="h-12 w-12 mx-auto mb-4 opacity-30" />
                  <p>No time entries for this date</p>
                  <p className="text-sm mt-1">Start a timer from the Tasks page to log time</p>
                </TableCell>
              </TableRow>
            ) : (
              entriesForDate.map((entry, index) => (
                <TableRow key={entry.id} className="fade-in" style={{ animationDelay: `${index * 50}ms` }}>
                  <TableCell>
                    <input type="checkbox" className="rounded border-border" />
                  </TableCell>
                  <TableCell>
                    <span className="font-medium text-primary hover:underline cursor-pointer">
                      {entry.taskTitle}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{entry.project}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={cn(
                      entry.billable 
                        ? "bg-success/10 text-success border-success/20" 
                        : "bg-muted text-muted-foreground"
                    )}>
                      {entry.billable ? 'Billable' : 'Non-billable'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono text-primary font-medium">
                    {formatHoursMinutes(entry.duration)}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => deleteTimeEntry(entry.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {/* Summary Footer */}
        <div className="flex items-center justify-end gap-8 px-6 py-4 border-t border-border bg-muted/30">
          <div className="text-right">
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Total</p>
            <p className="text-lg font-bold text-primary">{formatHoursMinutes(totalSeconds)} Hrs</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Submitted</p>
            <p className="text-lg font-bold text-success">00:00 Hrs</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Not Submitted</p>
            <p className="text-lg font-bold text-warning">{formatHoursMinutes(totalSeconds)} Hrs</p>
          </div>
        </div>
      </div>
    </div>
  );
}
