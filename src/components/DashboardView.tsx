import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowUpRight, CloudSun, Droplets, FlaskConical, Leaf, Sprout } from 'lucide-react';
import { apiRequest, formatShortDate } from '../lib/api';
import type { DashboardData, Farmer, ViewId, WeatherData } from '../types';

interface DashboardViewProps {
  farmer: Farmer;
  onNavigate: (view: ViewId) => void;
  weather: WeatherData | null;
  weatherLoading: boolean;
  refreshTick: number;
}

const ACTIVITY_LABELS: Record<string, string> = {
  crop: 'Crop Match',
  disease: 'Leaf Scan',
  soil: 'Soil Test',
  irrigation: 'Irrigation Plan',
};

export function DashboardView({
  farmer,
  onNavigate,
  weather,
  weatherLoading,
  refreshTick,
}: DashboardViewProps) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiRequest<DashboardData>('/api/dashboard')
      .then((res) => {
        if (active) {
          setData(res);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load dashboard.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshTick]);

  const soilChartData = (data?.recentSoilTrend || []).map((row) => ({
    name: row.field_name.length > 14 ? `${row.field_name.slice(0, 14)}…` : row.field_name,
    Nitrogen: row.n,
    Phosphorus: row.p,
    Potassium: row.k,
  }));

  return (
    <div className="space-y-6">
      {/* Greeting & Quick Actions */}
      <div className="bg-white border border-[#DCE3D8] rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-center">
          <p className="text-sm text-[#4D6155]">
            {farmer.farmName} · {farmer.location} · {farmer.farmSizeAcres} acres
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#14231B] mt-1.5 text-balance">
            Welcome back, {farmer.name.split(' ')[0]}.
          </h2>
          <p className="text-sm text-[#4D6155] leading-relaxed mt-2 max-w-2xl">
            Review your latest soil balance, live local weather outlook, crop suitability matches, and saved plant health inspections.
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-5">
            <button
              type="button"
              onClick={() => onNavigate('disease')}
              className="h-10 px-4 rounded-lg bg-[#1B6B46] hover:bg-[#145336] text-white text-sm font-medium transition-colors flex items-center gap-2 whitespace-nowrap"
            >
              <Leaf className="w-4 h-4" />
              <span>Scan Leaf Image</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('crop')}
              className="h-10 px-4 rounded-lg border border-[#DCE3D8] bg-white hover:bg-[#F6F8F5] text-[#14231B] text-sm font-medium transition-colors whitespace-nowrap"
            >
              Recommend Crop
            </button>
            <button
              type="button"
              onClick={() => onNavigate('soil')}
              className="h-10 px-4 rounded-lg border border-[#DCE3D8] bg-white hover:bg-[#F6F8F5] text-[#14231B] text-sm font-medium transition-colors whitespace-nowrap"
            >
              Analyze Soil
            </button>
          </div>
        </div>
        <div className="relative hidden lg:block lg:col-span-4 min-h-[200px]">
          <img
            src="/src/assets/images/hero_farmland_sunrise_1798533376041.jpg"
            alt="Morning sunlight over green terraced farm fields"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">
          {error}
        </div>
      )}

      {/* 4-column flat KPI strip */}
      <div className="bg-white border border-[#DCE3D8] rounded-xl grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#DCE3D8]">
        <div className="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#4D6155]">
            <span>Top Recommended Crop</span>
            <Sprout className="w-4 h-4 text-[#1B6B46]" />
          </div>
          {loading ? (
            <div className="h-8 w-28 bg-[#EEF2EC] rounded mt-3 animate-pulse" />
          ) : data?.latestCrop ? (
            <>
              <p className="font-display text-2xl font-semibold text-[#14231B] mt-2">
                {data.latestCrop.top_crop}
              </p>
              <p className="text-xs text-[#4D6155] font-mono tabular-nums mt-1">
                {data.latestCrop.confidence.toFixed(1)}% match · {data.counts.cropCount} saved
              </p>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('crop')}
              className="mt-2 text-sm font-medium text-[#1B6B46] hover:underline"
            >
              Run first recommendation
            </button>
          )}
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#4D6155]">
            <span>Latest Soil Health</span>
            <FlaskConical className="w-4 h-4 text-[#1B6B46]" />
          </div>
          {loading ? (
            <div className="h-8 w-24 bg-[#EEF2EC] rounded mt-3 animate-pulse" />
          ) : data?.latestSoil ? (
            <>
              <p className="font-mono text-2xl font-semibold text-[#14231B] tabular-nums mt-2">
                {data.latestSoil.health_score}/100
              </p>
              <p className="text-xs text-[#4D6155] mt-1">
                {data.latestSoil.status_label} · pH {data.latestSoil.ph}
              </p>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('soil')}
              className="mt-2 text-sm font-medium text-[#1B6B46] hover:underline"
            >
              Add soil reading
            </button>
          )}
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#4D6155]">
            <span>Latest Leaf Inspection</span>
            <Leaf className="w-4 h-4 text-[#1B6B46]" />
          </div>
          {loading ? (
            <div className="h-8 w-32 bg-[#EEF2EC] rounded mt-3 animate-pulse" />
          ) : data?.latestDisease ? (
            <>
              <p className="font-display text-lg font-semibold text-[#14231B] mt-2 truncate" title={data.latestDisease.disease_name}>
                {data.latestDisease.is_healthy ? 'Healthy' : data.latestDisease.disease_name}
              </p>
              <p className="text-xs text-[#4D6155] mt-1">
                {data.latestDisease.crop_name} · {data.latestDisease.severity} · {data.counts.diseaseCount} scans
              </p>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('disease')}
              className="mt-2 text-sm font-medium text-[#1B6B46] hover:underline"
            >
              Scan first leaf
            </button>
          )}
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#4D6155]">
            <span>Daily Water Need</span>
            <Droplets className="w-4 h-4 text-[#1B6B46]" />
          </div>
          {loading ? (
            <div className="h-8 w-28 bg-[#EEF2EC] rounded mt-3 animate-pulse" />
          ) : data?.latestIrrigation ? (
            <>
              <p className="font-mono text-2xl font-semibold text-[#14231B] tabular-nums mt-2">
                {Math.round(data.latestIrrigation.daily_liters).toLocaleString()} L
              </p>
              <p className="text-xs text-[#4D6155] mt-1">
                {data.latestIrrigation.crop_name} · Every {data.latestIrrigation.interval_days}d · {data.latestIrrigation.method}
              </p>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('irrigation')}
              className="mt-2 text-sm font-medium text-[#1B6B46] hover:underline"
            >
              Plan irrigation
            </button>
          )}
        </div>
      </div>

      {/* Main Analytics Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* Soil NPK Chart */}
        <div className="xl:col-span-7 bg-white border border-[#DCE3D8] rounded-xl p-6 flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-display text-lg font-semibold text-[#14231B]">
                Field Soil Nutrient Balance (kg/ha)
              </h3>
              <p className="text-xs text-[#4D6155] mt-0.5">
                Nitrogen, Phosphorus, and Potassium across your logged soil tests
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('soil')}
              className="text-xs font-medium text-[#1B6B46] hover:underline flex items-center gap-1 whitespace-nowrap"
            >
              <span>Open Soil Lab</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {soilChartData.length === 0 ? (
            <div className="flex-1 min-h-[240px] flex flex-col items-center justify-center text-center bg-[#F6F8F5] rounded-lg px-6 py-8">
              <p className="text-sm font-medium text-[#14231B]">No soil tests recorded yet</p>
              <p className="text-xs text-[#4D6155] mt-1 max-w-xs">
                Log your first NPK reading to visualize soil fertility trends across your fields.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('soil')}
                className="mt-4 h-9 px-4 rounded-lg bg-[#1B6B46] text-white text-xs font-medium hover:bg-[#145336]"
              >
                Log First Soil Test
              </button>
            </div>
          ) : (
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={soilChartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5EBE2" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: '#4D6155', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#4D6155', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #DCE3D8',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="Nitrogen" fill="#1B6B46" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Phosphorus" fill="#529471" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Potassium" fill="#9A7B56" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Live Weather Snapshot */}
        <div className="xl:col-span-5 bg-white border border-[#DCE3D8] rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#14231B]">
                  Live Farm Weather
                </h3>
                <p className="text-xs text-[#4D6155] mt-0.5">
                  {weather
                    ? `${weather.location.name}, ${weather.location.country}`
                    : farmer.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('weather')}
                className="text-xs font-medium text-[#1B6B46] hover:underline flex items-center gap-1 whitespace-nowrap"
              >
                <span>7-Day Forecast</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {weatherLoading && !weather ? (
              <div className="space-y-3 py-6">
                <div className="h-12 w-32 bg-[#EEF2EC] rounded animate-pulse" />
                <div className="h-4 w-48 bg-[#EEF2EC] rounded animate-pulse" />
              </div>
            ) : weather ? (
              <>
                <div className="flex items-baseline justify-between py-2 border-b border-[#DCE3D8]">
                  <div>
                    <p className="font-mono text-4xl font-semibold text-[#14231B] tabular-nums">
                      {weather.current.tempC.toFixed(1)}°C
                    </p>
                    <p className="text-sm text-[#4D6155] mt-1">{weather.current.condition}</p>
                  </div>
                  <CloudSun className="w-10 h-10 text-[#1B6B46]" strokeWidth={1.5} />
                </div>

                <div className="grid grid-cols-3 gap-4 py-4 border-b border-[#DCE3D8] text-sm">
                  <div>
                    <p className="text-xs text-[#4D6155]">Humidity</p>
                    <p className="font-mono font-semibold text-[#14231B] tabular-nums mt-0.5">
                      {weather.current.humidity}%
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#4D6155]">Wind</p>
                    <p className="font-mono font-semibold text-[#14231B] tabular-nums mt-0.5">
                      {weather.current.windKmh.toFixed(0)} km/h
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#4D6155]">7-day rain</p>
                    <p className="font-mono font-semibold text-[#14231B] tabular-nums mt-0.5">
                      {weather.weeklyRainfallMm} mm
                    </p>
                  </div>
                </div>

                {weather.advisories[0] && (
                  <div className="pt-4">
                    <p className="text-xs font-semibold text-[#14231B]">
                      {weather.advisories[0].title} · {weather.advisories[0].level}
                    </p>
                    <p className="text-xs text-[#4D6155] leading-relaxed mt-1">
                      {weather.advisories[0].detail}
                    </p>
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm text-[#4D6155] py-8">
                Open Weather & Advice to search live conditions for your town.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Farm Activity Table */}
      <div className="bg-white border border-[#DCE3D8] rounded-xl overflow-hidden">
        <div className="px-6 py-4 flex items-center justify-between border-b border-[#DCE3D8]">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#14231B]">
              Recent Farm Activity
            </h3>
            <p className="text-xs text-[#4D6155]">
              Latest saved analyses across your SQLite farm ledger
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="text-xs font-medium text-[#1B6B46] hover:underline whitespace-nowrap"
          >
            View All Records
          </button>
        </div>

        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-9 bg-[#EEF2EC] rounded animate-pulse" />
            ))}
          </div>
        ) : (data?.recentActivity || []).length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="text-sm font-medium text-[#14231B]">No activity saved yet</p>
            <p className="text-xs text-[#4D6155] mt-1">
              Run a crop recommendation, soil test, irrigation plan, or leaf scan to build your farm history.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#DCE3D8] bg-[#F6F8F5] text-xs font-medium text-[#4D6155]">
                  <th className="py-2.5 px-6">Module</th>
                  <th className="py-2.5 px-4">Result</th>
                  <th className="py-2.5 px-4">Key Reading</th>
                  <th className="py-2.5 px-6 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE3D8]">
                {data?.recentActivity.map((item) => (
                  <tr
                    key={`${item.type}-${item.id}`}
                    className="hover:bg-[#F6F8F5]/70 transition-colors"
                  >
                    <td className="py-3 px-6 text-[#4D6155] whitespace-nowrap">
                      {ACTIVITY_LABELS[item.type] || item.type}
                    </td>
                    <td className="py-3 px-4 font-medium text-[#14231B]">{item.title}</td>
                    <td className="py-3 px-4 font-mono text-xs text-[#14231B] tabular-nums whitespace-nowrap">
                      {item.metric}
                    </td>
                    <td className="py-3 px-6 text-right text-xs text-[#4D6155] font-mono tabular-nums whitespace-nowrap">
                      {formatShortDate(item.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
