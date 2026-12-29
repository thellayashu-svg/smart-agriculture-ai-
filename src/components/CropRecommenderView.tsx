import { useState, type FormEvent } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CloudSun, Sprout } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { CropResult, WeatherData } from '../types';

interface CropRecommenderViewProps {
  weather: WeatherData | null;
  onRecordSaved: () => void;
}

const PRESETS = [
  { label: 'Monsoon Paddy', n: 85, p: 45, k: 40, ph: 6.4, temperature: 24, humidity: 82, rainfall: 220 },
  { label: 'Winter Pulses', n: 35, p: 68, k: 78, ph: 7.2, temperature: 19, humidity: 20, rainfall: 75 },
  { label: 'Cotton Belt', n: 118, p: 46, k: 22, ph: 6.9, temperature: 25, humidity: 78, rainfall: 82 },
  { label: 'Tropical Banana', n: 100, p: 80, k: 50, ph: 6.0, temperature: 27, humidity: 81, rainfall: 108 },
];

export function CropRecommenderView({ weather, onRecordSaved }: CropRecommenderViewProps) {
  const [n, setN] = useState(80);
  const [p, setP] = useState(48);
  const [k, setK] = useState(40);
  const [ph, setPh] = useState(6.5);
  const [temperature, setTemperature] = useState(24);
  const [humidity, setHumidity] = useState(76);
  const [rainfall, setRainfall] = useState(145);
  const [includeAiNote, setIncludeAiNote] = useState(true);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CropResult | null>(null);

  const fillFromWeather = () => {
    if (!weather) return;
    setTemperature(Math.round(weather.current.tempC * 10) / 10);
    setHumidity(Math.round(weather.current.humidity));
    // Extrapolate seasonal monthly rainfall gently from 7-day forecast when non-zero
    const estMonthly = Math.max(20, Math.min(300, Math.round(weather.weeklyRainfallMm * 4)));
    if (weather.weeklyRainfallMm > 0) setRainfall(estMonthly);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await apiRequest<CropResult>('/api/crop/recommend', {
        method: 'POST',
        body: JSON.stringify({ n, p, k, ph, temperature, humidity, rainfall, includeAiNote }),
      });
      setResult(res);
      onRecordSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate recommendation.');
    } finally {
      setBusy(false);
    }
  };

  const topMatch = result?.rankings[0];
  const factorChartData = topMatch
    ? [
        { factor: 'N', score: topMatch.factorScores.nitrogen },
        { factor: 'P', score: topMatch.factorScores.phosphorus },
        { factor: 'K', score: topMatch.factorScores.potassium },
        { factor: 'pH', score: topMatch.factorScores.ph },
        { factor: 'Temp', score: topMatch.factorScores.temperature },
        { factor: 'Humidity', score: topMatch.factorScores.humidity },
        { factor: 'Rain', score: topMatch.factorScores.rainfall },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#14231B] tracking-tight">
            AI Crop Recommendation
          </h2>
          <p className="text-sm text-[#4D6155] mt-1">
            Enter soil NPK nutrients, pH, and climate readings to rank the best-suited crops across 22 agronomic profiles.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {weather && (
            <button
              type="button"
              onClick={fillFromWeather}
              className="h-9 px-3 rounded-lg border border-[#DCE3D8] bg-white hover:bg-[#F6F8F5] text-xs font-medium text-[#14231B] flex items-center gap-1.5 whitespace-nowrap"
            >
              <CloudSun className="w-3.5 h-3.5 text-[#1B6B46]" />
              <span>Use {weather.location.name} Weather</span>
            </button>
          )}
        </div>
      </div>

      {/* Presets bar */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-[#4D6155] mr-1">Sample field conditions:</span>
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => {
              setN(preset.n);
              setP(preset.p);
              setK(preset.k);
              setPh(preset.ph);
              setTemperature(preset.temperature);
              setHumidity(preset.humidity);
              setRainfall(preset.rainfall);
            }}
            className="h-8 px-3 rounded-md bg-white border border-[#DCE3D8] hover:border-[#1B6B46] text-[#14231B] font-medium transition-colors whitespace-nowrap"
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-5 bg-white border border-[#DCE3D8] rounded-xl p-6 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FieldSlider label="Nitrogen (N)" unit="kg/ha" value={n} min={0} max={140} step={1} onChange={setN} />
            <FieldSlider label="Phosphorus (P)" unit="kg/ha" value={p} min={5} max={145} step={1} onChange={setP} />
            <FieldSlider label="Potassium (K)" unit="kg/ha" value={k} min={5} max={205} step={1} onChange={setK} />
            <FieldSlider label="Soil pH" unit="pH" value={ph} min={3.5} max={9.5} step={0.1} onChange={setPh} />
            <FieldSlider label="Temperature" unit="°C" value={temperature} min={8} max={45} step={0.5} onChange={setTemperature} />
            <FieldSlider label="Humidity" unit="%" value={humidity} min={14} max={100} step={1} onChange={setHumidity} />
          </div>

          <FieldSlider label="Expected Rainfall" unit="mm" value={rainfall} min={20} max={300} step={5} onChange={setRainfall} />

          <label className="flex items-center gap-2.5 text-sm text-[#4D6155] pt-1">
            <input
              type="checkbox"
              checked={includeAiNote}
              onChange={(e) => setIncludeAiNote(e.target.checked)}
              className="rounded border-[#DCE3D8] text-[#1B6B46] focus:ring-[#1B6B46]"
            />
            <span>Include plain-English agronomic planting note</span>
          </label>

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
            <Sprout className="w-4 h-4" />
            <span>{busy ? 'Running ML Model...' : 'Recommend Best Crops'}</span>
          </button>
        </form>

        {/* Results */}
        <div className="xl:col-span-7 space-y-6">
          {!result ? (
            <div className="bg-white border border-[#DCE3D8] rounded-xl p-10 text-center">
              <Sprout className="w-10 h-10 text-[#1B6B46] mx-auto mb-3" strokeWidth={1.6} />
              <h3 className="font-display text-lg font-semibold text-[#14231B]">
                Ready to evaluate your field
              </h3>
              <p className="text-sm text-[#4D6155] mt-1.5 max-w-md mx-auto">
                Adjust the soil and weather sliders on the left, or pick a sample preset, then run the model to view ranked crop matches and save the result to your ledger.
              </p>
            </div>
          ) : (
            <>
              <div className="bg-white border border-[#DCE3D8] rounded-xl p-6">
                <p className="text-xs font-medium text-[#4D6155]">
                  Best Match · {topMatch?.category} · {topMatch?.season}
                </p>
                <div className="flex flex-wrap items-baseline justify-between gap-3 mt-1">
                  <h3 className="font-display text-3xl font-semibold text-[#14231B]">
                    {result.topCrop}
                  </h3>
                  <span className="font-mono text-2xl font-semibold text-[#1B6B46] tabular-nums">
                    {result.confidence.toFixed(1)}% fit
                  </span>
                </div>
                <p className="text-sm text-[#4D6155] mt-2 leading-relaxed">{topMatch?.notes}</p>

                <div className="grid grid-cols-3 gap-4 border-t border-[#DCE3D8] mt-5 pt-4 text-sm">
                  <div>
                    <p className="text-xs text-[#4D6155]">Duration</p>
                    <p className="font-medium text-[#14231B] mt-0.5">{topMatch?.durationDays}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#4D6155]">Water Need</p>
                    <p className="font-medium text-[#14231B] mt-0.5">{topMatch?.waterNeed}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#4D6155]">Typical Yield</p>
                    <p className="font-medium text-[#14231B] mt-0.5">{topMatch?.yieldHint}</p>
                  </div>
                </div>

                {result.aiNote && (
                  <div className="mt-5 pt-4 border-t border-[#DCE3D8]">
                    <p className="text-xs font-semibold text-[#14231B] mb-1">Agronomist Note</p>
                    <p className="text-sm text-[#4D6155] leading-relaxed">{result.aiNote}</p>
                  </div>
                )}
                {result.aiWarning && (
                  <p className="mt-3 text-xs text-[#B45309]">
                    Note: {result.aiWarning}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Top 5 Ranking */}
                <div className="bg-white border border-[#DCE3D8] rounded-xl p-6">
                  <h4 className="font-display text-base font-semibold text-[#14231B] mb-4">
                    Top 5 Crop Probabilities
                  </h4>
                  <div className="space-y-3.5">
                    {result.rankings.map((item, idx) => (
                      <div key={item.crop}>
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span className={idx === 0 ? 'font-semibold text-[#14231B]' : 'text-[#4D6155]'}>
                            {idx + 1}. {item.crop}
                          </span>
                          <span className="font-mono text-xs text-[#14231B] tabular-nums">
                            {item.probability.toFixed(1)}%
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-[#EEF2EC] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${Math.max(4, item.probability)}%`,
                              backgroundColor: idx === 0 ? '#1B6B46' : '#7AA88E',
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-[#6A7F72] mt-4">
                    Model: {result.modelName}
                  </p>
                </div>

                {/* Factor Fit Chart */}
                <div className="bg-white border border-[#DCE3D8] rounded-xl p-6">
                  <h4 className="font-display text-base font-semibold text-[#14231B] mb-1">
                    {result.topCrop} Parameter Match (%)
                  </h4>
                  <p className="text-xs text-[#4D6155] mb-3">
                    How closely each input matches ideal {result.topCrop} growing conditions
                  </p>
                  <div className="h-[200px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={factorChartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E5EBE2" vertical={false} />
                        <XAxis dataKey="factor" tick={{ fill: '#4D6155', fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis domain={[0, 100]} tick={{ fill: '#4D6155', fontSize: 11 }} axisLine={false} tickLine={false} />
                        <Tooltip
                          formatter={(val) => [`${val}%`, 'Match']}
                          contentStyle={{
                            backgroundColor: '#FFFFFF',
                            border: '1px solid #DCE3D8',
                            borderRadius: '8px',
                            fontSize: '12px',
                          }}
                        />
                        <Bar dataKey="score" fill="#1B6B46" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function FieldSlider({
  label,
  unit,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (val: number) => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1.5">
        <span className="font-medium text-[#14231B]">{label}</span>
        <span className="font-mono text-[#4D6155] tabular-nums">
          {value} {unit}
        </span>
      </div>
      <div className="flex items-center gap-2.5">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="flex-1 accent-[#1B6B46]"
        />
        <input
          type="number"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-16 h-8 px-2 rounded-md border border-[#DCE3D8] text-xs font-mono tabular-nums text-[#14231B] focus:outline-none focus:border-[#1B6B46]"
        />
      </div>
    </div>
  );
}
