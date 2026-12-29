import { useState, type FormEvent } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CloudSun, Droplets } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { Farmer, IrrigationResult, WeatherData } from '../types';

interface IrrigationViewProps {
  farmer: Farmer;
  weather: WeatherData | null;
  onRecordSaved: () => void;
}

const CROPS = ['Tomato', 'Rice', 'Wheat', 'Maize', 'Cotton', 'Sugarcane', 'Potato', 'Banana', 'Chili', 'Chickpea'];

export function IrrigationView({ farmer, weather, onRecordSaved }: IrrigationViewProps) {
  const [cropName, setCropName] = useState('Tomato');
  const [growthStage, setGrowthStage] = useState<'Initial / Seedling' | 'Vegetative' | 'Flowering / Mid-Season' | 'Ripening / Late'>('Flowering / Mid-Season');
  const [soilType, setSoilType] = useState<Farmer['primarySoilType']>(farmer.primarySoilType || 'Loam');
  const [method, setMethod] = useState<'Drip' | 'Sprinkler' | 'Furrow / Flood'>('Drip');
  const [areaAcres, setAreaAcres] = useState(farmer.farmSizeAcres || 2);
  const [temperature, setTemperature] = useState(29);
  const [humidity, setHumidity] = useState(55);
  const [rainfallMm, setRainfallMm] = useState(0);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<IrrigationResult | null>(null);

  const fillLiveWeather = () => {
    if (!weather) return;
    setTemperature(Math.round(weather.current.tempC * 10) / 10);
    setHumidity(Math.round(weather.current.humidity));
    setRainfallMm(Math.round((weather.daily[0]?.rainMm ?? 0) * 10) / 10);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await apiRequest<IrrigationResult>('/api/irrigation/calculate', {
        method: 'POST',
        body: JSON.stringify({
          cropName,
          growthStage,
          soilType,
          method,
          areaAcres,
          temperature,
          humidity,
          rainfallMm,
        }),
      });
      setResult(res);
      onRecordSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to calculate irrigation plan.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#14231B] tracking-tight">
            Smart Irrigation Planner
          </h2>
          <p className="text-sm text-[#4D6155] mt-1">
            Calculate crop water demand using evapotranspiration coefficients (ETc), soil water retention, recent rain, and irrigation efficiency.
          </p>
        </div>
        {weather && (
          <button
            type="button"
            onClick={fillLiveWeather}
            className="h-9 px-3 rounded-lg border border-[#DCE3D8] bg-white hover:bg-[#F6F8F5] text-xs font-medium text-[#14231B] flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto"
          >
            <CloudSun className="w-3.5 h-3.5 text-[#1B6B46]" />
            <span>Sync {weather.location.name} Weather</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-5 bg-white border border-[#DCE3D8] rounded-xl p-6 space-y-4"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#14231B] mb-1">Crop</label>
              <select
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#DCE3D8] bg-white text-sm text-[#14231B]"
              >
                {CROPS.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#14231B] mb-1">Area (acres)</label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                required
                value={areaAcres}
                onChange={(e) => setAreaAcres(Number(e.target.value))}
                className="w-full h-9 px-3 rounded-lg border border-[#DCE3D8] font-mono text-sm tabular-nums text-[#14231B]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#14231B] mb-1">Growth Stage</label>
            <select
              value={growthStage}
              onChange={(e) => setGrowthStage(e.target.value as typeof growthStage)}
              className="w-full h-9 px-3 rounded-lg border border-[#DCE3D8] bg-white text-sm text-[#14231B]"
            >
              <option>Initial / Seedling</option>
              <option>Vegetative</option>
              <option>Flowering / Mid-Season</option>
              <option>Ripening / Late</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#14231B] mb-1">Soil Texture</label>
              <select
                value={soilType}
                onChange={(e) => setSoilType(e.target.value as Farmer['primarySoilType'])}
                className="w-full h-9 px-3 rounded-lg border border-[#DCE3D8] bg-white text-sm text-[#14231B]"
              >
                <option>Sandy</option>
                <option>Sandy Loam</option>
                <option>Loam</option>
                <option>Clay Loam</option>
                <option>Clay</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#14231B] mb-1">Irrigation Method</label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value as typeof method)}
                className="w-full h-9 px-3 rounded-lg border border-[#DCE3D8] bg-white text-sm text-[#14231B]"
              >
                <option>Drip</option>
                <option>Sprinkler</option>
                <option>Furrow / Flood</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-1">
            <div>
              <label className="block text-xs font-medium text-[#14231B] mb-1">Temp (°C)</label>
              <input
                type="number"
                step="0.5"
                value={temperature}
                onChange={(e) => setTemperature(Number(e.target.value))}
                className="w-full h-9 px-3 rounded-lg border border-[#DCE3D8] font-mono text-sm tabular-nums text-[#14231B]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#14231B] mb-1">Humidity (%)</label>
              <input
                type="number"
                min={5}
                max={100}
                value={humidity}
                onChange={(e) => setHumidity(Number(e.target.value))}
                className="w-full h-9 px-3 rounded-lg border border-[#DCE3D8] font-mono text-sm tabular-nums text-[#14231B]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#14231B] mb-1">Rain (mm)</label>
              <input
                type="number"
                min={0}
                step="0.5"
                value={rainfallMm}
                onChange={(e) => setRainfallMm(Number(e.target.value))}
                className="w-full h-9 px-3 rounded-lg border border-[#DCE3D8] font-mono text-sm tabular-nums text-[#14231B]"
              />
            </div>
          </div>

          {error && (
            <div className="px-3.5 py-2.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full h-11 rounded-lg bg-[#1B6B46] hover:bg-[#145336] disabled:opacity-60 text-white text-sm font-medium transition-colors flex items-center justify-center gap-2"
          >
            <Droplets className="w-4 h-4" />
            <span>{busy ? 'Calculating...' : 'Calculate Irrigation Schedule'}</span>
          </button>
        </form>

        <div className="xl:col-span-7 space-y-6">
          {!result ? (
            <div className="bg-white border border-[#DCE3D8] rounded-xl p-10 text-center">
              <Droplets className="w-10 h-10 text-[#1B6B46] mx-auto mb-3" strokeWidth={1.6} />
              <h3 className="font-display text-lg font-semibold text-[#14231B]">
                Estimate daily water & pump schedule
              </h3>
              <p className="text-sm text-[#4D6155] mt-1.5 max-w-md mx-auto">
                Select your crop, stage, soil texture, and irrigation method to compute daily liters needed, interval days, and water savings versus flood irrigation.
              </p>
            </div>
          ) : (
            <>
              <div className="bg-white border border-[#DCE3D8] rounded-xl grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 divide-[#DCE3D8]">
                <div className="p-5">
                  <p className="text-xs text-[#4D6155]">Daily Water</p>
                  <p className="font-mono text-xl font-semibold text-[#14231B] tabular-nums mt-1">
                    {result.dailyLiters.toLocaleString()} L
                  </p>
                  <p className="text-xs text-[#6A7F72] mt-0.5">{result.grossRequirementMm} mm gross</p>
                </div>
                <div className="p-5">
                  <p className="text-xs text-[#4D6155]">Interval</p>
                  <p className="font-mono text-xl font-semibold text-[#14231B] tabular-nums mt-1">
                    {result.intervalDays === 0 ? 'Skip today' : `Every ${result.intervalDays}d`}
                  </p>
                  <p className="text-xs text-[#6A7F72] mt-0.5">ETc {result.etc} mm/day</p>
                </div>
                <div className="p-5">
                  <p className="text-xs text-[#4D6155]">Pump Time (3 HP)</p>
                  <p className="font-mono text-xl font-semibold text-[#14231B] tabular-nums mt-1">
                    {result.pumpMinutesPerEvent} min
                  </p>
                  <p className="text-xs text-[#6A7F72] mt-0.5">Per watering cycle</p>
                </div>
                <div className="p-5">
                  <p className="text-xs text-[#4D6155]">Saved vs Flood</p>
                  <p className="font-mono text-xl font-semibold text-[#1B6B46] tabular-nums mt-1">
                    {result.waterSavedVsFlood.toLocaleString()} L
                  </p>
                  <p className="text-xs text-[#6A7F72] mt-0.5">{result.efficiencyPct}% efficiency</p>
                </div>
              </div>

              <div className="bg-white border border-[#DCE3D8] rounded-xl p-6">
                <h4 className="font-display text-base font-semibold text-[#14231B] mb-1">
                  7-Day Projected Root-Zone Moisture (%)
                </h4>
                <p className="text-xs text-[#4D6155] mb-4">
                  Estimated drying and refill rhythm for {result.cropName} on {result.soilType.toLowerCase()} soil
                </p>
                <div className="h-[220px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={result.forecast7Day} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                      <defs>
                        <linearGradient id="moistureGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#1B6B46" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="#1B6B46" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5EBE2" vertical={false} />
                      <XAxis dataKey="day" tick={{ fill: '#4D6155', fontSize: 12 }} axisLine={false} tickLine={false} />
                      <YAxis domain={[0, 100]} tick={{ fill: '#4D6155', fontSize: 12 }} axisLine={false} tickLine={false} />
                      <Tooltip
                        formatter={(val) => [`${val}%`, 'Soil Moisture']}
                        contentStyle={{
                          backgroundColor: '#FFFFFF',
                          border: '1px solid #DCE3D8',
                          borderRadius: '8px',
                          fontSize: '12px',
                        }}
                      />
                      <Area type="monotone" dataKey="soilMoisturePct" stroke="#1B6B46" strokeWidth={2} fill="url(#moistureGrad)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white border border-[#DCE3D8] rounded-xl p-6">
                <h4 className="font-display text-base font-semibold text-[#14231B] mb-3">
                  Irrigation Guidance
                </h4>
                <ul className="space-y-2 text-sm text-[#4D6155] leading-relaxed list-disc pl-5">
                  {result.advice.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
                <p className="text-xs text-[#6A7F72] mt-4 font-mono tabular-nums">
                  ET0: {result.et0} mm/day · Crop Kc: {result.kc} · Effective Rain: {result.effectiveRain} mm
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
