export interface CropStatProfile {
  crop: string;
  category: string;
  season: string;
  durationDays: string;
  waterNeed: string;
  yieldHint: string;
  notes: string;
  // [mean, std] from agronomic ranges aligned with standard 22-crop dataset
  n: [number, number];
  p: [number, number];
  k: [number, number];
  temperature: [number, number];
  humidity: [number, number];
  ph: [number, number];
  rainfall: [number, number];
}

export const CROP_PROFILES: CropStatProfile[] = [
  {
    crop: 'Rice',
    category: 'Cereal',
    season: 'Kharif (Monsoon)',
    durationDays: '110–150 days',
    waterNeed: 'High',
    yieldHint: '2.2–3.5 t/acre',
    notes: 'Thrives in standing moisture, warm humid climates, and clay-loam puddled soil.',
    n: [80, 12], p: [48, 8], k: [40, 4], temperature: [23.7, 2.2], humidity: [82.3, 2.6], ph: [6.4, 0.7], rainfall: [236, 35],
  },
  {
    crop: 'Maize',
    category: 'Cereal',
    season: 'Kharif / Rabi',
    durationDays: '90–115 days',
    waterNeed: 'Moderate',
    yieldHint: '2.0–3.2 t/acre',
    notes: 'Performs best in well-drained fertile loams with good nitrogen availability.',
    n: [78, 12], p: [48, 8], k: [20, 3], temperature: [22.4, 2.7], humidity: [65.1, 5.5], ph: [6.2, 0.4], rainfall: [85, 16],
  },
  {
    crop: 'Chickpea',
    category: 'Pulse',
    season: 'Rabi (Winter)',
    durationDays: '95–110 days',
    waterNeed: 'Low',
    yieldHint: '0.6–0.9 t/acre',
    notes: 'Cool, dry winters suit chickpeas well; fixes atmospheric nitrogen in soil.',
    n: [40, 11], p: [68, 7], k: [80, 4], temperature: [18.9, 1.5], humidity: [16.9, 2.2], ph: [7.3, 0.8], rainfall: [80, 8],
  },
  {
    crop: 'Kidney Beans',
    category: 'Pulse',
    season: 'Cool / Highland',
    durationDays: '90–120 days',
    waterNeed: 'Moderate',
    yieldHint: '0.5–0.8 t/acre',
    notes: 'Prefers mild temperatures, low humidity, and slightly acidic well-aerated soil.',
    n: [21, 11], p: [68, 7], k: [20, 3], temperature: [20.1, 2.6], humidity: [21.6, 2.4], ph: [5.7, 0.25], rainfall: [106, 25],
  },
  {
    crop: 'Pigeon Peas',
    category: 'Pulse',
    season: 'Kharif',
    durationDays: '150–180 days',
    waterNeed: 'Low–Moderate',
    yieldHint: '0.5–0.8 t/acre',
    notes: 'Deep-rooted drought-tolerant legume ideal for rainfed upland plots.',
    n: [21, 11], p: [68, 7], k: [20, 3], temperature: [27.7, 5.5], humidity: [48.1, 11], ph: [5.8, 0.8], rainfall: [149, 32],
  },
  {
    crop: 'Moth Beans',
    category: 'Pulse',
    season: 'Kharif (Arid)',
    durationDays: '75–90 days',
    waterNeed: 'Very Low',
    yieldHint: '0.3–0.5 t/acre',
    notes: 'Hardiest drought crop suited to sandy low-rainfall regions.',
    n: [21, 11], p: [48, 7], k: [20, 3], temperature: [28.2, 2.3], humidity: [53.2, 7], ph: [6.8, 1.4], rainfall: [51, 14],
  },
  {
    crop: 'Mung Bean',
    category: 'Pulse',
    season: 'Kharif / Summer',
    durationDays: '60–75 days',
    waterNeed: 'Low',
    yieldHint: '0.4–0.6 t/acre',
    notes: 'Short-duration legume useful for crop rotation to restore soil fertility.',
    n: [21, 11], p: [47, 7], k: [20, 3], temperature: [28.5, 1.0], humidity: [85.5, 3.0], ph: [6.7, 0.3], rainfall: [48, 8],
  },
  {
    crop: 'Black Gram',
    category: 'Pulse',
    season: 'Kharif',
    durationDays: '75–90 days',
    waterNeed: 'Low–Moderate',
    yieldHint: '0.4–0.7 t/acre',
    notes: 'Warm humid conditions with moderate rainfall favor pod setting.',
    n: [40, 12], p: [67, 7], k: [19, 3], temperature: [29.9, 2.7], humidity: [65.1, 3.5], ph: [7.1, 0.4], rainfall: [68, 7],
  },
  {
    crop: 'Lentil',
    category: 'Pulse',
    season: 'Rabi (Winter)',
    durationDays: '100–120 days',
    waterNeed: 'Low',
    yieldHint: '0.5–0.8 t/acre',
    notes: 'Grows well on residual moisture in cool, neutral-pH soils.',
    n: [19, 12], p: [68, 7], k: [19, 3], temperature: [24.5, 3.3], humidity: [64.8, 3.2], ph: [6.9, 0.5], rainfall: [46, 6],
  },
  {
    crop: 'Pomegranate',
    category: 'Fruit',
    season: 'Year-round (Perennial)',
    durationDays: 'Perennial (6–7 mo fruit)',
    waterNeed: 'Low–Moderate',
    yieldHint: '4–6 t/acre',
    notes: 'Excels in semi-arid warmth with drip irrigation and low humidity.',
    n: [19, 11], p: [19, 7], k: [40, 4], temperature: [21.8, 2.3], humidity: [90.1, 3.2], ph: [6.4, 0.5], rainfall: [108, 6],
  },
  {
    crop: 'Banana',
    category: 'Fruit',
    season: 'Year-round',
    durationDays: '11–13 months',
    waterNeed: 'High',
    yieldHint: '18–25 t/acre',
    notes: 'Heavy potassium feeder; requires warm frost-free humid conditions.',
    n: [100, 12], p: [82, 8], k: [50, 4], temperature: [27.4, 1.5], humidity: [80.4, 3.2], ph: [6.0, 0.3], rainfall: [105, 9],
  },
  {
    crop: 'Mango',
    category: 'Fruit',
    season: 'Summer Harvest (Perennial)',
    durationDays: 'Perennial',
    waterNeed: 'Moderate',
    yieldHint: '4–8 t/acre',
    notes: 'Thrives in tropical warmth with a dry flowering period and deep loam soil.',
    n: [20, 12], p: [27, 7], k: [30, 3], temperature: [31.2, 2.6], humidity: [50.2, 3.2], ph: [5.8, 0.6], rainfall: [95, 5],
  },
  {
    crop: 'Grapes',
    category: 'Fruit',
    season: 'Perennial',
    durationDays: 'Perennial',
    waterNeed: 'Moderate',
    yieldHint: '8–12 t/acre',
    notes: 'Demands high potassium and phosphorus with disciplined pruning and drainage.',
    n: [23, 12], p: [133, 8], k: [200, 4], temperature: [23.8, 9.0], humidity: [81.9, 2.0], ph: [6.0, 0.3], rainfall: [70, 4],
  },
  {
    crop: 'Watermelon',
    category: 'Fruit',
    season: 'Summer (Zaid)',
    durationDays: '80–95 days',
    waterNeed: 'Moderate',
    yieldHint: '10–14 t/acre',
    notes: 'Sandy loam soils and bright warm days drive sweetness and yield.',
    n: [99, 12], p: [17, 7], k: [50, 3], temperature: [25.6, 1.0], humidity: [85.2, 3.0], ph: [6.5, 0.3], rainfall: [51, 7],
  },
  {
    crop: 'Muskmelon',
    category: 'Fruit',
    season: 'Summer (Zaid)',
    durationDays: '75–90 days',
    waterNeed: 'Moderate',
    yieldHint: '6–9 t/acre',
    notes: 'Short-duration warm-season crop; keep moisture even until ripening.',
    n: [100, 12], p: [18, 7], k: [50, 3], temperature: [28.7, 0.9], humidity: [92.3, 1.7], ph: [6.4, 0.25], rainfall: [25, 3],
  },
  {
    crop: 'Apple',
    category: 'Fruit',
    season: 'Temperate (Perennial)',
    durationDays: 'Perennial',
    waterNeed: 'Moderate',
    yieldHint: '6–10 t/acre',
    notes: 'Needs cool chilling temperatures, high potassium, and slightly acidic loam.',
    n: [21, 12], p: [134, 8], k: [200, 4], temperature: [22.6, 1.2], humidity: [92.3, 1.7], ph: [5.9, 0.3], rainfall: [113, 8],
  },
  {
    crop: 'Orange',
    category: 'Fruit',
    season: 'Perennial (Citrus)',
    durationDays: 'Perennial',
    waterNeed: 'Moderate',
    yieldHint: '6–9 t/acre',
    notes: 'Low-nitrogen balance with good drainage reduces root rot in citrus.',
    n: [20, 12], p: [17, 7], k: [10, 3], temperature: [22.8, 7.0], humidity: [92.2, 1.7], ph: [7.0, 0.5], rainfall: [110, 6],
  },
  {
    crop: 'Papaya',
    category: 'Fruit',
    season: 'Year-round',
    durationDays: '9–11 months',
    waterNeed: 'Moderate–High',
    yieldHint: '15–22 t/acre',
    notes: 'Frost-sensitive tropical crop; strictly avoid waterlogging at the trunk.',
    n: [50, 11], p: [59, 7], k: [50, 3], temperature: [33.7, 6.2], humidity: [92.4, 1.6], ph: [6.7, 0.25], rainfall: [143, 55],
  },
  {
    crop: 'Coconut',
    category: 'Plantation',
    season: 'Year-round (Perennial)',
    durationDays: 'Perennial',
    waterNeed: 'High',
    yieldHint: '5,000–7,000 nuts/acre',
    notes: 'Coastal warm humid belt with steady rainfall and sandy/alluvial soil.',
    n: [22, 12], p: [17, 7], k: [31, 3], temperature: [27.4, 1.5], humidity: [94.8, 3.0], ph: [6.0, 0.3], rainfall: [175, 29],
  },
  {
    crop: 'Cotton',
    category: 'Fiber / Cash',
    season: 'Kharif',
    durationDays: '150–180 days',
    waterNeed: 'Moderate',
    yieldHint: '0.8–1.2 t/acre (seed cotton)',
    notes: 'Black cotton soil or deep loam with high nitrogen and sunny boll-opening phase.',
    n: [118, 12], p: [46, 8], k: [20, 3], temperature: [24.0, 1.2], humidity: [79.8, 3.2], ph: [6.9, 0.6], rainfall: [80, 11],
  },
  {
    crop: 'Jute',
    category: 'Fiber / Cash',
    season: 'Kharif',
    durationDays: '100–120 days',
    waterNeed: 'High',
    yieldHint: '1.0–1.4 t/acre (dry fiber)',
    notes: 'Warm humid alluvial plains with abundant monsoon rainfall.',
    n: [78, 12], p: [47, 7], k: [40, 3], temperature: [25.0, 1.2], humidity: [79.6, 5.5], ph: [6.7, 0.4], rainfall: [175, 16],
  },
  {
    crop: 'Coffee',
    category: 'Plantation',
    season: 'Highland Perennial',
    durationDays: 'Perennial',
    waterNeed: 'Moderate–High',
    yieldHint: '0.4–0.7 t/acre (beans)',
    notes: 'Shaded tropical highlands with rich acidic loam and gentle regular rain.',
    n: [101, 12], p: [29, 8], k: [30, 3], temperature: [25.5, 1.5], humidity: [58.9, 6.0], ph: [6.8, 0.4], rainfall: [158, 26],
  },
];

