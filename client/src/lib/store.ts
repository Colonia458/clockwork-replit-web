import { ClockworkStore, Task, Reminder, Dataset, Routine, Settings, Presets, DatasetRow } from "./types";

const STORAGE_KEY = "clockwork_store_v1";

type Listener = () => void;
const listeners = new Set<Listener>();

const defaultPresets: Presets = {
  taskTitles: ["Do laundry", "Wash utensils", "Clean compound", "Apply for jobs", "Iron clothes"],
  taskDurations: ["10m", "30m", "1h", "2h", "Pomodoro"],
  taskDueOptions: ["Today", "Tomorrow", "In 2 days"],
  reminderTimes: ["10am", "12pm", "2pm", "4pm"],
  reminderItems: ["Homework", "Meetup with person", "Online meeting", "Follow-up on Job Application", "Create poster document"],
  datasetTypes: ["Electricity meter readings"],
  datasetFrequencies: ["Daily", "Weekly", "Monthly", "3 days a week", "For a short period"],
};

const defaultSettings: Settings = {
  googleSheetsSyncEnabled: false,
  googleCalendarSyncEnabled: false,
  highContrastMode: false,
};

function nowISO() {
  return new Date().toISOString();
}

function load(): ClockworkStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) throw new Error("no store");
    const parsed = JSON.parse(raw) as ClockworkStore;
    // Backfill new fields if needed
    parsed.presets ||= defaultPresets;
    parsed.settings ||= defaultSettings;
    parsed.routines ||= {} as any;
    return parsed;
  } catch {
    const initial: ClockworkStore = {
      tasks: {},
      reminders: {},
      datasets: {},
      routines: {},
      settings: defaultSettings,
      presets: defaultPresets,
    };
    save(initial);
    return initial;
  }
}

function save(store: ClockworkStore) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

function notify() {
  for (const l of listeners) l();
}

export function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getStore(): ClockworkStore {
  return load();
}

export function setSettings(partial: Partial<Settings>) {
  const s = load();
  s.settings = { ...s.settings, ...partial };
  save(s);
  notify();
}

export function addTask(input: Partial<Task> & { title: string }): Task {
  const s = load();
  const id = crypto.randomUUID();
  const task: Task = {
    id,
    title: input.title,
    durationLabel: input.durationLabel,
    durationMinutes: input.durationMinutes,
    dueLabel: input.dueLabel,
    reminderTimeLabel: input.reminderTimeLabel,
    priority: input.priority || "medium",
    status: input.status || "pending",
    imageUrl: input.imageUrl,
    createdAt: nowISO(),
    updatedAt: nowISO(),
  };
  s.tasks[id] = task;
  save(s);
  notify();
  return task;
}

export function updateTask(id: string, partial: Partial<Task>) {
  const s = load();
  const t = s.tasks[id];
  if (!t) return;
  s.tasks[id] = { ...t, ...partial, updatedAt: nowISO() };
  save(s);
  notify();
}

export function removeTask(id: string) {
  const s = load();
  delete s.tasks[id];
  save(s);
  notify();
}

export function listTasks(): Task[] {
  const s = load();
  return Object.values(s.tasks).sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
}

export function addReminder(input: Partial<Reminder> & { title: string }): Reminder {
  const s = load();
  const id = crypto.randomUUID();
  const rem: Reminder = {
    id,
    title: input.title,
    dueLabel: input.dueLabel,
    reminderTimeLabel: input.reminderTimeLabel,
    priority: input.priority || "medium",
    status: input.status || "scheduled",
    imageUrl: input.imageUrl,
    createdAt: nowISO(),
    updatedAt: nowISO(),
  };
  s.reminders[id] = rem;
  save(s);
  notify();
  return rem;
}

export function listReminders(): Reminder[] {
  const s = load();
  return Object.values(s.reminders).sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
}

export function addDataset(input: { name: string; fields: string[]; frequency: string }): Dataset {
  const s = load();
  const id = crypto.randomUUID();
  const ds: Dataset = {
    id,
    name: input.name,
    fields: input.fields.map((f) => ({ name: f })),
    frequency: input.frequency,
    rows: [],
    createdAt: nowISO(),
    updatedAt: nowISO(),
  };
  s.datasets[id] = ds;
  save(s);
  notify();
  return ds;
}

export function addDatasetRow(datasetId: string, values: Record<string, string | number | null>): DatasetRow | undefined {
  const s = load();
  const ds = s.datasets[datasetId];
  if (!ds) return;
  const row: DatasetRow = { id: crypto.randomUUID(), createdAt: nowISO(), values };
  ds.rows.push(row);
  ds.updatedAt = nowISO();
  save(s);
  notify();
  return row;
}

export function listDatasets(): Dataset[] {
  const s = load();
  return Object.values(s.datasets).sort((a, b) => (a.name.localeCompare(b.name)));
}

// Presets persistence for onboarding custom additions
export function addPresetValue<K extends keyof Presets>(key: K, value: string) {
  const s = load();
  const arr = [...new Set([...(s.presets[key] as string[]), value])];
  (s.presets[key] as any) = arr;
  save(s);
  notify();
}
