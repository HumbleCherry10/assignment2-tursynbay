import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const DATA_DIR = path.join(import.meta.dirname, '..', '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'expenses.json');
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

let writeQueue = Promise.resolve();

async function ensureDataFile() {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(DATA_FILE, '[]\n', 'utf-8');
}

async function readAll() {
  let content;
  try {
    content = await readFile(DATA_FILE, 'utf-8');
  } catch (err) {
    if (err.code === 'ENOENT') {
      await ensureDataFile();
      return [];
    }
    throw err;
  }

  const parsed = JSON.parse(content);
  if (!Array.isArray(parsed)) {
    throw new Error('Data file must contain a JSON array');
  }

  return parsed;
}

function writeAll(expenses) {
  const payload = `${JSON.stringify(expenses, null, 2)}\n`;
  const nextWrite = writeQueue.then(async () => {
    await mkdir(DATA_DIR, { recursive: true });
    await writeFile(DATA_FILE, payload, 'utf-8');
  });

  // Keep the queue usable even if an earlier write fails.
  writeQueue = nextWrite.catch(() => {});
  return nextWrite;
}

function isValidCalendarDate(value) {
  if (!DATE_PATTERN.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function validateExpense(payload, { partial = false } = {}) {
  const errors = [];
  const data = {};

  // description (required string, non-empty)
  if (!Object.hasOwn(payload, 'description')) {
    if (!partial) {
      errors.push('description is required');
    }
  } else if (typeof payload.description !== 'string') {
    errors.push('description must be a string');
  } else if (payload.description.trim().length === 0) {
    errors.push('description cannot be empty');
  } else {
    data.description = payload.description.trim();
  }

  // amount (required finite number, > 0)
  if (!Object.hasOwn(payload, 'amount')) {
    if (!partial) {
      errors.push('amount is required');
    }
  } else if (typeof payload.amount !== 'number' || !Number.isFinite(payload.amount)) {
    errors.push('amount must be a finite number');
  } else if (payload.amount <= 0) {
    errors.push('amount must be greater than 0');
  } else {
    data.amount = payload.amount;
  }

  // category (required string, non-empty)
  if (!Object.hasOwn(payload, 'category')) {
    if (!partial) {
      errors.push('category is required');
    }
  } else if (typeof payload.category !== 'string') {
    errors.push('category must be a string');
  } else if (payload.category.trim().length === 0) {
    errors.push('category cannot be empty');
  } else {
    data.category = payload.category.trim();
  }

  // date (optional YYYY-MM-DD calendar date)
  if (Object.hasOwn(payload, 'date')) {
    if (typeof payload.date !== 'string' || !isValidCalendarDate(payload.date)) {
      errors.push('date must be a valid date in YYYY-MM-DD format');
    } else {
      data.date = payload.date;
    }
  }

  return { errors, data };
}

export async function initStorage() {
  await readAll();
}

export async function findAll({ category } = {}) {
  const expenses = await readAll();

  if (typeof category === 'string' && category.trim() !== '') {
    const target = category.trim().toLowerCase();
    return expenses.filter((item) => item.category.toLowerCase() === target);
  }

  return expenses;
}

export async function findById(id) {
  const expenses = await readAll();
  return expenses.find((item) => item.id === id) || null;
}

export async function create(data) {
  const now = new Date().toISOString();
  const expense = {
    id: randomUUID(),
    ...data,
    createdAt: now,
    updatedAt: now,
  };

  const expenses = await readAll();
  expenses.push(expense);
  await writeAll(expenses);

  return expense;
}

export async function replace(id, data) {
  const expenses = await readAll();
  const index = expenses.findIndex((item) => item.id === id);

  if (index === -1) {
    return null;
  }

  const existing = expenses[index];
  const replaced = {
    id: existing.id,
    ...data,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };

  expenses[index] = replaced;
  await writeAll(expenses);

  return replaced;
}

export async function update(id, data) {
  const expenses = await readAll();
  const index = expenses.findIndex((item) => item.id === id);

  if (index === -1) {
    return null;
  }

  const existing = expenses[index];
  const merged = { ...existing, ...data };
  const updated = {
    id: existing.id,
    description: merged.description,
    amount: merged.amount,
    category: merged.category,
    ...(merged.date !== undefined ? { date: merged.date } : {}),
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };

  expenses[index] = updated;
  await writeAll(expenses);

  return updated;
}

export async function remove(id) {
  const expenses = await readAll();
  const index = expenses.findIndex((item) => item.id === id);

  if (index === -1) {
    return false;
  }

  expenses.splice(index, 1);
  await writeAll(expenses);

  return true;
}