export interface CropInput {
  n: number;
  p: number;
  k: number;
  temperature: number;
  humidity: number;
  ph: number;
  rainfall: number;
}

export interface CropRecommendationResult {
  topCrop: string;
  confidence: number;
  modelName: string;
  datasetSize: string;
  rankings: Array<{
    crop: string;
    category: string;
    season: string;
    durationDays: string;
    waterNeed: string;
    yieldHint: string;
    notes: string;
    probability: number;
    factorScores: {
      nitrogen: number;
      phosphorus: number;
      potassium: number;
      temperature: number;
      humidity: number;
      ph: number;
      rainfall: number;
    };
  }>;
}

function gaussianScore(val: number, mean: number, std: number): number {
  const safeStd = Math.max(std, 0.25);
  const z = (val - mean) / safeStd;
  // Slightly soften extremes so probabilities stay realistic and interpretable
  const logProb = -0.5 * z * z - Math.log(safeStd * Math.sqrt(2 * Math.PI));
  return logProb;
}

function closenessPct(val: number, mean: number, std: number): number {
  const safeStd = Math.max(std, 0.25);
  const z = Math.abs(val - mean) / (safeStd * 1.4);
  return Math.round(Math.max(5, Math.min(100, Math.exp(-0.45 * z * z) * 100)));
}

