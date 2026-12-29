import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const DATA_DIR = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'smart_agriculture.db');
export const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS farmers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    farm_name TEXT NOT NULL DEFAULT 'My Farm',
    location TEXT NOT NULL DEFAULT 'Bengaluru',
    farm_size_acres REAL NOT NULL DEFAULT 2.5,
    primary_soil_type TEXT NOT NULL DEFAULT 'Loam',
    is_guest INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    farmer_id INTEGER NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (farmer_id) REFERENCES farmers(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS crop_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    farmer_id INTEGER NOT NULL,
    n REAL NOT NULL,
    p REAL NOT NULL,
    k REAL NOT NULL,
    ph REAL NOT NULL,
    temperature REAL NOT NULL,
    humidity REAL NOT NULL,
    rainfall REAL NOT NULL,
    top_crop TEXT NOT NULL,
    confidence REAL NOT NULL,
    alternatives_json TEXT NOT NULL,
    ai_note TEXT,
    created_at TEXT NOT NULL,
    FOREIGN KEY (farmer_id) REFERENCES farmers(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS disease_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    farmer_id INTEGER NOT NULL,
    image_label TEXT NOT NULL,
    crop_name TEXT NOT NULL,
    disease_name TEXT NOT NULL,
    is_healthy INTEGER NOT NULL,
    confidence REAL NOT NULL,
    severity TEXT NOT NULL,
    summary TEXT NOT NULL,
    symptoms_json TEXT NOT NULL,
    treatment_organic_json TEXT NOT NULL,
    treatment_chemical_json TEXT NOT NULL,
    prevention_json TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (farmer_id) REFERENCES farmers(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS soil_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    farmer_id INTEGER NOT NULL,
    field_name TEXT NOT NULL,
    n REAL NOT NULL,
    p REAL NOT NULL,
    k REAL NOT NULL,
    ph REAL NOT NULL,
    organic_carbon REAL NOT NULL,
    ec REAL NOT NULL,
    moisture REAL NOT NULL,
    health_score REAL NOT NULL,
    status_label TEXT NOT NULL,
    recommendations_json TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (farmer_id) REFERENCES farmers(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS irrigation_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    farmer_id INTEGER NOT NULL,
    crop_name TEXT NOT NULL,
    growth_stage TEXT NOT NULL,
    soil_type TEXT NOT NULL,
    method TEXT NOT NULL,
    area_acres REAL NOT NULL,
    temperature REAL NOT NULL,
    humidity REAL NOT NULL,
    rainfall_mm REAL NOT NULL,
    daily_liters REAL NOT NULL,
    etc_mm REAL NOT NULL,
    interval_days REAL NOT NULL,
    advice_json TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (farmer_id) REFERENCES farmers(id) ON DELETE CASCADE
  );
`);

export interface FarmerRow {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  farm_name: string;
  location: string;
  farm_size_acres: number;
  primary_soil_type: string;
  is_guest: number;
  created_at: string;
}

export interface SafeFarmer {
  id: number;
  name: string;
  email: string;
  farmName: string;
  location: string;
  farmSizeAcres: number;
  primarySoilType: string;
  isGuest: boolean;
  createdAt: string;
}

export function toSafeFarmer(row: FarmerRow): SafeFarmer {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    farmName: row.farm_name,
    location: row.location,
    farmSizeAcres: row.farm_size_acres,
    primarySoilType: row.primary_soil_type,
    isGuest: Boolean(row.is_guest),
    createdAt: row.created_at,
  };
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function createSession(farmerId: number): string {
  const token = crypto.randomBytes(32).toString('hex');
  const now = new Date();
  const expires = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  db.prepare(
    `INSERT INTO sessions (token, farmer_id, expires_at, created_at) VALUES (?, ?, ?, ?)`
  ).run(token, farmerId, expires.toISOString(), now.toISOString());
  return token;
}

export function getFarmerByToken(token: string): SafeFarmer | null {
  const row = db
    .prepare(
      `SELECT f.id, f.name, f.email, f.password_hash, f.farm_name, f.location,
              f.farm_size_acres, f.primary_soil_type, f.is_guest, f.created_at,
              s.expires_at
       FROM sessions s
       JOIN farmers f ON f.id = s.farmer_id
       WHERE s.token = ?`
    )
    .get(token) as (FarmerRow & { expires_at: string }) | undefined;

  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare(`DELETE FROM sessions WHERE token = ?`).run(token);
    return null;
  }
  return toSafeFarmer(row);
}

export function seedGuestFarmData(farmerId: number): void {
  const daysAgo = (d: number) => new Date(Date.now() - d * 86400_000).toISOString();

  db.prepare(
    `INSERT INTO crop_records (farmer_id, n, p, k, ph, temperature, humidity, rainfall, top_crop, confidence, alternatives_json, ai_note, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    farmerId,
    82,
    46,
    40,
    6.4,
    24.2,
    79,
    210,
    'Rice',
    91.4,
    JSON.stringify([
      { crop: 'Rice', probability: 91.4 },
      { crop: 'Jute', probability: 6.2 },
      { crop: 'Maize', probability: 1.8 },
    ]),
    'High rainfall, warm temperature, and balanced NPK strongly favor paddy cultivation with puddling.',
    daysAgo(2)
  );

  db.prepare(
    `INSERT INTO soil_records (farmer_id, field_name, n, p, k, ph, organic_carbon, ec, moisture, health_score, status_label, recommendations_json, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    farmerId,
    'North Terrace Plot',
    68,
    42,
    54,
    6.5,
    0.82,
    0.45,
    38,
    81,
    'Good',
    JSON.stringify([
      'Soil pH (6.5) is in the ideal slightly acidic range for nutrient absorption.',
      'Apply 18 kg/acre of Urea split across vegetative stages to lift Nitrogen to optimal levels.',
      'Maintain organic matter above 0.75% with compost or green manure after harvest.',
    ]),
    daysAgo(3)
  );

  db.prepare(
    `INSERT INTO soil_records (farmer_id, field_name, n, p, k, ph, organic_carbon, ec, moisture, health_score, status_label, recommendations_json, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    farmerId,
    'Riverbank Plot',
    38,
    29,
    32,
    5.4,
    0.58,
    0.32,
    44,
    61,
    'Needs Attention',
    JSON.stringify([
      'Apply agricultural lime (~250 kg/acre) to raise acidic pH from 5.4 toward 6.3.',
      'Nitrogen is low: incorporate well-rotted FYM and apply Urea in two split doses.',
      'Phosphorus is slightly below target: band-apply DAP near the root zone before sowing.',
    ]),
    daysAgo(7)
  );

  db.prepare(
    `INSERT INTO irrigation_records (farmer_id, crop_name, growth_stage, soil_type, method, area_acres, temperature, humidity, rainfall_mm, daily_liters, etc_mm, interval_days, advice_json, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    farmerId,
    'Tomato',
    'Flowering / Mid-Season',
    'Loam',
    'Drip',
    1.5,
    28.5,
    54,
    2,
    30240,
    5.5,
    2,
    JSON.stringify([
      'Run drip lines early morning (6:00–8:30 AM) to minimize evaporation loss.',
      'Keep root-zone moisture steady during flowering to avoid blossom-end rot.',
      'Switching from flood to drip saves roughly 19,200 L/day on this 1.5-acre block.',
    ]),
    daysAgo(1)
  );

  db.prepare(
    `INSERT INTO disease_records (farmer_id, image_label, crop_name, disease_name, is_healthy, confidence, severity, summary, symptoms_json, treatment_organic_json, treatment_chemical_json, prevention_json, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    farmerId,
    'Sample Tomato Leaf (Blight)',
    'Tomato',
    'Early Blight (Alternaria solani)',
    0,
    93.0,
    'Moderate',
    'Older leaf shows concentric brown target lesions ringed by faint yellow chlorotic halos consistent with Early Blight.',
    JSON.stringify([
      'Concentric dark-brown rings on lower leaves',
      'Yellow halo surrounding active fungal spots',
      'Gradual drying of leaf margins near lesions',
    ]),
    JSON.stringify([
      'Remove and destroy severely spotted lower leaves away from the field.',
      'Spray neem oil solution (3 ml/L) or Bacillus subtilis bio-fungicide every 7 days.',
    ]),
    JSON.stringify([
      'Apply protectant fungicide such as Mancozeb or Chlorothalonil per label dosage.',
      'Rotate fungicide classes if disease pressure continues after rain.',
    ]),
    JSON.stringify([
      'Avoid overhead watering; switch to drip irrigation to keep foliage dry.',
      'Space plants properly for airflow and rotate away from solanaceous crops for 2 seasons.',
    ]),
    daysAgo(4)
  );
}
