import { useRef, useState, type DragEvent } from 'react';
import { Leaf, ShieldCheck, Upload } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { DiseaseResult } from '../types';

interface DiseaseDetectionViewProps {
  onRecordSaved: () => void;
}

const SAMPLES = [
  {
    id: 'healthy',
    label: 'Healthy Tomato Leaf',
    hint: 'Baseline specimen',
    src: '/src/assets/images/sample_leaf_healthy_1798533375674.jpg',
  },
  {
    id: 'blight',
    label: 'Early Blight Leaf',
    hint: 'Concentric dark spots',
    src: '/src/assets/images/sample_leaf_blight_1798533376188.jpg',
  },
  {
    id: 'rust',
    label: 'Cereal Leaf Rust',
    hint: 'Orange-brown pustules',
    src: '/src/assets/images/sample_leaf_rust_1798533376551.jpg',
  },
];

export function DiseaseDetectionView({ onRecordSaved }: DiseaseDetectionViewProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<{
    base64: string;
    mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
    label: string;
  } | null>(null);
  const [cropHint, setCropHint] = useState('');
  const [dragging, setDragging] = useState(false);

  const [busy, setBusy] = useState(false);
  const [busySampleId, setBusySampleId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DiseaseResult | null>(null);

  const loadImageFile = (file: File) => {
    setError(null);
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Please select a JPEG, PNG, or WebP leaf image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image is larger than 5 MB. Please choose a smaller photo.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setPreviewUrl(dataUrl);
      setSelectedFile({
        base64: dataUrl,
        mimeType: file.type as 'image/jpeg' | 'image/png' | 'image/webp',
        label: file.name,
      });
    };
    reader.onerror = () => setError('Could not read the selected image file.');
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) loadImageFile(file);
  };

  const analyzeUploaded = async () => {
    if (!selectedFile) return;
    setError(null);
    setBusy(true);
    try {
      const res = await apiRequest<DiseaseResult>('/api/disease/analyze', {
        method: 'POST',
        body: JSON.stringify({
          imageBase64: selectedFile.base64,
          mimeType: selectedFile.mimeType,
          imageLabel: selectedFile.label,
          cropHint: cropHint.trim() || undefined,
        }),
      });
      setResult(res);
      onRecordSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze leaf image.');
    } finally {
      setBusy(false);
    }
  };

  const analyzeSample = async (sampleId: string, src: string) => {
    setError(null);
    setPreviewUrl(src);
    setSelectedFile(null);
    setBusySampleId(sampleId);
    setBusy(true);
    try {
      const res = await apiRequest<DiseaseResult>('/api/disease/analyze-sample', {
        method: 'POST',
        body: JSON.stringify({ sampleId }),
      });
      setResult(res);
      onRecordSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze sample leaf.');
    } finally {
      setBusy(false);
      setBusySampleId(null);
    }
  };

  const severityColor = (severity: string) => {
    if (severity === 'None') return 'text-[#15803D]';
    if (severity === 'Low') return 'text-[#1D4ED8]';
    if (severity === 'Moderate') return 'text-[#B45309]';
    return 'text-[#B91C1C]';
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[#14231B] tracking-tight">
          Plant Leaf Disease Detection
        </h2>
        <p className="text-sm text-[#4D6155] mt-1">
          Upload a clear photo of a plant leaf—or click any sample specimen below—to inspect visible disease symptoms, confidence score, organic remedies, and prevention steps.
        </p>
      </div>

      {/* Quick Test Sample Leaves */}
      <div className="bg-white border border-[#DCE3D8] rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display text-base font-semibold text-[#14231B]">
              Try a Botanical Sample Leaf
            </h3>
            <p className="text-xs text-[#4D6155] mt-0.5">
              Click any sample photo to run live vision diagnosis immediately
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {SAMPLES.map((s) => (
            <button
              key={s.id}
              type="button"
              disabled={busy}
              onClick={() => analyzeSample(s.id, s.src)}
              className="group text-left rounded-lg border border-[#DCE3D8] hover:border-[#1B6B46] bg-[#F6F8F5] overflow-hidden transition-colors disabled:opacity-60"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#EEF2EC]">
                <img
                  src={s.src}
                  alt={s.label}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                />
              </div>
              <div className="p-3 bg-white border-t border-[#DCE3D8] flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-[#14231B]">{s.label}</p>
                  <p className="text-xs text-[#4D6155]">{s.hint}</p>
                </div>
                <span className="text-xs font-medium text-[#1B6B46] whitespace-nowrap">
                  {busySampleId === s.id ? 'Scanning…' : 'Scan'}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Upload column */}
        <div className="xl:col-span-5 bg-white border border-[#DCE3D8] rounded-xl p-6 space-y-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
            }}
            className={`rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
              dragging
                ? 'border-[#1B6B46] bg-[#E8F2EC]/50'
                : 'border-[#C9D3C4] bg-[#F6F8F5] hover:border-[#1B6B46]'
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) loadImageFile(file);
              }}
            />

            {previewUrl ? (
              <div className="space-y-3">
                <img
                  src={previewUrl}
                  alt="Selected leaf preview"
                  referrerPolicy="no-referrer"
                  className="max-h-56 mx-auto rounded-lg object-contain border border-[#DCE3D8] bg-white"
                />
                <p className="text-xs text-[#4D6155]">
                  {selectedFile ? selectedFile.label : 'Sample specimen loaded'} · Click to choose another photo
                </p>
              </div>
            ) : (
              <div className="py-6">
                <Upload className="w-9 h-9 text-[#1B6B46] mx-auto mb-3" strokeWidth={1.6} />
                <p className="text-sm font-medium text-[#14231B]">
                  Drop a leaf image here, or click to upload
                </p>
                <p className="text-xs text-[#4D6155] mt-1">
                  JPEG, PNG, or WebP · Max 5 MB · Clear daylight works best
                </p>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-[#14231B] mb-1">
              Crop Name (optional hint)
            </label>
            <input
              type="text"
              value={cropHint}
              onChange={(e) => setCropHint(e.target.value)}
              placeholder="e.g., Tomato, Potato, Wheat, Rice"
              className="w-full h-9 px-3 rounded-lg border border-[#DCE3D8] text-sm text-[#14231B] focus:outline-none focus:border-[#1B6B46]"
            />
          </div>

          {error && (
            <div className="px-3.5 py-2.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">
              {error}
            </div>
          )}

          <button
            type="button"
            disabled={!selectedFile || busy}
            onClick={analyzeUploaded}
            className="w-full h-11 rounded-lg bg-[#1B6B46] hover:bg-[#145336] disabled:opacity-50 text-white text-sm font-medium transition-colors flex items-center justify-center gap-2"
          >
            <Leaf className="w-4 h-4" />
            <span>{busy && !busySampleId ? 'Inspecting Leaf...' : 'Analyze Uploaded Leaf'}</span>
          </button>

          <p className="text-xs text-[#6A7F72] leading-relaxed">
            For offline local training on Windows 11, check the Python Setup Guide for the included TensorFlow/Keras CNN script (`train_disease_cnn.py`) structured for PlantVillage datasets.
          </p>
        </div>

        {/* Diagnosis result column */}
        <div className="xl:col-span-7">
          {busy ? (
            <div className="bg-white border border-[#DCE3D8] rounded-xl p-10 text-center">
              <div className="w-8 h-8 rounded-full border-2 border-[#DCE3D8] border-t-[#1B6B46] animate-spin mx-auto mb-4" />
              <p className="text-sm font-medium text-[#14231B]">Analyzing leaf pathology…</p>
              <p className="text-xs text-[#4D6155] mt-1">
                Checking visible spots, discoloration, texture, and fungal/pest markers.
              </p>
            </div>
          ) : !result ? (
            <div className="bg-white border border-[#DCE3D8] rounded-xl p-10 text-center">
              <ShieldCheck className="w-10 h-10 text-[#1B6B46] mx-auto mb-3" strokeWidth={1.6} />
              <h3 className="font-display text-lg font-semibold text-[#14231B]">
                No leaf scan yet
              </h3>
              <p className="text-sm text-[#4D6155] mt-1.5 max-w-md mx-auto">
                Click one of the sample botanical leaves above or upload your own leaf photo to see a full diagnostic report and save it to your farm history.
              </p>
            </div>
          ) : (
            <div className="bg-white border border-[#DCE3D8] rounded-xl p-6 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#DCE3D8] pb-5">
                <div>
                  <p className="text-xs text-[#4D6155]">
                    {result.cropName} · {result.imageLabel}
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-[#14231B] mt-1">
                    {result.diseaseName}
                  </h3>
                  <p className="text-sm text-[#4D6155] mt-2 leading-relaxed max-w-xl">
                    {result.summary}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono text-2xl font-semibold text-[#14231B] tabular-nums">
                    {result.confidence.toFixed(1)}%
                  </p>
                  <p className="text-xs text-[#4D6155]">Confidence</p>
                  <p className={`text-xs font-semibold mt-1 ${severityColor(result.severity)}`}>
                    Severity: {result.severity}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SectionList title="Visible Symptoms" items={result.symptoms} />
                <SectionList title="Prevention Steps" items={result.prevention} />
                <SectionList title="Organic Treatment" items={result.organicTreatment} />
                <SectionList title="Chemical Treatment (Label Safe)" items={result.chemicalTreatment} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SectionList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h4 className="text-sm font-semibold text-[#14231B] mb-2">{title}</h4>
      {items.length === 0 ? (
        <p className="text-xs text-[#6A7F72]">None noted.</p>
      ) : (
        <ul className="space-y-1.5 text-sm text-[#4D6155] leading-relaxed list-disc pl-5">
          {items.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