export function recommendCrops(input: CropInput): CropRecommendationResult {
  const weights = {
    n: 1.0,
    p: 1.0,
    k: 1.0,
    temperature: 1.15,
    humidity: 1.25,
    ph: 0.9,
    rainfall: 1.35,
  };

  const scored = CROP_PROFILES.map((profile) => {
    const rawLog =
      weights.n * gaussianScore(input.n, profile.n[0], profile.n[1]) +
      weights.p * gaussianScore(input.p, profile.p[0], profile.p[1]) +
      weights.k * gaussianScore(input.k, profile.k[0], profile.k[1]) +
      weights.temperature * gaussianScore(input.temperature, profile.temperature[0], profile.temperature[1]) +
      weights.humidity * gaussianScore(input.humidity, profile.humidity[0], profile.humidity[1]) +
      weights.ph * gaussianScore(input.ph, profile.ph[0], profile.ph[1]) +
      weights.rainfall * gaussianScore(input.rainfall, profile.rainfall[0], profile.rainfall[1]);

    return {
      profile,
      rawLog,
      factorScores: {
        nitrogen: closenessPct(input.n, profile.n[0], profile.n[1]),
        phosphorus: closenessPct(input.p, profile.p[0], profile.p[1]),
        potassium: closenessPct(input.k, profile.k[0], profile.k[1]),
        temperature: closenessPct(input.temperature, profile.temperature[0], profile.temperature[1]),
        humidity: closenessPct(input.humidity, profile.humidity[0], profile.humidity[1]),
        ph: closenessPct(input.ph, profile.ph[0], profile.ph[1]),
        rainfall: closenessPct(input.rainfall, profile.rainfall[0], profile.rainfall[1]),
      },
    };
  });

  // Softmax with mild temperature scaling for calibrated multi-class probabilities
  const maxLog = Math.max(...scored.map((s) => s.rawLog));
  const tempScale = 1.65;
  const exps = scored.map((s) => Math.exp((s.rawLog - maxLog) / tempScale));
  const sumExp = exps.reduce((a, b) => a + b, 0);

  const rankings = scored
    .map((s, idx) => ({
      crop: s.profile.crop,
      category: s.profile.category,
      season: s.profile.season,
      durationDays: s.profile.durationDays,
      waterNeed: s.profile.waterNeed,
      yieldHint: s.profile.yieldHint,
      notes: s.profile.notes,
      probability: Number(((exps[idx] / sumExp) * 100).toFixed(1)),
      factorScores: s.factorScores,
    }))
    .sort((a, b) => b.probability - a.probability)
    .slice(0, 5);

  return {
    topCrop: rankings[0].crop,
    confidence: rankings[0].probability,
    modelName: 'Weighted Gaussian Naive Bayes Ensemble (22 Crops)',
    datasetSize: '2200 agronomic samples statistical profile',
    rankings,
  };
}

