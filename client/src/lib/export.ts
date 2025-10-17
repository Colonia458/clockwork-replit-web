import { Task } from "./types";

async function saveBlobToPicturesClockwork(blob: Blob, filename: string) {
  // Try File System Access API first
  try {
    // @ts-expect-error: showDirectoryPicker not in all TS lib targets
    if (window.showDirectoryPicker) {
      // @ts-expect-error: showDirectoryPicker not in all TS lib targets
      const dir: FileSystemDirectoryHandle = await window.showDirectoryPicker({ mode: "readwrite" });
      // Try to open/create Clockwork subfolder
      // @ts-expect-error: getDirectoryHandle types
      const subdir = await dir.getDirectoryHandle("Clockwork", { create: true });
      // @ts-expect-error: getFileHandle types
      const fileHandle = await subdir.getFileHandle(filename, { create: true });
      // @ts-expect-error: createWritable types
      const writable = await fileHandle.createWritable();
      await writable.write(blob);
      await writable.close();
      return true;
    }
  } catch (e) {
    // fall through to download
    console.warn("Directory picker failed, falling back to download", e);
  }

  // Fallback: trigger a download, user can save to Pictures/Clockwork
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return false;
}

function parseDurationLabelToMinutes(label?: string): number | undefined {
  if (!label) return undefined;
  if (label.toLowerCase() === "pomodoro") return 25;
  const m = label.match(/(\d+)\s*m/i);
  const h = label.match(/(\d+)\s*h/i);
  if (m) return parseInt(m[1], 10);
  if (h) return parseInt(h[1], 10) * 60;
  return undefined;
}

export async function exportTaskAsJpeg(task: Task, width = 1600, height = 900) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D not supported");

  // Background
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  // Card with soft shadow
  const cardRadius = 32;
  const padding = 64;
  const cardX = padding;
  const cardY = padding;
  const cardW = width - padding * 2;
  const cardH = height - padding * 2;

  // Shadow
  ctx.fillStyle = "rgba(0,0,0,0.08)";
  roundRect(ctx, cardX + 8, cardY + 12, cardW, cardH, cardRadius);

  // Card surface
  ctx.fillStyle = "#FAFAFC";
  roundRect(ctx, cardX, cardY, cardW, cardH, cardRadius);

  // Left image area (album-art style)
  const imageSize = Math.min(cardH - 2 * padding, 560);
  const imageX = cardX + padding;
  const imageY = cardY + padding;

  if (task.imageUrl) {
    try {
      const img = await loadImage(task.imageUrl);
      // draw with rounded corners
      clipRoundedRect(ctx, imageX, imageY, imageSize, imageSize, 24, () => {
        ctx.drawImage(img, imageX, imageY, imageSize, imageSize);
      });
    } catch {
      drawPlaceholder(ctx, imageX, imageY, imageSize, imageSize);
    }
  } else {
    drawPlaceholder(ctx, imageX, imageY, imageSize, imageSize);
  }

  // Text block
  const textX = imageX + imageSize + 48;
  const textY = imageY;

  // Title
  ctx.fillStyle = "#0B0B0F";
  ctx.font = "bold 64px 'Archivo Black', 'Roboto Flex', sans-serif";
  ctx.textBaseline = "top";
  wrapText(ctx, task.title, textX, textY, cardX + cardW - padding - textX, 74);

  // Meta chips
  const chipsY = textY + 200;
  const chips: string[] = [];
  if (task.durationLabel || parseDurationLabelToMinutes(task.durationLabel)) {
    chips.push(task.durationLabel || `${parseDurationLabelToMinutes(task.durationLabel)}m`);
  }
  if (task.dueLabel) chips.push(`Due: ${task.dueLabel}`);
  if (task.reminderTimeLabel) chips.push(`Reminder: ${task.reminderTimeLabel}`);
  chips.push(`Priority: ${capitalize(task.priority)}`);
  chips.push(`Status: ${task.status}`);

  drawChips(ctx, chips, textX, chipsY);

  // Footer branding
  const footerY = cardY + cardH - 72;
  ctx.fillStyle = "#6B46C1"; // lavender/purple accent
  ctx.font = "600 28px 'Roboto Flex', sans-serif";
  ctx.fillText("Clockwork — Your day, in tune.", textX, footerY);

  const blob: Blob = await new Promise((resolve) => canvas.toBlob((b) => resolve(b as Blob), "image/jpeg", 0.95)!);
  const fileNameSafe = task.title.replace(/[^a-z0-9\-\_]+/gi, "_").slice(0, 40);
  const filename = `${fileNameSafe || "task"}_${new Date().toISOString().slice(0,10)}.jpg`;
  await saveBlobToPicturesClockwork(blob, filename);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
}

function clipRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  draw: () => void,
) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.clip();
  draw();
  ctx.restore();
}

