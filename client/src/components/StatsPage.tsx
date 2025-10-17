import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart3, TrendingUp, Download, Calendar } from "lucide-react";
import { useMemo, useState } from "react";
import { useStoreSelector } from "@/hooks/useStore";
import { listTasks } from "@/lib/store";
import { exportRecordsToCSV, exportRecordsToXLS, exportStatsAsJpeg } from "@/lib/export";

interface StatsPageProps {
  className?: string;
}

// Mock stats data - todo: remove mock functionality
const mockStats = {
  thisWeek: {
    completed: 8,
    pending: 3,
    totalTime: "12h 30m",
    streak: 4
  },
  thisMonth: {
    completed: 24,
    pending: 6,
    totalTime: "48h 15m",
    streak: 7
  },
  mostDoneTasks: [
    { name: "Do laundry", count: 12 },
    { name: "Wash dishes", count: 10 },
    { name: "Apply for jobs", count: 8 },
    { name: "Exercise", count: 6 }
  ],
  weeklyData: [
    { day: "Mon", completed: 3, pending: 1 },
    { day: "Tue", completed: 2, pending: 2 },
    { day: "Wed", completed: 4, pending: 0 },
    { day: "Thu", completed: 1, pending: 3 },
    { day: "Fri", completed: 2, pending: 1 },
    { day: "Sat", completed: 0, pending: 2 },
    { day: "Sun", completed: 1, pending: 1 }
  ]
};

export default function StatsPage({ className }: StatsPageProps) {
  const [timeRange, setTimeRange] = useState("week");
  const tasks = useStoreSelector(() => listTasks());

  const currentStats = timeRange === "week" ? mockStats.thisWeek : mockStats.thisMonth;

  const generateBriefing = () => {
    const period = timeRange === "week" ? "this week" : "this month";
    const { completed, pending, totalTime, streak } = currentStats;
    
    return `${period === "this week" ? "This week" : "This month"}, you've completed ${completed} tasks and spent ${totalTime} being productive. You're on a ${streak}-day streak! ${pending > 0 ? `You still have ${pending} tasks pending.` : "All caught up!"} Keep up the excellent work!`;
  };

  return (
    <div className={`space-y-6 pb-20 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">Statistics</h1>
        <div className="flex gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32" data-testid="time-range-select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="sm"
            data-testid="export-stats"
            onClick={() => {
              const weekly = mockStats.weeklyData.map((d) => ({ label: d.day, completed: d.completed, pending: d.pending }));
              exportStatsAsJpeg("Weekly Progress", weekly);
            }}
          >
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Statistics Briefing */}
      <Card>
        <CardHeader>
          <CardTitle className="font-display text-lg flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Performance Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-foreground leading-relaxed">
            {generateBriefing()}
          </p>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold font-mono text-green-600 mb-1">
              {currentStats.completed}
            </div>
            <div className="text-sm text-muted-foreground">
              Tasks Completed
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold font-mono text-orange-600 mb-1">
              {currentStats.pending}
            </div>
            <div className="text-sm text-muted-foreground">
              Tasks Pending
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold font-mono text-blue-600 mb-1">
              {currentStats.totalTime}
            </div>
            <div className="text-sm text-muted-foreground">
              Total Time
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-3xl font-bold font-mono text-purple-600 mb-1">
              {currentStats.streak}
            </div>
            <div className="text-sm text-muted-foreground">
              Day Streak
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Weekly Progress Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="font-display text-lg flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            {timeRange === "week" ? "Weekly" : "Monthly"} Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Simple Bar Chart */}
            <div className="grid grid-cols-7 gap-2">
              {mockStats.weeklyData.map((day, index) => {
                const total = day.completed + day.pending;
                const maxHeight = Math.max(...mockStats.weeklyData.map(d => d.completed + d.pending));
                const completedHeight = total > 0 ? (day.completed / maxHeight) * 100 : 0;
                const pendingHeight = total > 0 ? (day.pending / maxHeight) * 100 : 0;
                
                return (
                  <div key={day.day} className="flex flex-col items-center space-y-2">
                    <div className="w-8 h-24 bg-muted rounded relative overflow-hidden">
                      <div
                        className="absolute bottom-0 w-full bg-green-500 transition-all"
                        style={{ height: `${completedHeight}%` }}
                      />
                      <div
                        className="absolute bg-orange-500 w-full transition-all"
                        style={{ 
                          height: `${pendingHeight}%`,
                          bottom: `${completedHeight}%`
                        }}
                      />
                    </div>
                    <div className="text-xs font-mono text-muted-foreground">
                      {day.day}
                    </div>
                    <div className="text-xs font-mono font-bold">
                      {total}
                    </div>
                  </div>
                );
              })}
            </div>
            
            {/* Legend */}
            <div className="flex justify-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded" />
                <span>Completed</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-orange-500 rounded" />
                <span>Pending</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Most Done Tasks */}
      <Card>
        <CardHeader>
          <CardTitle className="font-display text-lg">Most Completed Tasks</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {mockStats.mostDoneTasks.map((task, index) => (
              <div key={task.name} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">
                    {index + 1}
                  </div>
                  <span className="font-medium">{task.name}</span>
                </div>
                <div className="font-mono font-bold text-primary">
                  {task.count}x
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Export Options */}
      <Card>
        <CardHeader>
          <CardTitle className="font-display text-lg">Export Data</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Button
              variant="outline"
              className="justify-start"
              data-testid="export-charts"
              onClick={() => {
                const weekly = mockStats.weeklyData.map((d) => ({ label: d.day, completed: d.completed, pending: d.pending }));
                exportStatsAsJpeg("Weekly Progress", weekly);
              }}
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              Export Charts as JPG
            </Button>
            <Button
              variant="outline"
              className="justify-start"
              data-testid="export-csv"
              onClick={() => {
                const headers = ["title", "status", "priority", "due", "reminder"];
                const rows = tasks.map((t) => [t.title, t.status, t.priority, t.dueLabel || "", t.reminderTimeLabel || ""]);
                exportRecordsToCSV("clockwork_tasks.csv", headers, rows);
              }}
            >
              <Download className="h-4 w-4 mr-2" />
              Export as CSV
            </Button>
            <Button
              variant="outline"
              className="justify-start"
              data-testid="export-xlsx"
              onClick={() => {
                const headers = ["title", "status", "priority", "due", "reminder"];
                const rows = tasks.map((t) => [t.title, t.status, t.priority, t.dueLabel || "", t.reminderTimeLabel || ""]);
                exportRecordsToXLS("clockwork_tasks.xls", "Tasks", headers, rows);
              }}
            >
              <Calendar className="h-4 w-4 mr-2" />
              Export as XLSX
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}