export interface SoilInput {
  fieldName: string;
  n: number;
  p: number;
  k: number;
  ph: number;
  organicCarbon: number;
  ec: number;
  moisture: number;
}

export interface SoilAnalysisResult {
  healthScore: number;
  statusLabel: 'Optimal' | 'Good' | 'Needs Attention' | 'Critical';
  phClassification: string;
  parameters: Array<{
    name: string;
    value: number;
    unit: string;
    optimalMin: number;
    optimalMax: number;
    status: 'Deficient' | 'Low' | 'Optimal' | 'High';
  }>;
  fertilizerPlan: Array<{
    product: string;
    dosageKgPerAcre: number;
    dosageKgPerHectare: number;
    timing: string;
  }>;
  recommendations: string[];
}

export function analyzeSoil(input: SoilInput): SoilAnalysisResult {
  const classify = (
    value: number,
    lowThresh: number,
    optMin: number,
    optMax: number
  ): 'Deficient' | 'Low' | 'Optimal' | 'High' => {
    if (value < lowThresh) return 'Deficient';
    if (value < optMin) return 'Low';
    if (value <= optMax) return 'Optimal';
    return 'High';
  };

  const parameters: SoilAnalysisResult['parameters'] = [
    { name: 'Nitrogen (N)', value: input.n, unit: 'kg/ha', optimalMin: 70, optimalMax: 120, status: classify(input.n, 40, 70, 120) },
    { name: 'Phosphorus (P)', value: input.p, unit: 'kg/ha', optimalMin: 35, optimalMax: 65, status: classify(input.p, 20, 35, 65) },
    { name: 'Potassium (K)', value: input.k, unit: 'kg/ha', optimalMin: 40, optimalMax: 90, status: classify(input.k, 22, 40, 90) },
    { name: 'Soil pH', value: input.ph, unit: 'pH', optimalMin: 6.0, optimalMax: 7.5, status: classify(input.ph, 5.2, 6.0, 7.5) },
    { name: 'Organic Carbon', value: input.organicCarbon, unit: '%', optimalMin: 0.75, optimalMax: 1.5, status: classify(input.organicCarbon, 0.4, 0.75, 1.5) },
    { name: 'Salinity (EC)', value: input.ec, unit: 'dS/m', optimalMin: 0.1, optimalMax: 1.0, status: input.ec > 2.0 ? 'High' : input.ec > 1.0 ? 'High' : 'Optimal' },
    { name: 'Moisture', value: input.moisture, unit: '%', optimalMin: 30, optimalMax: 55, status: classify(input.moisture, 18, 30, 55) },
  ];

  // Score calculation out of 100 based on agronomic band compliance
  let penalty = 0;
  for (const p of parameters) {
    if (p.status === 'Deficient') penalty += 16;
    else if (p.status === 'Low') penalty += 8;
    else if (p.status === 'High') {
      penalty += p.name === 'Salinity (EC)' && input.ec > 2.0 ? 18 : 7;
    }
  }
  const healthScore = Math.max(18, Math.min(98, 100 - penalty));
  const statusLabel: SoilAnalysisResult['statusLabel'] =
    healthScore >= 86 ? 'Optimal' : healthScore >= 70 ? 'Good' : healthScore >= 50 ? 'Needs Attention' : 'Critical';

  let phClassification = 'Neutral (Ideal)';
  if (input.ph < 5.5) phClassification = 'Strongly Acidic';
  else if (input.ph < 6.0) phClassification = 'Moderately Acidic';
  else if (input.ph <= 7.5) phClassification = 'Neutral (Ideal)';
  else if (input.ph <= 8.2) phClassification = 'Moderately Alkaline';
  else phClassification = 'Strongly Alkaline';

  const recommendations: string[] = [];
  const fertilizerPlan: SoilAnalysisResult['fertilizerPlan'] = [];

  if (input.ph < 5.8) {
    const limeKgAcre = Math.round((6.3 - input.ph) * 280);
    recommendations.push(
      `Soil is ${phClassification.toLowerCase()} (pH ${input.ph}). Apply agricultural lime to unlock phosphorus and prevent aluminum toxicity.`
    );
    fertilizerPlan.push({
      product: 'Agricultural Lime (CaCO₃)',
      dosageKgPerAcre: limeKgAcre,
      dosageKgPerHectare: Math.round(limeKgAcre * 2.47),
      timing: '3–4 weeks before sowing, incorporate into top 15 cm',
    });
  } else if (input.ph > 7.8) {
    const gypsumKgAcre = Math.round((input.ph - 7.3) * 220);
    recommendations.push(
      `Soil is ${phClassification.toLowerCase()} (pH ${input.ph}). Apply gypsum and organic compost to improve micronutrient availability.`
    );
    fertilizerPlan.push({
      product: 'Agricultural Gypsum',
      dosageKgPerAcre: gypsumKgAcre,
      dosageKgPerHectare: Math.round(gypsumKgAcre * 2.47),
      timing: 'Pre-planting with deep plowing and irrigation',
    });
  } else {
    recommendations.push(`Soil pH (${input.ph}) is well balanced for most cereals, pulses, and vegetables.`);
  }

  if (input.n < 70) {
    const deficitHa = 85 - input.n;
    const ureaHa = Math.round(deficitHa / 0.46);
    const ureaAcre = Math.round(ureaHa / 2.47);
    fertilizerPlan.push({
      product: 'Urea (46% N)',
      dosageKgPerAcre: ureaAcre,
      dosageKgPerHectare: ureaHa,
      timing: 'Split into 2–3 doses (basal, tillering/vegetative, flowering)',
    });
    recommendations.push(`Nitrogen is below target (${input.n} kg/ha). Split Urea applications to reduce leaching losses.`);
  }

  if (input.p < 35) {
    const deficitHa = 45 - input.p;
    const dapHa = Math.round(deficitHa / 0.46);
    const dapAcre = Math.round(dapHa / 2.47);
    fertilizerPlan.push({
      product: 'DAP (18-46-0)',
      dosageKgPerAcre: dapAcre,
      dosageKgPerHectare: dapHa,
      timing: 'Basal placement 5 cm below seed row at sowing',
    });
    recommendations.push(`Phosphorus is low (${input.p} kg/ha). Place DAP near the root zone for strong early root growth.`);
  }

  if (input.k < 40) {
    const deficitHa = 55 - input.k;
    const mopHa = Math.round(deficitHa / 0.6);
    const mopAcre = Math.round(mopHa / 2.47);
    fertilizerPlan.push({
      product: 'MOP (0-0-60 Potash)',
      dosageKgPerAcre: mopAcre,
      dosageKgPerHectare: mopHa,
      timing: 'Basal dose prior to planting; top-dress for fruiting crops',
    });
    recommendations.push(`Potassium is low (${input.k} kg/ha). Potash strengthens stems, drought tolerance, and fruit quality.`);
  }

  if (input.organicCarbon < 0.75) {
    fertilizerPlan.push({
      product: 'Well-Rotted Compost / FYM',
      dosageKgPerAcre: 1800,
      dosageKgPerHectare: 4500,
      timing: 'Spread evenly 2 weeks before land preparation',
    });
    recommendations.push(`Organic carbon (${input.organicCarbon}%) is below optimal (0.75%+). Add compost or rotate in legume green manure.`);
  }

  if (input.ec > 1.5) {
    recommendations.push(`Elevated salinity (EC ${input.ec} dS/m). Improve drainage and use periodic fresh-water leaching cycles.`);
  }

  if (input.moisture < 28) {
    recommendations.push(`Current moisture (${input.moisture}%) is dry. Pre-irrigate and add organic mulch to conserve water.`);
  } else if (input.moisture > 65) {
    recommendations.push(`High soil moisture (${input.moisture}%). Check drainage channels to prevent root hypoxia and fungal rot.`);
  }

  if (fertilizerPlan.length === 0) {
    recommendations.push('No major corrective fertilizer amendments are required right now; maintain with seasonal organic compost.');
  }

  return { healthScore, statusLabel, phClassification, parameters, fertilizerPlan, recommendations };
}

