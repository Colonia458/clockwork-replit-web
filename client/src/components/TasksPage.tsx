import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, Filter } from "lucide-react";
import TaskCard from "./TaskCard";
import { useState } from "react";

interface TasksPageProps {
  onAddTask?: () => void;
  onStartTask?: (taskId: string) => void;
}

// Mock tasks data - todo: remove mock functionality
const mockTasks = [
  {
    id: "1",
    title: "Do laundry",
    duration: "30m",
    dueDate: "Today",
    priority: "medium" as const,
    status: "pending" as const,
    image: "/attached_assets/generated_images/Laundry_task_icon_842997b1.png"
  },
  {
    id: "2",
    title: "Wash utensils", 
    duration: "15m",
    dueDate: "Today",
    priority: "low" as const,
    status: "completed" as const,
    image: "/attached_assets/generated_images/Dishes_task_icon_04485357.png"
  },
  {
    id: "3",
    title: "Apply for jobs",
    duration: "2h", 
    dueDate: "Tomorrow",
    priority: "high" as const,
    status: "in-progress" as const,
    image: "/attached_assets/generated_images/Job_application_icon_11f6ac11.png"
  },
  {
    id: "4",
    title: "Iron clothes",
    duration: "45m",
    dueDate: "In 2 days", 
    priority: "low" as const,
    status: "pending" as const
  }
];

export default function TasksPage({ onAddTask, onStartTask }: TasksPageProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("due-date");
  const [filterStatus, setFilterStatus] = useState("all");

  const filteredTasks = mockTasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === "all" || task.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    switch (sortBy) {
      case "priority":
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      case "recently-added":
        return b.id.localeCompare(a.id);
      case "due-date":
      default:
        const dueDateOrder = { "Today": 1, "Tomorrow": 2, "In 2 days": 3 };
        return (dueDateOrder[a.dueDate as keyof typeof dueDateOrder] || 999) - 
               (dueDateOrder[b.dueDate as keyof typeof dueDateOrder] || 999);
    }
  });

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">Tasks</h1>
        <Button onClick={onAddTask} data-testid="add-task-button">
          <Plus className="h-4 w-4 mr-2" />
          Add Task
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="font-display text-lg">Find Tasks</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="search-tasks"
            />
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger data-testid="sort-select">
                <SelectValue placeholder="Sort by..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="due-date">Due Date</SelectItem>
                <SelectItem value="priority">Priority</SelectItem>
                <SelectItem value="recently-added">Recently Added</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger data-testid="filter-select">
                <SelectValue placeholder="Filter by status..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Tasks</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Task Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold font-mono text-primary">
              {mockTasks.length}
            </div>
            <div className="text-sm text-muted-foreground">Total Tasks</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold font-mono text-green-600">
              {mockTasks.filter(t => t.status === "completed").length}
            </div>
            <div className="text-sm text-muted-foreground">Completed</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold font-mono text-blue-600">
              {mockTasks.filter(t => t.status === "in-progress").length}
            </div>
            <div className="text-sm text-muted-foreground">In Progress</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold font-mono text-orange-600">
              {mockTasks.filter(t => t.status === "pending").length}
            </div>
            <div className="text-sm text-muted-foreground">Pending</div>
          </CardContent>
        </Card>
      </div>

      {/* Tasks List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">
            All Tasks ({sortedTasks.length})
          </h2>
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            More Filters
          </Button>
        </div>

        {sortedTasks.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground mb-4">
                {searchQuery || filterStatus !== "all" 
                  ? "No tasks match your search criteria" 
                  : "No tasks yet"}
              </p>
              <Button onClick={onAddTask} data-testid="add-first-task">
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Task
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {sortedTasks.map((task) => (
              <TaskCard
                key={task.id}
                {...task}
                onStart={() => onStartTask?.(task.id)}
                onExport={() => console.log(`Export task ${task.id} as JPG`)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}