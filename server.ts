import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { z } from 'zod';
import {
  analyzeSoil,
  calculateIrrigation,
  generateWeatherAdvisories,
  recommendCrops,
} from './server/agronomy.ts';
import {
  createSession,
  db,
  getFarmerByToken,
  hashPassword,
  seedGuestFarmData,
  toSafeFarmer,
  verifyPassword,
  type FarmerRow,
  type SafeFarmer,
} from './server/db.ts';
import { analyzeLeafDisease, generateCropAdvice } from './server/gemini.ts';

interface AuthedRequest extends Request {
  farmer?: SafeFarmer;
  sessionToken?: string;
}

const app = express();
const PORT = Number(process.env.PORT || 3000);

// Basic protective HTTP headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(express.json({ limit: '8mb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

function extractBearer(req: Request): string | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  const token = auth.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const token = extractBearer(req);
  if (!token) {
    res.status(401).json({ error: 'Please sign in to access your farm workspace.' });
    return;
  }
  const farmer = getFarmerByToken(token);
  if (!farmer) {
    res.status(401).json({ error: 'Your session expired. Please sign in again.' });
    return;
  }
  req.farmer = farmer;
  req.sessionToken = token;
  next();
}

// ---------- AUTH ROUTES ----------

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  password: z.string().min(6).max(128),
  farmName: z.string().trim().min(2).max(80).default('My Farm'),
  location: z.string().trim().min(2).max(80).default('Bengaluru'),
  farmSizeAcres: z.coerce.number().min(0.1).max(10000).default(2.5),
  primarySoilType: z.enum(['Sandy', 'Sandy Loam', 'Loam', 'Clay Loam', 'Clay']).default('Loam'),
});

app.post('/api/auth/register', (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid registration details.' });
    return;
  }
  const data = parsed.data;
  const emailLower = data.email.toLowerCase();

  const existing = db.prepare(`SELECT id FROM farmers WHERE email = ?`).get(emailLower);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
    return;
  }

  const passwordHash = hashPassword(data.password);
  const now = new Date().toISOString();
  const result = db
    .prepare(
      `INSERT INTO farmers (name, email, password_hash, farm_name, location, farm_size_acres, primary_soil_type, is_guest, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)`
    )
    .run(
      data.name,
      emailLower,
      passwordHash,
      data.farmName,
      data.location,
      data.farmSizeAcres,
      data.primarySoilType,
      now
    );

  const farmerId = Number(result.lastInsertRowid);
  const token = createSession(farmerId);
  const row = db.prepare(`SELECT * FROM farmers WHERE id = ?`).get(farmerId) as unknown as FarmerRow;
  res.status(201).json({ token, farmer: toSafeFarmer(row) });
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

app.post('/api/auth/login', (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Enter a valid email and password.' });
    return;
  }
  const emailLower = parsed.data.email.toLowerCase();
  const row = db.prepare(`SELECT * FROM farmers WHERE email = ?`).get(emailLower) as FarmerRow | undefined;
  if (!row || !verifyPassword(parsed.data.password, row.password_hash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }
  const token = createSession(row.id);
  res.json({ token, farmer: toSafeFarmer(row) });
});

// One-click isolated guest farmer workspace with sample farm history (no hardcoded passwords!)
app.post('/api/auth/guest', (_req, res) => {
  const suffix = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  const email = `guest-${suffix}@local.smartagri`;
  const tempHash = hashPassword(`guest-${suffix}-${Math.random()}`);
  const now = new Date().toISOString();

  const result = db
    .prepare(
      `INSERT INTO farmers (name, email, password_hash, farm_name, location, farm_size_acres, primary_soil_type, is_guest, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)`
    )
    .run('Aarav Patel', email, tempHash, 'Green Valley Farm', 'Pune', 4.5, 'Loam', now);

  const farmerId = Number(result.lastInsertRowid);
  seedGuestFarmData(farmerId);
  const token = createSession(farmerId);
  const row = db.prepare(`SELECT * FROM farmers WHERE id = ?`).get(farmerId) as unknown as FarmerRow;
  res.status(201).json({ token, farmer: toSafeFarmer(row) });
});

app.post('/api/auth/logout', requireAuth, (req: AuthedRequest, res) => {
  if (req.sessionToken) {
    db.prepare(`DELETE FROM sessions WHERE token = ?`).run(req.sessionToken);
  }
  res.json({ ok: true });
});

