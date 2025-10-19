import { Task } from "./types";
import { listTasks, updateTask } from "./store";

function parseRelativeDate(label?: string): Date | undefined {
  if (!label) return undefined;
  const now = new Date();
  const base = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (/^today$/i.test(label)) return base;
  if (/^tomorrow$/i.test(label)) {
    const d = new Date(base);
    d.setDate(d.getDate() + 1);
    return d;
  }
  const inMatch = label.match(/In\s+(\d+)\s+days?/i);
  if (inMatch) {
    const d = new Date(base);
    d.setDate(d.getDate() + parseInt(inMatch[1], 10));
    return d;
  }
  // ISO date
  if (/^\d{4}-\d{2}-\d{2}$/.test(label)) {
    const [y, m, dd] = label.split("-").map(Number);
    return new Date(y, m - 1, dd);
  }
  return undefined;
}

function parseTimeLabel(time?: string): { hours: number; minutes: number } | undefined {
  if (!time) return undefined;
  const m1 = time.match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)$/i);
  if (m1) {
    let h = parseInt(m1[1], 10);
    const mi = m1[2] ? parseInt(m1[2], 10) : 0;
    const ampm = m1[3].toLowerCase();
    if (ampm === "pm" && h < 12) h += 12;
    if (ampm === "am" && h === 12) h = 0;
    return { hours: h, minutes: mi };
  }
  const m2 = time.match(/^(\d{1,2}):(\d{2})$/);
  if (m2) return { hours: parseInt(m2[1], 10), minutes: parseInt(m2[2], 10) };
  return undefined;
}

function getScheduledDate(task: Task): Date | undefined {
  const date = parseRelativeDate(task.dueLabel);
  const time = parseTimeLabel(task.reminderTimeLabel);
  if (!date || !time) return undefined;
  date.setHours(time.hours, time.minutes, 0, 0);
  return date;
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (!("Notification" in window)) return false;
  if (Notification.permission === "granted") return true;
  const res = await Notification.requestPermission();
  return res === "granted";
}

let polling = false;
let pollTimer: number | undefined;
const seenKey = "clockwork_seen_notifications_v1";

function loadSeen(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(seenKey) || "{}");
  } catch {
    return {};
  }
}
function saveSeen(seen: Record<string, number>) {
  localStorage.setItem(seenKey, JSON.stringify(seen));
}

export function initNotificationPolling() {
  if (polling) return;
  polling = true;
  const tick = async () => {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    const tasks = listTasks();
    const now = Date.now();
    const seen = loadSeen();
    for (const t of tasks) {
      if (t.status === "completed") continue;
      const when = getScheduledDate(t)?.getTime();
      if (!when) continue;
      if (when <= now && now - (seen[t.id] || 0) > 60_000) {
        try {
          const n = new Notification(t.title, {
            body: `Due ${t.dueLabel || ""}${t.reminderTimeLabel ? ` • ${t.reminderTimeLabel}` : ""}`.trim(),
            icon: t.imageUrl || "/attached_assets/generated_images/Timer_icon_acb6c000.png",
          });
          n.onclick = () => {
            updateTask(t.id, { status: "completed" });
            window.focus();
          };
          seen[t.id] = now;
        } catch {
          // ignore
        }
      }
    }
    saveSeen(seen);
  };
  // initial
  tick();
  // every minute
  pollTimer = window.setInterval(tick, 60_000) as unknown as number;
}

export function stopNotificationPolling() {
  if (pollTimer) window.clearInterval(pollTimer);
  polling = false;
}
