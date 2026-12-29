import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

const WINDOWS_STEPS = [
  {
    step: '1. Open the Python project folder',
    desc: 'All Windows 11 Python + Streamlit files were created inside the python_streamlit folder in this project.',
    command: 'cd python_streamlit',
  },
  {
    step: '2. Create & activate a virtual environment (Windows 11 PowerShell)',
    desc: 'A virtual environment keeps your Python packages cleanly separated from the rest of your computer.',
    command: 'python -m venv .venv\n.venv\\Scripts\\Activate.ps1',
  },
  {
    step: '3. Install the required libraries',
    desc: 'Installs Streamlit, Scikit-learn, TensorFlow, Pandas, NumPy, Pillow, and Requests.',
    command: 'pip install -r requirements.txt',
  },
  {
    step: '4. Train the Crop Recommendation ML model',
    desc: 'Generates the realistic 2,200-row dataset (or reads your Kaggle Crop_recommendation.csv), trains a Random Forest classifier, and saves models/crop_model.joblib.',
    command: 'python scripts/train_crop_model.py',
  },
  {
    step: '5. (Optional) Train the TensorFlow/Keras CNN for Plant Disease',
    desc: 'Place PlantVillage class folders in data/plant_leaves and run this script to save models/leaf_cnn.keras.',
    command: 'python scripts/train_disease_cnn.py',
  },
  {
    step: '6. Launch the Streamlit app',
    desc: 'Opens Smart Agriculture AI automatically in your browser at http://localhost:8501.',
    command: 'streamlit run app.py',
  },
];

const PROJECT_FILES = [
  { path: 'python_streamlit/app.py', role: 'Main Streamlit app with sidebar navigation, custom green CSS, and all 7 pages' },
  { path: 'python_streamlit/modules/database.py', role: 'SQLite3 database with PBKDF2-salted farmer login, registration, and saved records' },
  { path: 'python_streamlit/modules/agronomy.py', role: 'Soil analysis, fertilizer dosages, FAO-56 smart irrigation, and Open-Meteo weather advisories' },
  { path: 'python_streamlit/scripts/train_crop_model.py', role: 'Trains and evaluates a Scikit-learn RandomForestClassifier on NPK/pH/climate data' },
  { path: 'python_streamlit/scripts/train_disease_cnn.py', role: 'Builds and trains a TensorFlow/Keras CNN model on leaf image folders' },
  { path: 'python_streamlit/requirements.txt', role: 'Exact Python dependencies compatible with Windows 11 and Python 3.10–3.12' },
  { path: 'python_streamlit/README.md', role: 'Beginner-friendly step-by-step setup guide' },
  { path: 'python_streamlit/.gitignore', role: 'Protects databases, virtual environments, API keys, and large model caches' },
];

export function PythonGuideView() {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const copyCommand = (idx: number, cmd: string) => {
    navigator.clipboard?.writeText(cmd).then(() => {
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1600);
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-semibold text-[#14231B] tracking-tight">
          Windows 11 Python & Streamlit Companion Project
        </h2>
        <p className="text-sm text-[#4D6155] mt-1 max-w-3xl leading-relaxed">
          The live app you are using right now runs directly in the browser with a Node.js/SQLite server and real-time vision diagnostics. We also generated the complete Python, Streamlit, Scikit-learn, TensorFlow, and SQLite source files inside the <span className="font-mono text-[#14231B]">python_streamlit/</span> folder so you can run the desktop Python version on Windows 11.
        </p>
      </div>

      {/* Step-by-step Windows commands */}
      <div className="bg-white border border-[#DCE3D8] rounded-xl divide-y divide-[#DCE3D8]">
        {WINDOWS_STEPS.map((item, idx) => (
          <div key={item.step} className="p-5 flex flex-col gap-2.5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-[#14231B]">{item.step}</h3>
                <p className="text-xs text-[#4D6155] mt-0.5 leading-relaxed">{item.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => copyCommand(idx, item.command)}
                className="h-8 px-2.5 rounded-md border border-[#DCE3D8] hover:bg-[#F6F8F5] text-xs font-medium text-[#14231B] flex items-center gap-1.5 shrink-0 whitespace-nowrap"
              >
                {copiedIdx === idx ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#1B6B46]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#4D6155]" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-3 rounded-lg bg-[#14231B] text-[#E6F1EA] font-mono text-xs overflow-x-auto leading-relaxed">
              {item.command}
            </pre>
          </div>
        ))}
      </div>

      {/* File inventory */}
      <div className="bg-white border border-[#DCE3D8] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#DCE3D8]">
          <h3 className="font-display text-base font-semibold text-[#14231B]">
            Generated Python Project Files
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="bg-[#F6F8F5] border-b border-[#DCE3D8] text-xs font-medium text-[#4D6155]">
                <th className="py-2.5 px-6">File Path</th>
                <th className="py-2.5 px-6">What It Does</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE3D8]">
              {PROJECT_FILES.map((file) => (
                <tr key={file.path}>
                  <td className="py-3 px-6 font-mono text-xs text-[#1B6B46] whitespace-nowrap">
                    {file.path}
                  </td>
                  <td className="py-3 px-6 text-[#4D6155] text-sm">{file.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
