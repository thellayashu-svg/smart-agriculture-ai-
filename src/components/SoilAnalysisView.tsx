import { useState, type FormEvent } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { FlaskConical } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { SoilResult } from '../types';

interface SoilAnalysisViewProps {
  onRecordSaved: () => void;
}

export function SoilAnalysisView({ onRecordSaved }: SoilAnalysisViewProps) {
  const [fieldName, setFieldName] = useState('South Acre Plot');
  const [n, setN] = useState(52);
  const [p, setP] = useState(31);
  const [k, setK] = useState(48);
  const [ph, setPh] = useState(5.6);
  const [organicCarbon, setOrganicCarbon] = useState(0.62);
  const [ec, setEc] = useState(0.42);
  const [moisture, setMoisture] = useState(34);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SoilResult | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await apiRequest<SoilResult>('/api/soil/analyze', {
        method: 'POST',
        body: JSON.stringify({ fieldName, n, p, k, ph, organicCarbon, ec, moisture }),
      });
      setResult(res);
      onRecordSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze soil sample.');
    } finally {
      setBusy(false);
    }
  };

  const chartData = [
    { nutrient: 'Nitrogen (N)', Current: n, Optimal: 95 },
    { nutrient: 'Phosphorus (P)', Current: p, Optimal: 50 },
    { nutrient: 'Potassium (K)', Current: k, Optimal: 65 },
  ];

  const statusColor = (status: string) => {
    if (status === 'Optimal' || status === 'Good') return 'text-[#15803D]';
    if (status === 'Low' || status === 'Needs Attention') return 'text-[#B45309]';
    return 'text-[#B91C1C]';
  };

  return (
    <div className="space-y-6">
      {/* Banner header */}
      <div className="bg-white border border-[#DCE3D8] rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-8 p-6 sm:p-7 flex flex-col justify-center">
          <h2 className="font-display text-2xl font-semibold text-[#14231B] tracking-tight">
            Soil Analysis & Fertilizer Planner
          </h2>
          <p className="text-sm text-[#4D6155] mt-1.5 max-w-2xl leading-relaxed">
            Test NPK macronutrients, soil acidity (pH), organic carbon, salinity, and moisture to receive clear deficiency flags and exact lime, Urea, DAP, and Potash dosages per acre and hectare.
          </p>
        </div>
        <div className="hidden lg:block lg:col-span-4 min-h-[140px]">
          <img
            src="/src/assets/images/soil_analysis_banner_1798533376239.jpg"
            alt="Rich dark loamy agricultural soil with green seedlings"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-5 bg-white border border-[#DCE3D8] rounded-xl p-6 space-y-4"
        >
          <div>
            <label className="block text-sm font-medium text-[#14231B] mb-1.5">
              Field / Plot Name
            </label>
            <input
              type="text"
              required
              value={fieldName}
              onChange={(e) => setFieldName(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-[#DCE3D8] text-sm text-[#14231B] focus:outline-none focus:border-[#1B6B46] focus:ring-2 focus:ring-[#1B6B46]/15"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <NumInput label="Nitrogen (kg/ha)" value={n} min={0} max={250} step={1} onChange={setN} />
            <NumInput label="Phosphorus (kg/ha)" value={p} min={0} max={200} step={1} onChange={setP} />
            <NumInput label="Potassium (kg/ha)" value={k} min={0} max={300} step={1} onChange={setK} />
            <NumInput label="Soil pH" value={ph} min={3} max={10} step={0.1} onChange={setPh} />
            <NumInput label="Organic Carbon (%)" value={organicCarbon} min={0} max={5} step={0.05} onChange={setOrganicCarbon} />
            <NumInput label="Salinity EC (dS/m)" value={ec} min={0} max={10} step={0.05} onChange={setEc} />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-medium text-[#14231B]">Soil Moisture</span>
              <span className="font-mono tabular-nums text-[#4D6155]">{moisture}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={moisture}
              onChange={(e) => setMoisture(Number(e.target.value))}
              className="w-full accent-[#1B6B46]"
            />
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
            <FlaskConical className="w-4 h-4" />
            <span>{busy ? 'Analyzing Sample...' : 'Analyze Soil & Save Report'}</span>
          </button>
        </form>

        {/* Results */}
        <div className="xl:col-span-7 space-y-6">
          {/* Live NPK comparison chart always useful */}
          <div className="bg-white border border-[#DCE3D8] rounded-xl p-6">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#14231B]">
                  {result ? `${result.fieldName} — Soil Health Report` : 'NPK vs. Optimal Target Preview'}
                </h3>
                <p className="text-xs text-[#4D6155] mt-0.5">
                  {result
                    ? `${result.phClassification} · Saved to your farm ledger`
                    : 'Submit your sample to generate fertilizer dosages and save the report'}
                </p>
              </div>
              {result && (
                <div className="text-right shrink-0">
                  <p className="font-mono text-3xl font-semibold text-[#14231B] tabular-nums">
                    {result.healthScore}/100
                  </p>
                  <p className={`text-xs font-semibold ${statusColor(result.statusLabel)}`}>
                    {result.statusLabel}
                  </p>
                </div>
              )}
            </div>

            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5EBE2" vertical={false} />
                  <XAxis dataKey="nutrient" tick={{ fill: '#4D6155', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#4D6155', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #DCE3D8',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="Current" fill="#1B6B46" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Optimal" fill="#C4D4C7" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {result && (
            <>
              {/* Parameter Table */}
              <div className="bg-white border border-[#DCE3D8] rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-[#DCE3D8]">
                  <h4 className="font-display text-base font-semibold text-[#14231B]">
                    Lab Parameter Breakdown
                  </h4>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead>
                      <tr className="bg-[#F6F8F5] border-b border-[#DCE3D8] text-xs font-medium text-[#4D6155]">
                        <th className="py-2.5 px-6">Parameter</th>
                        <th className="py-2.5 px-4 text-right">Your Reading</th>
                        <th className="py-2.5 px-4 text-right">Ideal Range</th>
                        <th className="py-2.5 px-6 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DCE3D8]">
                      {result.parameters.map((param) => (
                        <tr key={param.name}>
                          <td className="py-2.5 px-6 font-medium text-[#14231B]">{param.name}</td>
                          <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#14231B]">
                            {param.value} {param.unit}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#4D6155]">
                            {param.optimalMin}–{param.optimalMax}
                          </td>
                          <td className={`py-2.5 px-6 text-right font-semibold text-xs ${statusColor(param.status)}`}>
                            {param.status}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Fertilizer Dosage Plan */}
              {result.fertilizerPlan.length > 0 && (
                <div className="bg-white border border-[#DCE3D8] rounded-xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-[#DCE3D8]">
                    <h4 className="font-display text-base font-semibold text-[#14231B]">
                      Suggested Amendment & Fertilizer Plan
                    </h4>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead>
                        <tr className="bg-[#F6F8F5] border-b border-[#DCE3D8] text-xs font-medium text-[#4D6155]">
                          <th className="py-2.5 px-6">Input</th>
                          <th className="py-2.5 px-4 text-right">kg / acre</th>
                          <th className="py-2.5 px-4 text-right">kg / ha</th>
                          <th className="py-2.5 px-6">When to Apply</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DCE3D8]">
                        {result.fertilizerPlan.map((f) => (
                          <tr key={f.product}>
                            <td className="py-2.5 px-6 font-medium text-[#14231B]">{f.product}</td>
                            <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#14231B]">
                              {f.dosageKgPerAcre.toLocaleString()}
                            </td>
                            <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#4D6155]">
                              {f.dosageKgPerHectare.toLocaleString()}
                            </td>
                            <td className="py-2.5 px-6 text-xs text-[#4D6155]">{f.timing}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Actionable notes */}
              <div className="bg-white border border-[#DCE3D8] rounded-xl p-6">
                <h4 className="font-display text-base font-semibold text-[#14231B] mb-3">
                  Practical Soil Recommendations
                </h4>
                <ul className="space-y-2 text-sm text-[#4D6155] leading-relaxed list-disc pl-5">
                  {result.recommendations.map((rec, i) => (
                    <li key={i}>{rec}</li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function NumInput({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (val: number) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-[#14231B] mb-1">{label}</label>
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        required
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-9 px-3 rounded-lg border border-[#DCE3D8] font-mono text-sm tabular-nums text-[#14231B] focus:outline-none focus:border-[#1B6B46] focus:ring-2 focus:ring-[#1B6B46]/15"
      />
    </div>
  );
}