app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
  res.json({ farmer: req.farmer });
});

const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(80),
  farmName: z.string().trim().min(2).max(80),
  location: z.string().trim().min(2).max(80),
  farmSizeAcres: z.coerce.number().min(0.1).max(10000),
  primarySoilType: z.enum(['Sandy', 'Sandy Loam', 'Loam', 'Clay Loam', 'Clay']),
});

app.put('/api/auth/profile', requireAuth, (req: AuthedRequest, res) => {
  const parsed = profileUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid profile update.' });
    return;
  }
  const d = parsed.data;
  db.prepare(
    `UPDATE farmers SET name = ?, farm_name = ?, location = ?, farm_size_acres = ?, primary_soil_type = ? WHERE id = ?`
  ).run(d.name, d.farmName, d.location, d.farmSizeAcres, d.primarySoilType, req.farmer!.id);
  const row = db.prepare(`SELECT * FROM farmers WHERE id = ?`).get(req.farmer!.id) as unknown as FarmerRow;
  res.json({ farmer: toSafeFarmer(row) });
});

// ---------- DASHBOARD SUMMARY ----------

app.get('/api/dashboard', requireAuth, (req: AuthedRequest, res) => {
  const fid = req.farmer!.id;
  const cropCount = (db.prepare(`SELECT COUNT(*) as c FROM crop_records WHERE farmer_id = ?`).get(fid) as { c: number }).c;
  const diseaseCount = (db.prepare(`SELECT COUNT(*) as c FROM disease_records WHERE farmer_id = ?`).get(fid) as { c: number }).c;
  const soilCount = (db.prepare(`SELECT COUNT(*) as c FROM soil_records WHERE farmer_id = ?`).get(fid) as { c: number }).c;
  const irrigationCount = (db.prepare(`SELECT COUNT(*) as c FROM irrigation_records WHERE farmer_id = ?`).get(fid) as { c: number }).c;

  const latestCrop = db.prepare(`SELECT * FROM crop_records WHERE farmer_id = ? ORDER BY created_at DESC LIMIT 1`).get(fid) as Record<string, unknown> | undefined;
  const latestSoil = db.prepare(`SELECT * FROM soil_records WHERE farmer_id = ? ORDER BY created_at DESC LIMIT 1`).get(fid) as Record<string, unknown> | undefined;
  const latestDisease = db.prepare(`SELECT * FROM disease_records WHERE farmer_id = ? ORDER BY created_at DESC LIMIT 1`).get(fid) as Record<string, unknown> | undefined;
  const latestIrrigation = db.prepare(`SELECT * FROM irrigation_records WHERE farmer_id = ? ORDER BY created_at DESC LIMIT 1`).get(fid) as Record<string, unknown> | undefined;

  const recentSoilTrend = db
    .prepare(`SELECT field_name, n, p, k, ph, health_score, created_at FROM soil_records WHERE farmer_id = ? ORDER BY created_at ASC LIMIT 8`)
    .all(fid);

  const recentActivity = [
    ...db
      .prepare(`SELECT id, 'crop' as type, top_crop as title, printf('%.1f%% match', confidence) as metric, created_at FROM crop_records WHERE farmer_id = ? ORDER BY created_at DESC LIMIT 4`)
      .all(fid),
    ...db
      .prepare(`SELECT id, 'disease' as type, disease_name as title, severity as metric, created_at FROM disease_records WHERE farmer_id = ? ORDER BY created_at DESC LIMIT 4`)
      .all(fid),
    ...db
      .prepare(`SELECT id, 'soil' as type, field_name as title, status_label as metric, created_at FROM soil_records WHERE farmer_id = ? ORDER BY created_at DESC LIMIT 4`)
      .all(fid),
    ...db
      .prepare(`SELECT id, 'irrigation' as type, crop_name || ' (' || method || ')' as title, CAST(CAST(daily_liters AS INTEGER) AS TEXT) || ' L/day' as metric, created_at FROM irrigation_records WHERE farmer_id = ? ORDER BY created_at DESC LIMIT 4`)
      .all(fid),
  ]
    .sort((a, b) => String((b as { created_at: string }).created_at).localeCompare(String((a as { created_at: string }).created_at)))
    .slice(0, 7);

  res.json({
    counts: { cropCount, diseaseCount, soilCount, irrigationCount },
    latestCrop: latestCrop ?? null,
    latestSoil: latestSoil ?? null,
    latestDisease: latestDisease ?? null,
    latestIrrigation: latestIrrigation ?? null,
    recentSoilTrend,
    recentActivity,
  });
});

