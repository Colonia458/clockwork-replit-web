import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState } from "react";

// Components
import BottomNavigation from "./components/BottomNavigation";
import HomePage from "./components/HomePage";
import TasksPage from "./components/TasksPage";
import Timer from "./components/Timer";
import StatsPage from "./components/StatsPage";
import OnboardingFlow from "./components/OnboardingFlow";
import TaskPlayer from "./components/TaskPlayer";
import { addTask } from "@/lib/store";
import { exportTaskAsJpeg } from "@/lib/export";
import { initNotificationPolling, requestNotificationPermission } from "@/lib/notifications";
import { useEffect } from "react";

// Placeholder components for missing pages
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Bell, Database } from "lucide-react";

// Simple placeholder pages
function RemindersPage() {
  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">Reminders</h1>
        <Button data-testid="add-reminder-button">
          <Plus className="h-4 w-4 mr-2" />
          Add Reminder
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="font-display text-lg flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Your Reminders
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Set up reminders for important events, meetings, and deadlines.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function DataPage() {
  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">Data</h1>
        <Button data-testid="add-dataset-button">
          <Plus className="h-4 w-4 mr-2" />
          Add Dataset
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="font-display text-lg flex items-center gap-2">
            <Database className="h-5 w-5" />
            Your Datasets
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Create and manage datasets like electricity readings, expenses, or any regular data collection.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function Router() {
  const [activeTab, setActiveTab] = useState("home");
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardingType, setOnboardingType] = useState<"task" | "reminder" | "dataset">("task");
  const [showTaskPlayer, setShowTaskPlayer] = useState(false);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);

  useEffect(() => {
    requestNotificationPermission().then(() => initNotificationPolling());
  }, []);

  const handleAddTask = () => {
    setOnboardingType("task");
    setShowOnboarding(true);
  };

  const handleStartTask = (taskId: string) => {
    setActiveTaskId(taskId);
    setShowTaskPlayer(true);
  };

  const handleCompleteOnboarding = async (data: any) => {
    const t = addTask({
      title: data.title,
      durationLabel: data.duration,
      dueLabel: data.dueDate,
      reminderTimeLabel: data.reminderTime,
      priority: "medium",
      status: "pending",
      imageUrl: data.hasImage ? "/attached_assets/generated_images/Timer_icon_acb6c000.png" : undefined,
    });
    setShowOnboarding(false);
    if (data._export === true) {
      await exportTaskAsJpeg(t);
    }
  };

  const renderCurrentPage = () => {
    switch (activeTab) {
      case "home":
        return (
          <HomePage 
            userName="User"
            onAddTask={handleAddTask}
            onStartTask={handleStartTask}
          />
        );
      case "tasks":
        return (
          <TasksPage 
            onAddTask={handleAddTask}
            onStartTask={handleStartTask}
          />
        );
      case "reminders":
        return <RemindersPage />;
      case "data":
        return <DataPage />;
      case "stats":
        return <StatsPage />;
      case "timer":
        return (
          <div className="pb-20">
            <div className="container mx-auto p-4">
              <Timer />
            </div>
          </div>
        );
      default:
        return <HomePage userName="User" onAddTask={handleAddTask} onStartTask={handleStartTask} />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Main Content */}
      <div className="container mx-auto p-4">
        {renderCurrentPage()}
      </div>

      {/* Bottom Navigation */}
      <BottomNavigation 
        activeTab={activeTab} 
        onTabChange={setActiveTab}
      />

      {/* Onboarding Flow Modal */}
      {showOnboarding && (
        <OnboardingFlow
          type={onboardingType}
          onComplete={handleCompleteOnboarding}
          onCancel={() => setShowOnboarding(false)}
        />
      )}

      {/* Task Player Modal */}
      {showTaskPlayer && activeTaskId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <TaskPlayer
            taskTitle="Do laundry" // Would get from task data
            taskImage="/attached_assets/generated_images/Laundry_task_icon_842997b1.png"
            totalDuration={30}
            onPause={() => console.log('Task paused')}
            onResume={() => console.log('Task resumed')}
            onComplete={() => {
              console.log('Task completed');
              setShowTaskPlayer(false);
              setActiveTaskId(null);
            }}
            onAddTime={() => console.log('Add more time')}
            onClose={() => {
              setShowTaskPlayer(false);
              setActiveTaskId(null);
            }}
          />
        </div>
      )}
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;