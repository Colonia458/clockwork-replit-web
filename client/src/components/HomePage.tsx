import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Plus } from "lucide-react";
import MiniCalendar from "./MiniCalendar";
import TaskCard from "./TaskCard";
import { useEffect, useMemo, useState } from "react";
import { useStoreSelector } from "@/hooks/useStore";
import { listTasks } from "@/lib/store";
import { Task } from "@/lib/types";
import { exportTaskAsJpeg } from "@/lib/export";

interface HomePageProps {
  userName?: string;
  onAddTask?: () => void;
  onStartTask?: (taskId: string) => void;
}

// Derive tasks from local store

export default function HomePage({ userName = "User", onAddTask, onStartTask }: HomePageProps) {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const today = new Date();

  const storeTasks = useStoreSelector(() => listTasks());
  const todayTasks = useMemo(() => {
    return storeTasks
      .filter((t) => (t.dueLabel || "").toLowerCase() === "today")
      .map((t) => ({
        id: t.id,
        title: t.title,
        duration: t.durationLabel || "",
        dueDate: t.dueLabel || "",
        priority: t.priority,
        status: t.status,
        image: t.imageUrl,
      }));
  }, [storeTasks]);

  // Format the greeting message
  const formatGreeting = () => {
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const months = ["January", "February", "March", "April", "May", "June", 
                   "July", "August", "September", "October", "November", "December"];
    
    const dayName = days[today.getDay()];
    const day = today.getDate();
    const month = months[today.getMonth()];
    const year = today.getFullYear();
    
    const suffix = day === 1 || day === 21 || day === 31 ? "st" :
                   day === 2 || day === 22 ? "nd" :
                   day === 3 || day === 23 ? "rd" : "th";
    
    return `Welcome, ${userName}. It is ${dayName} the ${day}${suffix} of ${month}, ${year}.`;
  };

  const formatTaskBriefing = () => {
    if (todayTasks.length === 0) {
      return "You have no tasks scheduled for today. Great job staying on top of things!";
    }
    
    const taskCount = todayTasks.length;
    const taskText = taskCount === 1 ? "task" : "tasks";
    
    return `You have ${taskCount} ${taskText} today.`;
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Header with User Avatar */}
      <div className="flex items-center justify-between p-4 bg-card rounded-lg border">
        <div className="flex-1">
          <h1 className="font-display text-xl font-bold text-foreground mb-1">
            Clockwork
          </h1>
          <p className="text-sm text-muted-foreground">
            {formatGreeting()}
          </p>
        </div>
        <Avatar className="h-12 w-12">
          <AvatarImage src="" alt={userName} />
          <AvatarFallback className="bg-primary text-primary-foreground font-bold">
            {userName.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
      </div>

      {/* Briefing Card */}
      <Card>
        <CardHeader>
          <CardTitle className="font-display text-lg">Daily Briefing</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-foreground mb-4">
            {formatTaskBriefing()}
          </p>
          
          {todayTasks.length > 0 && (
            <div className="space-y-2">
              {todayTasks.map((task) => (
                <div key={task.id} className="p-3 bg-muted rounded-lg">
                  <p className="text-sm">
                    <span className="font-medium">Have you done "{task.title}" yet?</span>
                    <br />
                    <span className="text-muted-foreground">
                      It is due {task.dueDate.toLowerCase()}. {task.dueDate === "Today" ? "Better get started!" : ""}
                    </span>
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Calendar and Tasks Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Mini Calendar */}
        <MiniCalendar
          month={selectedDate.getMonth()}
          year={selectedDate.getFullYear()}
          onDateSelect={setSelectedDate}
          onMonthChange={(month, year) => setSelectedDate(new Date(year, month, 1))}
          dayStatuses={{
            [`${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-05`]: "completed",
            [`${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-12`]: "due",
            [`${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-20`]: "overdue",
          }}
        />

        {/* Quick Add */}
        <Card className="flex items-center justify-center">
          <CardContent className="p-6 text-center">
            <Button
              size="lg"
              className="rounded-full w-16 h-16 mb-4"
              onClick={onAddTask}
              data-testid="quick-add-task"
            >
              <Plus className="h-8 w-8" />
            </Button>
            <p className="font-medium">Add New Task</p>
            <p className="text-sm text-muted-foreground">Create a new task or reminder</p>
          </CardContent>
        </Card>
      </div>

      {/* Today's Tasks */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">Today's Tasks</h2>
          <Button variant="outline" size="sm" data-testid="view-all-tasks">
            View All
          </Button>
        </div>
        
        {todayTasks.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground">No tasks for today</p>
              <Button 
                variant="outline" 
                className="mt-4"
                onClick={onAddTask}
                data-testid="add-first-task"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Task
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {todayTasks.map((task) => (
              <TaskCard
                key={task.id}
                {...task}
                onStart={() => onStartTask?.(task.id)}
                onExport={() => {
                  const t = storeTasks.find((x) => x.id === task.id);
                  if (t) exportTaskAsJpeg(t);
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}