// ---------- CROP RECOMMENDATION ----------

const cropSchema = z.object({
  n: z.coerce.number().min(0).max(200),
  p: z.coerce.number().min(0).max(200),
  k: z.coerce.number().min(0).max(250),
  temperature: z.coerce.number().min(-5).max(55),
  humidity: z.coerce.number().min(5).max(100),
  ph: z.coerce.number().min(3.0).max(10.0),
  rainfall: z.coerce.number().min(0).max(500),
  includeAiNote: z.boolean().optional().default(true),
});

app.post('/api/crop/recommend', requireAuth, async (req: AuthedRequest, res) => {
  const parsed = cropSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Check your soil and weather inputs.' });
    return;
  }
  const d = parsed.data;
  const result = recommendCrops(d);

  let aiNote: string | null = null;
  let aiWarning: string | null = null;
  if (d.includeAiNote) {
    try {
      aiNote = await generateCropAdvice({
        ...d,
        topCrop: result.topCrop,
        alternatives: result.rankings.slice(1, 3).map((r) => r.crop),
      });
    } catch (err) {
      aiWarning = err instanceof Error ? err.message : 'AI agronomic note unavailable right now.';
    }
  }

  const now = new Date().toISOString();
  const insert = db
    .prepare(
      `INSERT INTO crop_records (farmer_id, n, p, k, ph, temperature, humidity, rainfall, top_crop, confidence, alternatives_json, ai_note, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      req.farmer!.id,
      d.n,
      d.p,
      d.k,
      d.ph,
      d.temperature,
      d.humidity,
      d.rainfall,
      result.topCrop,
      result.confidence,
      JSON.stringify(result.rankings.slice(0, 3).map((r) => ({ crop: r.crop, probability: r.probability }))),
      aiNote,
      now
    );

  res.json({
    id: Number(insert.lastInsertRowid),
    ...result,
    aiNote,
    aiWarning,
    createdAt: now,
  });
});

// ---------- PLANT DISEASE DETECTION ----------

const SAMPLE_LEAF_ALLOWLIST: Record<string, { file: string; label: string }> = {
  healthy: { file: 'sample_leaf_healthy_1798533375674.jpg', label: 'Sample Tomato Leaf (Healthy)' },
  blight: { file: 'sample_leaf_blight_1798533376188.jpg', label: 'Sample Tomato Leaf (Early Blight)' },
  rust: { file: 'sample_leaf_rust_1798533376551.jpg', label: 'Sample Cereal Leaf (Rust)' },
};

const analyzeLeafSchema = z.object({
  imageBase64: z.string().min(100),
  mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  imageLabel: z.string().trim().min(1).max(100).default('Uploaded Leaf Image'),
  cropHint: z.string().trim().max(60).optional(),
});

app.post('/api/disease/analyze', requireAuth, async (req: AuthedRequest, res) => {
  const parsed = analyzeLeafSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please upload a valid JPEG, PNG, or WebP leaf image.' });
    return;
  }
  const { imageBase64, mimeType, imageLabel, cropHint } = parsed.data;
  const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
  if (cleanBase64.length > 7_000_000) {
    res.status(413).json({ error: 'Image is too large. Please upload a photo under 5 MB.' });
    return;
  }

  try {
    const diagnosis = await analyzeLeafDisease(cleanBase64, mimeType, cropHint);
    const now = new Date().toISOString();
    const insert = db
      .prepare(
        `INSERT INTO disease_records (farmer_id, image_label, crop_name, disease_name, is_healthy, confidence, severity, summary, symptoms_json, treatment_organic_json, treatment_chemical_json, prevention_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        req.farmer!.id,
        imageLabel,
        diagnosis.cropName,
        diagnosis.diseaseName,
        diagnosis.isHealthy ? 1 : 0,
        diagnosis.confidence,
        diagnosis.severity,
        diagnosis.summary,
        JSON.stringify(diagnosis.symptoms),
        JSON.stringify(diagnosis.organicTreatment),
        JSON.stringify(diagnosis.chemicalTreatment),
        JSON.stringify(diagnosis.prevention),
        now
      );

    res.json({ id: Number(insert.lastInsertRowid), ...diagnosis, imageLabel, createdAt: now });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to analyze leaf image right now.';
    res.status(502).json({ error: message });
  }
});