function drawPlaceholder(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = "#EDEBFF";
  roundRect(ctx, x, y, w, h, 24);
  ctx.fillStyle = "#6B46C1";
  ctx.font = "bold 96px 'Archivo Black', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("📋", x + w / 2, y + h / 2 + 8);
  ctx.textAlign = "left";
}

function drawChips(ctx: CanvasRenderingContext2D, items: string[], startX: number, startY: number) {
  let x = startX;
  let y = startY;
  const padX = 16;
  const padY = 10;
  const gap = 12;
  ctx.font = "500 28px 'Roboto Mono', monospace";
  for (const label of items) {
    const metrics = ctx.measureText(label);
    const w = metrics.width + padX * 2;
    const h = 44;
    ctx.fillStyle = "#EEE8FF";
    roundRect(ctx, x, y, w, h, 12);
    ctx.fillStyle = "#3F2B96";
    ctx.fillText(label, x + padX, y + h / 2 - 12);
    x += w + gap;
    if (x > startX + 700) { // wrap
      x = startX;
      y += h + gap;
    }
  }
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number) {
  const words = text.split(/\s+/);
  let line = "";
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + " ";
    const metrics = ctx.measureText(testLine);
    const testWidth = metrics.width;
    if (testWidth > maxWidth && n > 0) {
      ctx.fillText(line, x, y);
      line = words[n] + " ";
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trimEnd(), x, y);
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function saveTextFile(filename: string, mimeType: string, content: string) {
  const blob = new Blob([content], { type: mimeType + ";charset=UTF-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportRecordsToCSV(filename: string, headers: string[], rows: (string | number | null | undefined)[][]) {
  const esc = (v: any) => {
    if (v == null) return "";
    const s = String(v);
    if (/[",\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  };
  const lines = [headers.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))];
  const csv = "\ufeff" + lines.join("\n"); // BOM for Excel
  saveTextFile(filename.endsWith(".csv") ? filename : filename + ".csv", "text/csv", csv);
}

// Minimal Excel XML (SpreadsheetML 2003). Saved as .xls; Excel/Numbers open it.
export function exportRecordsToXLS(filename: string, sheetName: string, headers: string[], rows: (string | number | null | undefined)[][]) {
  const xmlHeader = `<?xml version="1.0"?>\n`;
  const workbookOpen = `<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">`;
  const worksheetOpen = `<Worksheet ss:Name="${sheetName}"><Table>`;
  const row = (cells: string[]) => `<Row>${cells.map((c) => `<Cell><Data ss:Type="String">${c}</Data></Cell>`).join("")}</Row>`;
  const headerRow = row(headers.map((h) => String(h)));
  const dataRows = rows.map((r) => row(r.map((v) => (v == null ? "" : String(v))))).join("");
  const worksheetClose = `</Table></Worksheet>`;
  const workbookClose = `</Workbook>`;
  const xml = xmlHeader + workbookOpen + worksheetOpen + headerRow + dataRows + worksheetClose + workbookClose;
  saveTextFile(filename.endsWith(".xls") ? filename : filename + ".xls", "application/vnd.ms-excel", xml);
}

// Simple stats to JPG generator
export function exportStatsAsJpeg(title: string, stats: { label: string; completed: number; pending: number }[], width = 1600, height = 900) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  const padding = 64;
  ctx.fillStyle = "#0B0B0F";
  ctx.font = "bold 56px 'Archivo Black', 'Roboto Flex', sans-serif";
  ctx.fillText(title, padding, padding);
  const chartX = padding;
  const chartY = padding + 80;
  const chartW = width - padding * 2;
  const chartH = height - padding * 2 - 80;
  const max = Math.max(1, ...stats.map((s) => s.completed + s.pending));
  const barWidth = Math.max(20, Math.floor(chartW / stats.length * 0.6));
  const gap = Math.floor((chartW - barWidth * stats.length) / Math.max(1, stats.length - 1));
  let x = chartX;
  stats.forEach((s) => {
    const total = s.completed + s.pending;
    const hCompleted = Math.round((s.completed / max) * chartH);
    const hPending = Math.round((s.pending / max) * chartH);
    // pending background
    ctx.fillStyle = "#FDBA74"; // orange-400
    ctx.fillRect(x, chartY + chartH - hPending, barWidth, hPending);
    // completed stacked
    ctx.fillStyle = "#34D399"; // green-400
    ctx.fillRect(x, chartY + chartH - hPending - hCompleted, barWidth, hCompleted);
    // label
    ctx.fillStyle = "#1F2937"; // slate-800
    ctx.font = "500 24px 'Roboto Mono', monospace";
    ctx.fillText(s.label, x, chartY + chartH + 32);
    x += barWidth + gap;
  });
  canvas.toBlob((blob) => {
    if (!blob) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `clockwork_stats_${new Date().toISOString().slice(0,10)}.jpg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, "image/jpeg", 0.95);
}