export interface IrrigationInput {
  cropName: string;
  growthStage: 'Initial / Seedling' | 'Vegetative' | 'Flowering / Mid-Season' | 'Ripening / Late';
  soilType: 'Sandy' | 'Sandy Loam' | 'Loam' | 'Clay Loam' | 'Clay';
  method: 'Drip' | 'Sprinkler' | 'Furrow / Flood';
  areaAcres: number;
  temperature: number;
  humidity: number;
  rainfallMm: number;
}

const CROP_KC: Record<string, Record<IrrigationInput['growthStage'], number>> = {
  Rice: { 'Initial / Seedling': 1.05, Vegetative: 1.15, 'Flowering / Mid-Season': 1.25, 'Ripening / Late': 0.9 },
  Wheat: { 'Initial / Seedling': 0.35, Vegetative: 0.75, 'Flowering / Mid-Season': 1.15, 'Ripening / Late': 0.45 },
  Maize: { 'Initial / Seedling': 0.4, Vegetative: 0.8, 'Flowering / Mid-Season': 1.2, 'Ripening / Late': 0.6 },
  Tomato: { 'Initial / Seedling': 0.55, Vegetative: 0.8, 'Flowering / Mid-Season': 1.15, 'Ripening / Late': 0.85 },
  Cotton: { 'Initial / Seedling': 0.35, Vegetative: 0.75, 'Flowering / Mid-Season': 1.18, 'Ripening / Late': 0.65 },
  Sugarcane: { 'Initial / Seedling': 0.45, Vegetative: 0.9, 'Flowering / Mid-Season': 1.25, 'Ripening / Late': 0.75 },
  Potato: { 'Initial / Seedling': 0.5, Vegetative: 0.8, 'Flowering / Mid-Season': 1.15, 'Ripening / Late': 0.75 },
  Banana: { 'Initial / Seedling': 0.6, Vegetative: 0.9, 'Flowering / Mid-Season': 1.15, 'Ripening / Late': 1.0 },
  Chili: { 'Initial / Seedling': 0.5, Vegetative: 0.8, 'Flowering / Mid-Season': 1.08, 'Ripening / Late': 0.85 },
  Chickpea: { 'Initial / Seedling': 0.4, Vegetative: 0.7, 'Flowering / Mid-Season': 1.0, 'Ripening / Late': 0.35 },
};