app.post('/api/disease/analyze-sample', requireAuth, async (req: AuthedRequest, res) => {
  const sampleId = typeof req.body?.sampleId === 'string' ? req.body.sampleId : '';
  const entry = SAMPLE_LEAF_ALLOWLIST[sampleId];
  if (!entry) {
    res.status(400).json({ error: 'Unknown sample leaf.' });
    return;
  }
  const baseDir = path.resolve(process.cwd(), 'src', 'assets', 'images');
  const resolved = path.resolve(baseDir, entry.file);
  if (!resolved.startsWith(baseDir + path.sep) || !fs.existsSync(resolved)) {
    res.status(404).json({ error: 'Sample leaf file not found.' });
    return;
  }

  try {
    const base64Data = fs.readFileSync(resolved).toString('base64');
    const diagnosis = await analyzeLeafDisease(base64Data, 'image/jpeg');
    const now = new Date().toISOString();
    const insert = db
      .prepare(
        `INSERT INTO disease_records (farmer_id, image_label, crop_name, disease_name, is_healthy, confidence, severity, summary, symptoms_json, treatment_organic_json, treatment_chemical_json, prevention_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        req.farmer!.id,
        entry.label,
        diagnosis.cropName,
        diagnosis.diseaseName,
        diagnosis.isHealthy ? 1 : 0,
        diagnosis.confidence,
        diagnosis.severity,
        diagnosis.summary,
        JSON.stringify(diagnosis.symptoms),
        JSON.stringify(diagnosis.organicTreatment),
        JSON.stringify(diagnosis.chemicalTreatment),
        JSON.stringify(diagnosis.prevention),
        now
      );

    res.json({ id: Number(insert.lastInsertRowid), ...diagnosis, imageLabel: entry.label, createdAt: now });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to analyze sample leaf right now.';
    res.status(502).json({ error: message });
  }
});

// ---------- SOIL ANALYSIS ----------

const soilSchema = z.object({
  fieldName: z.string().trim().min(1).max(80).default('Main Field'),
  n: z.coerce.number().min(0).max(250),
  p: z.coerce.number().min(0).max(200),
  k: z.coerce.number().min(0).max(300),
  ph: z.coerce.number().min(3.0).max(10.0),
  organicCarbon: z.coerce.number().min(0).max(5.0),
  ec: z.coerce.number().min(0).max(10.0),
  moisture: z.coerce.number().min(0).max(100),
});

app.post('/api/soil/analyze', requireAuth, (req: AuthedRequest, res) => {
  const parsed = soilSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Check your soil reading values.' });
    return;
  }
  const d = parsed.data;
  const result = analyzeSoil(d);
  const now = new Date().toISOString();

  const insert = db
    .prepare(
      `INSERT INTO soil_records (farmer_id, field_name, n, p, k, ph, organic_carbon, ec, moisture, health_score, status_label, recommendations_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      req.farmer!.id,
      d.fieldName,
      d.n,
      d.p,
      d.k,
      d.ph,
      d.organicCarbon,
      d.ec,
      d.moisture,
      result.healthScore,
      result.statusLabel,
      JSON.stringify(result.recommendations),
      now
    );

  res.json({ id: Number(insert.lastInsertRowid), fieldName: d.fieldName, ...result, createdAt: now });
});

// ---------- SMART IRRIGATION ----------

const irrigationSchema = z.object({
  cropName: z.string().trim().min(1).max(40),
  growthStage: z.enum(['Initial / Seedling', 'Vegetative', 'Flowering / Mid-Season', 'Ripening / Late']),
  soilType: z.enum(['Sandy', 'Sandy Loam', 'Loam', 'Clay Loam', 'Clay']),
  method: z.enum(['Drip', 'Sprinkler', 'Furrow / Flood']),
  areaAcres: z.coerce.number().min(0.05).max(5000),
  temperature: z.coerce.number().min(0).max(55),
  humidity: z.coerce.number().min(5).max(100),
  rainfallMm: z.coerce.number().min(0).max(200),
});

app.post('/api/irrigation/calculate', requireAuth, (req: AuthedRequest, res) => {
  const parsed = irrigationSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Check your irrigation inputs.' });
    return;
  }
  const d = parsed.data;
  const result = calculateIrrigation(d);
  const now = new Date().toISOString();

  const insert = db
    .prepare(
      `INSERT INTO irrigation_records (farmer_id, crop_name, growth_stage, soil_type, method, area_acres, temperature, humidity, rainfall_mm, daily_liters, etc_mm, interval_days, advice_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      req.farmer!.id,
      d.cropName,
      d.growthStage,
      d.soilType,
      d.method,
      d.areaAcres,
      d.temperature,
      d.humidity,
      d.rainfallMm,
      result.dailyLiters,
      result.etc,
      result.intervalDays,
      JSON.stringify(result.advice),
      now
    );

  res.json({ id: Number(insert.lastInsertRowid), ...d, ...result, createdAt: now });
});

// ---------- LIVE WEATHER (OPEN-METEO, ALLOWLISTED) ----------

const WMO_DESCRIPTIONS: Record<number, string> = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  71: 'Slight snow',
  73: 'Moderate snow',
  75: 'Heavy snow',
  80: 'Rain showers',
  81: 'Moderate showers',
  82: 'Violent showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with hail',
};

app.get('/api/weather', requireAuth, async (req: AuthedRequest, res) => {
  const rawCity = typeof req.query.city === 'string' && req.query.city.trim().length > 0
    ? req.query.city.trim().slice(0, 80)
    : req.farmer!.location || 'Bengaluru';

  try {
    const geoUrl = new URL('https://geocoding-api.open-meteo.com/v1/search');
    geoUrl.searchParams.set('name', rawCity);
    geoUrl.searchParams.set('count', '1');
    geoUrl.searchParams.set('language', 'en');
    geoUrl.searchParams.set('format', 'json');

    const geoResp = await fetch(geoUrl.toString(), { signal: AbortSignal.timeout(8000) });
    if (!geoResp.ok) {
      res.status(502).json({ error: 'Unable to look up city coordinates.' });
      return;
    }
    const geoJson = (await geoResp.json()) as {
      results?: Array<{ name: string; country: string; admin1?: string; latitude: number; longitude: number }>;
    };
    const place = geoJson.results?.[0];
    if (!place) {
      res.status(404).json({ error: `Could not find weather location "${rawCity}". Try another city name.` });
      return;
    }

    const forecastUrl = new URL('https://api.open-meteo.com/v1/forecast');
    forecastUrl.searchParams.set('latitude', String(place.latitude));
    forecastUrl.searchParams.set('longitude', String(place.longitude));
    forecastUrl.searchParams.set(
      'current',
      'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,cloud_cover,wind_speed_10m'
    );
    forecastUrl.searchParams.set(
      'daily',
      'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max'
    );
    forecastUrl.searchParams.set('timezone', 'auto');
    forecastUrl.searchParams.set('forecast_days', '7');

    const wxResp = await fetch(forecastUrl.toString(), { signal: AbortSignal.timeout(8000) });
    if (!wxResp.ok) {
      res.status(502).json({ error: 'Weather service temporarily unavailable.' });
      return;
    }
    const wx = (await wxResp.json()) as {
      timezone: string;
      current: {
        temperature_2m: number;
        relative_humidity_2m: number;
        apparent_temperature: number;
        precipitation: number;
        weather_code: number;
        cloud_cover: number;
        wind_speed_10m: number;
      };
      daily: {
        time: string[];
        weather_code: number[];
        temperature_2m_max: number[];
        temperature_2m_min: number[];
        precipitation_sum: number[];
        precipitation_probability_max: number[];
        wind_speed_10m_max: number[];
      };
    };

    const daily = wx.daily.time.map((date, i) => ({
      date,
      condition: WMO_DESCRIPTIONS[wx.daily.weather_code[i]] ?? 'Mixed skies',
      weatherCode: wx.daily.weather_code[i],
      tempMax: wx.daily.temperature_2m_max[i],
      tempMin: wx.daily.temperature_2m_min[i],
      rainMm: wx.daily.precipitation_sum[i] ?? 0,
      rainProb: wx.daily.precipitation_probability_max[i] ?? 0,
      windMax: wx.daily.wind_speed_10m_max[i] ?? 0,
    }));

    const next3DayRainMm = daily.slice(0, 3).reduce((acc, d) => acc + d.rainMm, 0);
    const maxTempUpcoming = Math.max(...daily.slice(0, 4).map((d) => d.tempMax));
    const minTempUpcoming = Math.min(...daily.slice(0, 4).map((d) => d.tempMin));

    const advisories = generateWeatherAdvisories({
      tempC: wx.current.temperature_2m,
      humidity: wx.current.relative_humidity_2m,
      windKmh: wx.current.wind_speed_10m,
      precipMm: wx.current.precipitation,
      next3DayRainMm,
      maxTempUpcoming,
      minTempUpcoming,
    });

    res.json({
      location: {
        name: place.name,
        region: place.admin1 ?? '',
        country: place.country,
        latitude: place.latitude,
        longitude: place.longitude,
        timezone: wx.timezone,
      },
      current: {
        tempC: wx.current.temperature_2m,
        feelsLikeC: wx.current.apparent_temperature,
        humidity: wx.current.relative_humidity_2m,
        precipitationMm: wx.current.precipitation,
        windKmh: wx.current.wind_speed_10m,
        cloudCover: wx.current.cloud_cover,
        weatherCode: wx.current.weather_code,
        condition: WMO_DESCRIPTIONS[wx.current.weather_code] ?? 'Clear',
      },
      daily,
      weeklyRainfallMm: Number(daily.reduce((sum, d) => sum + d.rainMm, 0).toFixed(1)),
      advisories,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to fetch live weather.';
    res.status(502).json({ error: message });
  }
});

// ---------- RECORDS HISTORY ----------

app.get('/api/records', requireAuth, (req: AuthedRequest, res) => {
  const fid = req.farmer!.id;
  const crops = db
    .prepare(`SELECT * FROM crop_records WHERE farmer_id = ? ORDER BY created_at DESC LIMIT 50`)
    .all(fid)
    .map((r: Record<string, unknown>) => ({
      ...r,
      alternatives: JSON.parse(String(r.alternatives_json || '[]')),
    }));

  const diseases = db
    .prepare(`SELECT * FROM disease_records WHERE farmer_id = ? ORDER BY created_at DESC LIMIT 50`)
    .all(fid)
    .map((r: Record<string, unknown>) => ({
      ...r,
      isHealthy: Boolean(r.is_healthy),
      symptoms: JSON.parse(String(r.symptoms_json || '[]')),
      organicTreatment: JSON.parse(String(r.treatment_organic_json || '[]')),
      chemicalTreatment: JSON.parse(String(r.treatment_chemical_json || '[]')),
      prevention: JSON.parse(String(r.prevention_json || '[]')),
    }));

  const soils = db
    .prepare(`SELECT * FROM soil_records WHERE farmer_id = ? ORDER BY created_at DESC LIMIT 50`)
    .all(fid)
    .map((r: Record<string, unknown>) => ({
      ...r,
      recommendations: JSON.parse(String(r.recommendations_json || '[]')),
    }));

  const irrigations = db
    .prepare(`SELECT * FROM irrigation_records WHERE farmer_id = ? ORDER BY created_at DESC LIMIT 50`)
    .all(fid)
    .map((r: Record<string, unknown>) => ({
      ...r,
      advice: JSON.parse(String(r.advice_json || '[]')),
    }));

  res.json({ crops, diseases, soils, irrigations });
});

app.delete('/api/records/:type/:id', requireAuth, (req: AuthedRequest, res) => {
  const tableMap: Record<string, string> = {
    crop: 'crop_records',
    disease: 'disease_records',
    soil: 'soil_records',
    irrigation: 'irrigation_records',
  };
  const table = tableMap[req.params.type];
  const id = Number(req.params.id);
  if (!table || !Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid record reference.' });
    return;
  }
  const info = db.prepare(`DELETE FROM ${table} WHERE id = ? AND farmer_id = ?`).run(id, req.farmer!.id);
  if (info.changes === 0) {
    res.status(404).json({ error: 'Record not found.' });
    return;
  }
  res.json({ ok: true });
});

// Unknown API routes return clean JSON 404
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

// ---------- VITE DEV / STATIC PROD ----------

async function start() {
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Smart Agriculture AI server running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
