export type Priority = "low" | "medium" | "high";
export type TaskStatus = "pending" | "in-progress" | "completed";

export interface Task {
  id: string;
  title: string;
  durationLabel?: string; // e.g., "30m", "1h", "Pomodoro"
  durationMinutes?: number;
  dueLabel?: string; // e.g., "Today", "Tomorrow", ISO date if custom
  reminderTimeLabel?: string; // e.g., "10am" or HH:mm
  priority: Priority;
  status: TaskStatus;
  imageUrl?: string;
  createdAt: string; // ISO
  updatedAt: string; // ISO
}

export interface Reminder {
  id: string;
  title: string;
  dueLabel?: string; // e.g., "Today", "Tomorrow", ISO date if custom
  reminderTimeLabel?: string; // e.g., "10am" or HH:mm
  priority?: Priority;
  status: "scheduled" | "done" | "missed";
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DatasetField {
  name: string;
}

export interface DatasetRow {
  id: string;
  createdAt: string; // ISO
  values: Record<string, string | number | null>;
}

export interface Dataset {
  id: string;
  name: string;
  fields: DatasetField[];
  frequency: string; // Daily/Weekly/Monthly/Custom
  rows: DatasetRow[];
  createdAt: string;
  updatedAt: string;
}

export interface Routine {
  id: string;
  name: string;
  taskTemplateIds: string[]; // references to tasks templates (not implemented)
  schedule: string; // human-readable, e.g., "Weekdays 7am"
  createdAt: string;
  updatedAt: string;
}

export interface Settings {
  googleSheetsSyncEnabled: boolean;
  googleCalendarSyncEnabled: boolean;
  highContrastMode: boolean;
}

export interface Presets {
  taskTitles: string[];
  taskDurations: string[]; // e.g., ["10m","30m","1h","2h","Pomodoro"]
  taskDueOptions: string[]; // e.g., ["Today","Tomorrow","In 2 days"]
  reminderTimes: string[]; // e.g., ["10am","12pm","2pm","4pm"]
  reminderItems: string[]; // e.g., ["Homework","Meetup",...]
  datasetTypes: string[];  // e.g., ["Electricity meter readings"]
  datasetFrequencies: string[]; // e.g., ["Daily","Weekly",...]
}

export interface ClockworkStore {
  tasks: Record<string, Task>;
  reminders: Record<string, Reminder>;
  datasets: Record<string, Dataset>;
  routines: Record<string, Routine>;
  settings: Settings;
  presets: Presets;
}