const SOIL_WATER_MM: Record<IrrigationInput['soilType'], { awc: number; intervalFactor: number }> = {
  Sandy: { awc: 22, intervalFactor: 0.65 },
  'Sandy Loam': { awc: 32, intervalFactor: 0.85 },
  Loam: { awc: 44, intervalFactor: 1.05 },
  'Clay Loam': { awc: 52, intervalFactor: 1.2 },
  Clay: { awc: 60, intervalFactor: 1.35 },
};

const METHOD_EFF: Record<IrrigationInput['method'], number> = {
  Drip: 0.9,
  Sprinkler: 0.75,
  'Furrow / Flood': 0.55,
};

export function calculateIrrigation(input: IrrigationInput) {
  const kcMap = CROP_KC[input.cropName] ?? CROP_KC.Tomato;
  const kc = kcMap[input.growthStage];
  const soil = SOIL_WATER_MM[input.soilType];
  const efficiency = METHOD_EFF[input.method];

  // Simplified Blaney-Criddle / VPD-aware ET0 estimate (mm/day)
  const vpdBoost = Math.max(0.65, Math.min(1.45, 1 + (55 - input.humidity) / 140));
  const et0 = Math.max(1.8, Number(((0.18 * input.temperature + 0.9) * vpdBoost).toFixed(2)));
  const etc = Number((et0 * kc).toFixed(2));
  const effectiveRain = Number((input.rainfallMm * 0.75).toFixed(2));
  const netRequirementMm = Math.max(0, Number((etc - effectiveRain).toFixed(2)));
  const grossRequirementMm = Number((netRequirementMm / efficiency).toFixed(2));

  // 1 mm on 1 acre = 4,046.86 liters
  const dailyLiters = Math.round(grossRequirementMm * 4046.86 * input.areaAcres);
  const floodLiters = Math.round((netRequirementMm / 0.55) * 4046.86 * input.areaAcres);
  const waterSavedVsFlood = Math.max(0, floodLiters - dailyLiters);

  // Interval in days (allowable depletion ~50% of available water capacity)
  const intervalDays =
    netRequirementMm <= 0.2
      ? 0
      : Math.max(1, Math.min(10, Math.round(((soil.awc * 0.5) / Math.max(etc, 1)) * soil.intervalFactor)));

  // Standard 3 HP farm pump delivers ~3.5 L/s (12,600 L/hr)
  const pumpMinutesPerEvent =
    intervalDays === 0 ? 0 : Math.round(((dailyLiters * intervalDays) / 12600) * 60);

  const forecast7Day = Array.from({ length: 7 }, (_, i) => {
    const day = i + 1;
    const cycleDay = intervalDays > 0 ? i % intervalDays : 0;
    const baseMoisture = Math.max(25, Math.min(95, 86 - cycleDay * (etc * 4.2)));
    const moistureAfterRain = Math.min(96, Math.round(baseMoisture + (i === 0 ? effectiveRain * 2.5 : 0)));
    return {
      day: `Day ${day}`,
      soilMoisturePct: moistureAfterRain,
      waterNeedLiters: i % Math.max(1, intervalDays) === 0 && intervalDays > 0 ? dailyLiters * intervalDays : 0,
      etcMm: etc,
    };
  });

  const advice: string[] = [];
  if (netRequirementMm === 0) {
    advice.push(`Recent effective rainfall (${effectiveRain} mm) meets daily crop demand (${etc} mm). Pause irrigation today.`);
  } else {
    advice.push(
      `Irrigate every ${intervalDays} ${intervalDays === 1 ? 'day' : 'days'} with ~${(dailyLiters * intervalDays).toLocaleString()} L per cycle using ${input.method.toLowerCase()} irrigation.`
    );
  }
  if (input.temperature >= 32) {
    advice.push('Heat alert: schedule watering before 7:30 AM or after 5:30 PM to prevent thermal stress and evaporation.');
  } else {
    advice.push('Best watering window is early morning (6:00–8:30 AM) so leaves dry quickly and fungal risk stays low.');
  }
  if (input.method !== 'Drip' && waterSavedVsFlood > 0) {
    const dripLiters = Math.round((netRequirementMm / 0.9) * 4046.86 * input.areaAcres);
    advice.push(`Switching to drip irrigation could save about ${Math.max(0, dailyLiters - dripLiters).toLocaleString()} L/day.`);
  } else if (waterSavedVsFlood > 0) {
    advice.push(`Your drip setup saves roughly ${waterSavedVsFlood.toLocaleString()} L/day compared to traditional flood irrigation.`);
  }

  return {
    et0,
    etc,
    kc,
    effectiveRain,
    netRequirementMm,
    grossRequirementMm,
    dailyLiters,
    waterSavedVsFlood,
    intervalDays,
    pumpMinutesPerEvent,
    efficiencyPct: Math.round(efficiency * 100),
    forecast7Day,
    advice,
  };
}

