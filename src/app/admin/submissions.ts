import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";

export type Submission = Record<string, unknown>;

function randomWord(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const word = value.trim();
  return /^[a-zA-Z]{14,40}$/.test(word)
    && (word.match(/[A-Z]/g) || []).length >= 3
    && (word.match(/[a-z]/g) || []).length >= 3
    && (word.match(/[A-Z](?=[a-z])|[a-z](?=[A-Z])/g) || []).length >= 4;
}

// Only user-entered text counts. Ignore IDs, links, filenames and serial numbers.
export function spamReason(row: Submission): string | undefined {
  const contact = (row.contact ?? {}) as Submission;
  const fields = (row.formData ?? {}) as Submission;
  const signals = [
    row.name, row.orgName, row.message, row.comment, row.deviceModel, row.defectDescription,
    contact.name, contact.orgName, contact.message, contact.comment,
    fields.siName, fields.applicant, fields.manufacturer, fields.purpose, fields.scope,
    fields.characteristics, fields.credentials, fields.modifications,
  ];
  if (Array.isArray(row.devices)) {
    for (const device of row.devices) {
      if (device && typeof device === "object") signals.push(device.name, device.specs, device.verificationInfo);
    }
  }
  if (new Set(signals.filter(randomWord).map(value => value.trim())).size >= 2) {
    return "Случайные сочетания букв в нескольких полях";
  }
  // The short verification form only has one free-text field.
  const message = contact.message ?? row.message;
  const email = String(contact.email || row.email || "").trim();
  const phone = String(contact.phone || row.phone || "").trim();
  if (randomWord(phone) && !email && !contact.orgName && !row.name && !row.attachedFile) {
    return "Вместо контакта введена случайная строка";
  }
  if (randomWord(message) && /^\d{10}$/.test(phone) &&
      /^[a-z\d]+(?:\.[a-z\d]+){3,}@gmail\.com$/i.test(email)) {
    return "Случайный текст, телефон из 10 цифр и дробный адрес Gmail";
  }
}

export function isSpam(row: Submission) {
  return row.spam === true || (row.spam === undefined && Boolean(spamReason(row)));
}

const directory = path.join(process.cwd(), "src", "data");
const filePath = path.join(directory, "submissions.json");

export async function loadSubmissions(): Promise<Submission[]> {
  try {
    const parsed: unknown = JSON.parse(await fs.readFile(filePath, "utf8"));
    if (!Array.isArray(parsed)) throw new Error("Invalid submissions file");
    return parsed;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

// Serialize writes between server actions and publish only complete JSON files.
async function updateJournal(edit: (rows: Submission[]) => void) {
  await fs.mkdir(directory, { recursive: true });
  const lockPath = filePath + ".lock";
  const temp = filePath + "." + randomUUID() + ".tmp";
  const deadline = Date.now() + 5000;
  while (true) {
    try {
      await fs.writeFile(lockPath, String(process.pid), { flag: "wx", mode: 0o600 });
      break;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST" || Date.now() >= deadline) throw error;
      await delay(25);
    }
  }
  try {
    const rows = await loadSubmissions();
    edit(rows);
    await fs.writeFile(temp, JSON.stringify(rows, null, 2), { flag: "wx", mode: 0o600 });
    await fs.rename(temp, filePath);
  } finally {
    await fs.unlink(lockPath);
    await fs.rm(temp, { force: true });
  }
}

export async function storeSubmission(data: Submission) {
  const row = { ...data, id: randomUUID(), spam: Boolean(spamReason(data)) };
  await updateJournal(rows => { rows.push(row); });
  return row;
}

export async function restoreSubmission(id: string) {
  await updateJournal(rows => {
    const row = rows.find(item => item.id === id);
    if (!row) throw new Error("Заявка не найдена");
    row.spam = false;
  });
}
