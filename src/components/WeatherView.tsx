import { useState, type FormEvent } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CloudSun, Search } from 'lucide-react';
import type { WeatherData } from '../types';

interface WeatherViewProps {
  weather: WeatherData | null;
  loading: boolean;
  error: string | null;
  onSearchCity: (city: string) => void;
  defaultCity: string;
}

export function WeatherView({
  weather,
  loading,
  error,
  onSearchCity,
  defaultCity,
}: WeatherViewProps) {
  const [cityInput, setCityInput] = useState(weather?.location.name || defaultCity);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (cityInput.trim()) onSearchCity(cityInput.trim());
  };

  const chartData = (weather?.daily || []).map((d) => ({
    day: new Date(`${d.date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short' }),
    High: d.tempMax,
    Low: d.tempMin,
    Rain: d.rainMm,
  }));

  const levelColor = (level: string) => {
    if (level === 'Good') return 'text-[#15803D]';
    if (level === 'Caution') return 'text-[#B45309]';
    return 'text-[#B91C1C]';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#14231B] tracking-tight">
            Live Weather & Farming Advice
          </h2>
          <p className="text-sm text-[#4D6155] mt-1">
            Real-time Open-Meteo conditions, 7-day temperature and rainfall outlook, and weather-aware field advisories.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-[#6A7F72] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={cityInput}
              onChange={(e) => setCityInput(e.target.value)}
              placeholder="Search city or town"
              className="h-10 w-52 sm:w-64 pl-9 pr-3 rounded-lg border border-[#DCE3D8] bg-white text-sm text-[#14231B] focus:outline-none focus:border-[#1B6B46]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="h-10 px-4 rounded-lg bg-[#1B6B46] hover:bg-[#145336] disabled:opacity-60 text-white text-sm font-medium whitespace-nowrap"
          >
            {loading ? 'Loading…' : 'Check Weather'}
          </button>
        </form>
      </div>

      {error && (
        <div className="px-4 py-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">
          {error}
        </div>
      )}

      {!weather && loading ? (
        <div className="bg-white border border-[#DCE3D8] rounded-xl p-10 space-y-4">
          <div className="h-10 w-44 bg-[#EEF2EC] rounded animate-pulse" />
          <div className="h-44 w-full bg-[#EEF2EC] rounded animate-pulse" />
        </div>
      ) : weather ? (
        <>
          {/* Current Conditions */}
          <div className="bg-white border border-[#DCE3D8] rounded-xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 flex items-center justify-between border-b lg:border-b-0 lg:border-r border-[#DCE3D8] pb-5 lg:pb-0 lg:pr-6">
              <div>
                <p className="text-sm text-[#4D6155]">
                  {weather.location.name}
                  {weather.location.region ? `, ${weather.location.region}` : ''} · {weather.location.country}
                </p>
                <p className="font-mono text-5xl font-semibold text-[#14231B] tabular-nums mt-2">
                  {weather.current.tempC.toFixed(1)}°C
                </p>
                <p className="text-sm text-[#14231B] mt-1">
                  {weather.current.condition} · Feels like {weather.current.feelsLikeC.toFixed(1)}°C
                </p>
              </div>
              <CloudSun className="w-14 h-14 text-[#1B6B46] shrink-0" strokeWidth={1.4} />
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-5">
              <MetricCell label="Humidity" value={`${weather.current.humidity}%`} />
              <MetricCell label="Wind Speed" value={`${weather.current.windKmh.toFixed(1)} km/h`} />
              <MetricCell label="Cloud Cover" value={`${weather.current.cloudCover}%`} />
              <MetricCell label="7-Day Total Rain" value={`${weather.weeklyRainfallMm} mm`} />
            </div>
          </div>

          {/* Farming Advisories */}
          <div className="bg-white border border-[#DCE3D8] rounded-xl p-6">
            <h3 className="font-display text-lg font-semibold text-[#14231B] mb-4">
              Actionable Farming Suggestions
            </h3>
            <div className="divide-y divide-[#DCE3D8]">
              {weather.advisories.map((adv, idx) => (
                <div key={idx} className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[#14231B]">{adv.title}</p>
                    <p className="text-sm text-[#4D6155] mt-0.5 leading-relaxed max-w-3xl">
                      {adv.detail}
                    </p>
                  </div>
                  <span className={`text-xs font-semibold shrink-0 ${levelColor(adv.level)}`}>
                    {adv.level}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <div className="bg-white border border-[#DCE3D8] rounded-xl p-6">
              <h4 className="font-display text-base font-semibold text-[#14231B] mb-4">
                7-Day Temperature Range (°C)
              </h4>
              <div className="h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5EBE2" vertical={false} />
                    <XAxis dataKey="day" tick={{ fill: '#4D6155', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#4D6155', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #DCE3D8', borderRadius: '8px', fontSize: '12px' }}
                    />
                    <Line type="monotone" dataKey="High" stroke="#1B6B46" strokeWidth={2.2} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="Low" stroke="#7AA88E" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white border border-[#DCE3D8] rounded-xl p-6">
              <h4 className="font-display text-base font-semibold text-[#14231B] mb-4">
                7-Day Expected Rainfall (mm)
              </h4>
              <div className="h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5EBE2" vertical={false} />
                    <XAxis dataKey="day" tick={{ fill: '#4D6155', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#4D6155', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      formatter={(val) => [`${val} mm`, 'Rainfall']}
                      contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #DCE3D8', borderRadius: '8px', fontSize: '12px' }}
                    />
                    <Bar dataKey="Rain" fill="#2A7A8C" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* 7-Day Table */}
          <div className="bg-white border border-[#DCE3D8] rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#DCE3D8]">
              <h4 className="font-display text-base font-semibold text-[#14231B]">
                Daily Forecast Breakdown
              </h4>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="bg-[#F6F8F5] border-b border-[#DCE3D8] text-xs font-medium text-[#4D6155]">
                    <th className="py-2.5 px-6">Date</th>
                    <th className="py-2.5 px-4">Condition</th>
                    <th className="py-2.5 px-4 text-right">High / Low</th>
                    <th className="py-2.5 px-4 text-right">Rain (mm)</th>
                    <th className="py-2.5 px-4 text-right">Rain %</th>
                    <th className="py-2.5 px-6 text-right">Wind Max</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE3D8]">
                  {weather.daily.map((d) => (
                    <tr key={d.date} className="hover:bg-[#F6F8F5]/60">
                      <td className="py-2.5 px-6 font-medium text-[#14231B] whitespace-nowrap">
                        {new Date(`${d.date}T00:00:00`).toLocaleDateString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </td>
                      <td className="py-2.5 px-4 text-[#4D6155]">{d.condition}</td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#14231B] whitespace-nowrap">
                        {d.tempMax.toFixed(0)}° / {d.tempMin.toFixed(0)}°C
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#14231B]">
                        {d.rainMm.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#4D6155]">
                        {d.rainProb}%
                      </td>
                      <td className="py-2.5 px-6 text-right font-mono tabular-nums text-[#4D6155] whitespace-nowrap">
                        {d.windMax.toFixed(0)} km/h
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}

function MetricCell({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-[#4D6155]">{label}</p>
      <p className="font-mono text-xl font-semibold text-[#14231B] tabular-nums mt-1">{value}</p>
    </div>
  );
}