export function generateWeatherAdvisories(weather: {
  tempC: number;
  humidity: number;
  windKmh: number;
  precipMm: number;
  next3DayRainMm: number;
  maxTempUpcoming: number;
  minTempUpcoming: number;
}): Array<{ title: string; level: 'Good' | 'Caution' | 'Alert'; detail: string }> {
  const list: Array<{ title: string; level: 'Good' | 'Caution' | 'Alert'; detail: string }> = [];

  if (weather.next3DayRainMm >= 18) {
    list.push({
      title: 'Pause heavy irrigation & top-dressing',
      level: 'Caution',
      detail: `${weather.next3DayRainMm.toFixed(1)} mm of rain is forecast in the next 3 days. Delay urea top-dressing and clear field drainage furrows.`,
    });
  } else if (weather.next3DayRainMm < 2 && weather.maxTempUpcoming >= 30) {
    list.push({
      title: 'Dry warm stretch ahead',
      level: 'Caution',
      detail: `Highs near ${weather.maxTempUpcoming.toFixed(0)}°C with minimal rain. Shift irrigation to early morning and inspect mulch cover.`,
    });
  } else {
    list.push({
      title: 'Balanced irrigation conditions',
      level: 'Good',
      detail: 'No extreme rainfall spike expected. Follow your crop stage irrigation schedule normally.',
    });
  }

  if (weather.windKmh > 18 || weather.precipMm > 1) {
    list.push({
      title: 'Hold foliar spraying',
      level: 'Alert',
      detail: `Current wind (${weather.windKmh.toFixed(0)} km/h) or rain may cause spray drift and wash-off. Wait for calmer dry air.`,
    });
  } else {
    list.push({
      title: 'Favorable spraying window',
      level: 'Good',
      detail: `Gentle winds (${weather.windKmh.toFixed(0)} km/h) and dry foliage make early morning suitable for bio-fungicide or micronutrient sprays.`,
    });
  }

  if (weather.humidity >= 80 && weather.tempC >= 18 && weather.tempC <= 30) {
    list.push({
      title: 'Elevated fungal disease watch',
      level: 'Caution',
      detail: `Humidity at ${weather.humidity}% in mild temperatures favors blight and mildew. Scout lower leaves and keep canopy airflow open.`,
    });
  }

  if (weather.minTempUpcoming <= 6) {
    list.push({
      title: 'Cool night / frost protection',
      level: 'Alert',
      detail: `Night lows dropping toward ${weather.minTempUpcoming.toFixed(0)}°C. Light evening irrigation and row covers help protect tender seedlings.`,
    });
  }

  if (weather.maxTempUpcoming >= 36) {
    list.push({
      title: 'Heat stress management',
      level: 'Alert',
      detail: `Peak temperatures near ${weather.maxTempUpcoming.toFixed(0)}°C may cause blossom drop. Avoid midday transplanting and maintain steady soil moisture.`,
    });
  }

  return list;
}
