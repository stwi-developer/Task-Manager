import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import { Download, FileSpreadsheet, Calendar, Filter } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DateFilter } from '@/types/task';
import { filterEntriesByDate, formatHoursMinutes, groupEntriesByDate } from '@/lib/timeUtils';
import { cn } from '@/lib/utils';
import * as XLSX from 'xlsx';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const filterLabels: Record<DateFilter, string> = {
  today: "Today",
  yesterday: "Yesterday",
  this_week: "This Week",
  this_month: "This Month",
  custom: "Custom Range",
};

export function Reports() {
  const { timeEntries, tasks } = useApp();
  const [dateFilter, setDateFilter] = useState<DateFilter>('this_week');

  const filteredEntries = filterEntriesByDate(timeEntries, dateFilter);
  const groupedEntries = groupEntriesByDate(filteredEntries);
  const sortedDates = Object.keys(groupedEntries).sort((a, b) => b.localeCompare(a));

  const totalSeconds = filteredEntries.reduce((sum, entry) => sum + entry.duration, 0);
  const billableSeconds = filteredEntries.filter(e => e.billable).reduce((sum, e) => sum + e.duration, 0);

  // Group by task for summary
  const taskSummary = filteredEntries.reduce((acc, entry) => {
    if (!acc[entry.taskId]) {
      acc[entry.taskId] = {
        taskTitle: entry.taskTitle,
        project: entry.project,
        totalSeconds: 0,
        entries: 0,
      };
    }
    acc[entry.taskId].totalSeconds += entry.duration;
    acc[entry.taskId].entries += 1;
    return acc;
  }, {} as Record<string, { taskTitle: string; project: string; totalSeconds: number; entries: number }>);

  const exportToExcel = () => {
    // Prepare data for Excel
    const data = filteredEntries.map(entry => ({
      Date: format(parseISO(entry.date), 'dd-MMM-yyyy'),
      Task: entry.taskTitle,
      Project: entry.project,
      Type: entry.billable ? 'Billable' : 'Non-billable',
      'Start Time': entry.startTime ? format(new Date(entry.startTime), 'HH:mm') : '-',
      'End Time': entry.endTime ? format(new Date(entry.endTime), 'HH:mm') : '-',
      'Duration (HH:MM)': formatHoursMinutes(entry.duration),
      'Duration (Hours)': (entry.duration / 3600).toFixed(2),
    }));

    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(data);

    // Add summary row
    const summaryData = [
      {},
      { Date: 'SUMMARY' },
      { Date: 'Total Hours', Task: (totalSeconds / 3600).toFixed(2) },
      { Date: 'Billable Hours', Task: (billableSeconds / 3600).toFixed(2) },
      { Date: 'Total Entries', Task: filteredEntries.length.toString() },
    ];
    XLSX.utils.sheet_add_json(ws, summaryData, { origin: -1, skipHeader: true });

    // Add column widths
    ws['!cols'] = [
      { width: 15 }, { width: 40 }, { width: 20 }, { width: 12 },
      { width: 12 }, { width: 12 }, { width: 15 }, { width: 15 },
    ];

    XLSX.utils.book_append_sheet(wb, ws, 'Time Report');

    // Task Summary Sheet
    const taskData = Object.values(taskSummary).map(task => ({
      Task: task.taskTitle,
      Project: task.project,
      'Total Entries': task.entries,
      'Total Hours': (task.totalSeconds / 3600).toFixed(2),
    }));
    const ws2 = XLSX.utils.json_to_sheet(taskData);
    ws2['!cols'] = [{ width: 40 }, { width: 20 }, { width: 15 }, { width: 15 }];
    XLSX.utils.book_append_sheet(wb, ws2, 'Task Summary');

    // Download
    const filename = `time-report-${filterLabels[dateFilter].toLowerCase().replace(' ', '-')}-${format(new Date(), 'yyyy-MM-dd')}.xlsx`;
    XLSX.writeFile(wb, filename);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Reports</h1>
          <p className="text-muted-foreground mt-1">View and export your time tracking data</p>
        </div>
        <Button onClick={exportToExcel} className="gap-2">
          <Download className="h-4 w-4" />
          Export to Excel
        </Button>
      </div>

      {/* Filters & Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Filter Card */}
        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">Date Range</span>
          </div>
          <Select value={dateFilter} onValueChange={(v) => setDateFilter(v as DateFilter)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="yesterday">Yesterday</SelectItem>
              <SelectItem value="this_week">This Week</SelectItem>
              <SelectItem value="this_month">This Month</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Summary Cards */}
        <div className="bg-card border border-border rounded-lg p-4">
          <p className="text-sm text-muted-foreground mb-1">Total Hours</p>
          <p className="text-2xl font-bold text-primary">{formatHoursMinutes(totalSeconds)}</p>
        </div>
        <div className="bg-card border border-border rounded-lg p-4">
          <p className="text-sm text-muted-foreground mb-1">Billable Hours</p>
          <p className="text-2xl font-bold text-success">{formatHoursMinutes(billableSeconds)}</p>
        </div>
        <div className="bg-card border border-border rounded-lg p-4">
          <p className="text-sm text-muted-foreground mb-1">Total Entries</p>
          <p className="text-2xl font-bold text-foreground">{filteredEntries.length}</p>
        </div>
      </div>

      {/* Task Summary */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="font-semibold">Task Summary</h2>
          <Badge variant="outline">{filterLabels[dateFilter]}</Badge>
        </div>
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead>Task</TableHead>
              <TableHead>Project</TableHead>
              <TableHead className="text-center">Entries</TableHead>
              <TableHead className="text-right">Total Hours</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Object.values(taskSummary).length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-12 text-muted-foreground">
                  <FileSpreadsheet className="h-12 w-12 mx-auto mb-4 opacity-30" />
                  <p>No time entries for this period</p>
                </TableCell>
              </TableRow>
            ) : (
              Object.values(taskSummary)
                .sort((a, b) => b.totalSeconds - a.totalSeconds)
                .map((task, index) => (
                  <TableRow key={index} className="fade-in">
                    <TableCell className="font-medium">{task.taskTitle}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{task.project}</Badge>
                    </TableCell>
                    <TableCell className="text-center">{task.entries}</TableCell>
                    <TableCell className="text-right font-mono font-medium text-primary">
                      {formatHoursMinutes(task.totalSeconds)}
                    </TableCell>
                  </TableRow>
                ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Daily Breakdown */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="font-semibold">Daily Breakdown</h2>
        </div>
        <div className="divide-y divide-border">
          {sortedDates.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Calendar className="h-12 w-12 mx-auto mb-4 opacity-30" />
              <p>No entries for the selected period</p>
            </div>
          ) : (
            sortedDates.map(date => {
              const entries = groupedEntries[date];
              const dayTotal = entries.reduce((sum, e) => sum + e.duration, 0);
              return (
                <div key={date} className="px-6 py-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{format(parseISO(date), 'EEEE, MMM dd, yyyy')}</span>
                    </div>
                    <span className="font-bold text-primary">{formatHoursMinutes(dayTotal)}</span>
                  </div>
                  <div className="space-y-2 pl-7">
                    {entries.map(entry => (
                      <div key={entry.id} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <span className="text-foreground">{entry.taskTitle}</span>
                          <Badge variant="outline" className="text-xs">{entry.project}</Badge>
                        </div>
                        <span className="font-mono text-muted-foreground">{formatHoursMinutes(entry.duration)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
