import { useEffect, useState } from 'react';
import { Download, Search, Trash2 } from 'lucide-react';
import { apiRequest, formatShortDate } from '../lib/api';
import type { RecordsPayload } from '../types';

interface HistoryViewProps {
  onRecordChanged: () => void;
}

type TabKey = 'crops' | 'diseases' | 'soils' | 'irrigations';

export function HistoryView({ onRecordChanged }: HistoryViewProps) {
  const [tab, setTab] = useState<TabKey>('crops');
  const [query, setQuery] = useState('');
  const [data, setData] = useState<RecordsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    apiRequest<RecordsPayload>('/api/records')
      .then((res) => {
        setData(res);
        setError(null);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load records.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (type: 'crop' | 'disease' | 'soil' | 'irrigation', id: number) => {
    try {
      await apiRequest(`/api/records/${type}/${id}`, { method: 'DELETE' });
      load();
      onRecordChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete record.');
    }
  };

  const exportCsv = () => {
    if (!data) return;
    let headers: string[] = [];
    let rows: Array<Array<string | number>> = [];
    if (tab === 'crops') {
      headers = ['Date', 'Top Crop', 'Confidence %', 'N', 'P', 'K', 'pH', 'Temp C', 'Humidity %', 'Rain mm'];
      rows = data.crops.map((r) => [r.created_at, r.top_crop, r.confidence, r.n, r.p, r.k, r.ph, r.temperature, r.humidity, r.rainfall]);
    } else if (tab === 'diseases') {
      headers = ['Date', 'Sample', 'Crop', 'Disease', 'Severity', 'Confidence %'];
      rows = data.diseases.map((r) => [r.created_at, r.image_label, r.crop_name, r.disease_name, r.severity, r.confidence]);
    } else if (tab === 'soils') {
      headers = ['Date', 'Field', 'Health Score', 'Status', 'N', 'P', 'K', 'pH', 'OC %', 'EC', 'Moisture %'];
      rows = data.soils.map((r) => [r.created_at, r.field_name, r.health_score, r.status_label, r.n, r.p, r.k, r.ph, r.organic_carbon, r.ec, r.moisture]);
    } else {
      headers = ['Date', 'Crop', 'Stage', 'Soil', 'Method', 'Acres', 'Daily Liters', 'ETc mm', 'Interval Days'];
      rows = data.irrigations.map((r) => [r.created_at, r.crop_name, r.growth_stage, r.soil_type, r.method, r.area_acres, r.daily_liters, r.etc_mm, r.interval_days]);
    }
    const escape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smart-agri-${tab}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const q = query.trim().toLowerCase();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#14231B] tracking-tight">
            Saved Farm Records
          </h2>
          <p className="text-sm text-[#4D6155] mt-1">
            Browse, search, export, or remove saved records stored in your local SQLite database.
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          disabled={!data}
          className="h-9 px-3.5 rounded-lg border border-[#DCE3D8] bg-white hover:bg-[#F6F8F5] text-xs font-medium text-[#14231B] flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto"
        >
          <Download className="w-3.5 h-3.5 text-[#1B6B46]" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EEF2EC] rounded-lg self-start">
          {(
            [
              ['crops', `Crops (${data?.crops.length ?? 0})`],
              ['diseases', `Leaf Scans (${data?.diseases.length ?? 0})`],
              ['soils', `Soil Tests (${data?.soils.length ?? 0})`],
              ['irrigations', `Irrigation (${data?.irrigations.length ?? 0})`],
            ] as Array<[TabKey, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                tab === key
                  ? 'bg-white text-[#14231B] shadow-xs'
                  : 'text-[#4D6155] hover:text-[#14231B]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-[#6A7F72] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter records..."
            className="h-9 w-full sm:w-56 pl-9 pr-3 rounded-lg border border-[#DCE3D8] bg-white text-sm text-[#14231B] focus:outline-none focus:border-[#1B6B46]"
          />
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">
          {error}
        </div>
      )}

      <div className="bg-white border border-[#DCE3D8] rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-10 bg-[#EEF2EC] rounded animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            {tab === 'crops' && (
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="bg-[#F6F8F5] border-b border-[#DCE3D8] text-xs font-medium text-[#4D6155]">
                    <th className="py-2.5 px-6">Top Crop</th>
                    <th className="py-2.5 px-4 text-right">Match</th>
                    <th className="py-2.5 px-4 text-right">NPK</th>
                    <th className="py-2.5 px-4 text-right">pH</th>
                    <th className="py-2.5 px-4 text-right">Rain</th>
                    <th className="py-2.5 px-4 text-right">Date</th>
                    <th className="py-2.5 px-4 text-right" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE3D8]">
                  {(data?.crops || [])
                    .filter((r) => !q || r.top_crop.toLowerCase().includes(q))
                    .map((r) => (
                      <tr key={r.id} className="hover:bg-[#F6F8F5]/60">
                        <td className="py-3 px-6 font-medium text-[#14231B]">{r.top_crop}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-[#1B6B46]">{r.confidence.toFixed(1)}%</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-[#4D6155] whitespace-nowrap">
                          {r.n}/{r.p}/{r.k}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-[#4D6155]">{r.ph}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-[#4D6155]">{r.rainfall} mm</td>
                        <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-[#4D6155] whitespace-nowrap">
                          {formatShortDate(r.created_at)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleDelete('crop', r.id)}
                            aria-label="Delete crop record"
                            className="p-1.5 rounded text-[#6A7F72] hover:text-[#B91C1C] hover:bg-[#FEF2F2]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            )}

            {tab === 'diseases' && (
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="bg-[#F6F8F5] border-b border-[#DCE3D8] text-xs font-medium text-[#4D6155]">
                    <th className="py-2.5 px-6">Crop & Diagnosis</th>
                    <th className="py-2.5 px-4">Severity</th>
                    <th className="py-2.5 px-4 text-right">Confidence</th>
                    <th className="py-2.5 px-4 text-right">Date</th>
                    <th className="py-2.5 px-4 text-right" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE3D8]">
                  {(data?.diseases || [])
                    .filter((r) => !q || r.disease_name.toLowerCase().includes(q) || r.crop_name.toLowerCase().includes(q))
                    .map((r) => (
                      <tr key={r.id} className="hover:bg-[#F6F8F5]/60">
                        <td className="py-3 px-6">
                          <p className="font-medium text-[#14231B]">{r.disease_name}</p>
                          <p className="text-xs text-[#4D6155]">{r.crop_name} · {r.image_label}</p>
                        </td>
                        <td className="py-3 px-4 text-xs font-medium text-[#4D6155]">{r.severity}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-[#14231B]">{r.confidence.toFixed(1)}%</td>
                        <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-[#4D6155] whitespace-nowrap">
                          {formatShortDate(r.created_at)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleDelete('disease', r.id)}
                            aria-label="Delete disease scan"
                            className="p-1.5 rounded text-[#6A7F72] hover:text-[#B91C1C] hover:bg-[#FEF2F2]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            )}

            {tab === 'soils' && (
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="bg-[#F6F8F5] border-b border-[#DCE3D8] text-xs font-medium text-[#4D6155]">
                    <th className="py-2.5 px-6">Field</th>
                    <th className="py-2.5 px-4 text-right">Health Score</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4 text-right">NPK</th>
                    <th className="py-2.5 px-4 text-right">pH</th>
                    <th className="py-2.5 px-4 text-right">Date</th>
                    <th className="py-2.5 px-4 text-right" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE3D8]">
                  {(data?.soils || [])
                    .filter((r) => !q || r.field_name.toLowerCase().includes(q) || r.status_label.toLowerCase().includes(q))
                    .map((r) => (
                      <tr key={r.id} className="hover:bg-[#F6F8F5]/60">
                        <td className="py-3 px-6 font-medium text-[#14231B]">{r.field_name}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-[#14231B]">{r.health_score}/100</td>
                        <td className="py-3 px-4 text-xs text-[#4D6155]">{r.status_label}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-[#4D6155] whitespace-nowrap">
                          {r.n}/{r.p}/{r.k}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-[#4D6155]">{r.ph}</td>
                        <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-[#4D6155] whitespace-nowrap">
                          {formatShortDate(r.created_at)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleDelete('soil', r.id)}
                            aria-label="Delete soil test"
                            className="p-1.5 rounded text-[#6A7F72] hover:text-[#B91C1C] hover:bg-[#FEF2F2]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            )}

            {tab === 'irrigations' && (
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="bg-[#F6F8F5] border-b border-[#DCE3D8] text-xs font-medium text-[#4D6155]">
                    <th className="py-2.5 px-6">Crop & Stage</th>
                    <th className="py-2.5 px-4">Method</th>
                    <th className="py-2.5 px-4 text-right">Daily Water</th>
                    <th className="py-2.5 px-4 text-right">Interval</th>
                    <th className="py-2.5 px-4 text-right">Date</th>
                    <th className="py-2.5 px-4 text-right" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE3D8]">
                  {(data?.irrigations || [])
                    .filter((r) => !q || r.crop_name.toLowerCase().includes(q) || r.method.toLowerCase().includes(q))
                    .map((r) => (
                      <tr key={r.id} className="hover:bg-[#F6F8F5]/60">
                        <td className="py-3 px-6">
                          <p className="font-medium text-[#14231B]">{r.crop_name}</p>
                          <p className="text-xs text-[#4D6155]">{r.growth_stage} · {r.area_acres} ac</p>
                        </td>
                        <td className="py-3 px-4 text-[#4D6155]">{r.method}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-[#14231B]">
                          {Math.round(r.daily_liters).toLocaleString()} L
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-[#4D6155]">
                          {r.interval_days === 0 ? 'Skip' : `${r.interval_days}d`}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-[#4D6155] whitespace-nowrap">
                          {formatShortDate(r.created_at)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleDelete('irrigation', r.id)}
                            aria-label="Delete irrigation plan"
                            className="p-1.5 rounded text-[#6A7F72] hover:text-[#B91C1C] hover:bg-[#FEF2F2]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
