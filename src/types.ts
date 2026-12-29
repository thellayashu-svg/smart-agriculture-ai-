export type ViewId =
  | 'dashboard'
  | 'crop'
  | 'disease'
  | 'soil'
  | 'irrigation'
  | 'weather'
  | 'history'
  | 'python-guide';

export interface Farmer {
  id: number;
  name: string;
  email: string;
  farmName: string;
  location: string;
  farmSizeAcres: number;
  primarySoilType: 'Sandy' | 'Sandy Loam' | 'Loam' | 'Clay Loam' | 'Clay';
  isGuest: boolean;
  createdAt: string;
}

export interface WeatherData {
  location: {
    name: string;
    region: string;
    country: string;
    latitude: number;
    longitude: number;
    timezone: string;
  };
  current: {
    tempC: number;
    feelsLikeC: number;
    humidity: number;
    precipitationMm: number;
    windKmh: number;
    cloudCover: number;
    weatherCode: number;
    condition: string;
  };
  daily: Array<{
    date: string;
    condition: string;
    weatherCode: number;
    tempMax: number;
    tempMin: number;
    rainMm: number;
    rainProb: number;
    windMax: number;
  }>;
  weeklyRainfallMm: number;
  advisories: Array<{
    title: string;
    level: 'Good' | 'Caution' | 'Alert';
    detail: string;
  }>;
}

export interface DashboardData {
  counts: {
    cropCount: number;
    diseaseCount: number;
    soilCount: number;
    irrigationCount: number;
  };
  latestCrop: {
    top_crop: string;
    confidence: number;
    created_at: string;
  } | null;
  latestSoil: {
    field_name: string;
    ph: number;
    health_score: number;
    status_label: string;
    n: number;
    p: number;
    k: number;
    created_at: string;
  } | null;
  latestDisease: {
    disease_name: string;
    crop_name: string;
    severity: string;
    is_healthy: number;
    created_at: string;
  } | null;
  latestIrrigation: {
    crop_name: string;
    daily_liters: number;
    interval_days: number;
    method: string;
    created_at: string;
  } | null;
  recentSoilTrend: Array<{
    field_name: string;
    n: number;
    p: number;
    k: number;
    ph: number;
    health_score: number;
    created_at: string;
  }>;
  recentActivity: Array<{
    id: number;
    type: 'crop' | 'disease' | 'soil' | 'irrigation';
    title: string;
    metric: string;
    created_at: string;
  }>;
}

export interface CropResult {
  id: number;
  topCrop: string;
  confidence: number;
  modelName: string;
  datasetSize: string;
  aiNote: string | null;
  aiWarning: string | null;
  createdAt: string;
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

export interface DiseaseResult {
  id: number;
  imageLabel: string;
  cropName: string;
  diseaseName: string;
  isHealthy: boolean;
  confidence: number;
  severity: 'None' | 'Low' | 'Moderate' | 'High';
  summary: string;
  symptoms: string[];
  organicTreatment: string[];
  chemicalTreatment: string[];
  prevention: string[];
  createdAt: string;
}

export interface SoilResult {
  id: number;
  fieldName: string;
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
  createdAt: string;
}

export interface IrrigationResult {
  id: number;
  cropName: string;
  growthStage: string;
  soilType: string;
  method: string;
  areaAcres: number;
  et0: number;
  etc: number;
  kc: number;
  effectiveRain: number;
  netRequirementMm: number;
  grossRequirementMm: number;
  dailyLiters: number;
  waterSavedVsFlood: number;
  intervalDays: number;
  pumpMinutesPerEvent: number;
  efficiencyPct: number;
  forecast7Day: Array<{
    day: string;
    soilMoisturePct: number;
    waterNeedLiters: number;
    etcMm: number;
  }>;
  advice: string[];
  createdAt: string;
}

export interface RecordsPayload {
  crops: Array<{
    id: number;
    n: number;
    p: number;
    k: number;
    ph: number;
    temperature: number;
    humidity: number;
    rainfall: number;
    top_crop: string;
    confidence: number;
    ai_note: string | null;
    created_at: string;
  }>;
  diseases: Array<{
    id: number;
    image_label: string;
    crop_name: string;
    disease_name: string;
    isHealthy: boolean;
    confidence: number;
    severity: string;
    summary: string;
    created_at: string;
  }>;
  soils: Array<{
    id: number;
    field_name: string;
    n: number;
    p: number;
    k: number;
    ph: number;
    organic_carbon: number;
    ec: number;
    moisture: number;
    health_score: number;
    status_label: string;
    created_at: string;
  }>;
  irrigations: Array<{
    id: number;
    crop_name: string;
    growth_stage: string;
    soil_type: string;
    method: string;
    area_acres: number;
    daily_liters: number;
    etc_mm: number;
    interval_days: number;
    created_at: string;
  }>;
}
