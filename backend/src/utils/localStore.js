import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { randomUUID } from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.resolve(__dirname, '../../data');
const dbPath = path.join(dataDir, 'local-db.json');

const initialData = {
  users: [],
  restaurants: [],
  dishes: [],
};

export const createId = () => randomUUID();

export const ensureLocalStore = async () => {
  await fs.mkdir(dataDir, { recursive: true });
  try {
    await fs.access(dbPath);
  } catch {
    await fs.writeFile(dbPath, JSON.stringify(initialData, null, 2));
  }
};

export const readLocalStore = async () => {
  await ensureLocalStore();
  const raw = await fs.readFile(dbPath, 'utf-8');
  return JSON.parse(raw);
};

export const writeLocalStore = async (data) => {
  await ensureLocalStore();
  await fs.writeFile(dbPath, JSON.stringify(data, null, 2));
};

export const publicUser = (user) => {
  const safeUser = { ...user };
  delete safeUser.passwordHash;
  return safeUser;
};
