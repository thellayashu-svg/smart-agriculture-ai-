import { useState, type FormEvent } from 'react';
import { ArrowRight, Sprout } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { Farmer } from '../types';

const HERO_IMAGE = '/src/assets/images/hero_farmland_sunrise_1798533376041.jpg';

interface AuthViewProps {
  onAuthenticated: (token: string, farmer: Farmer) => void;
}

export function AuthView({ onAuthenticated }: AuthViewProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [farmName, setFarmName] = useState('');
  const [location, setLocation] = useState('Pune');
  const [farmSizeAcres, setFarmSizeAcres] = useState('2.5');
  const [primarySoilType, setPrimarySoilType] = useState('Loam');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === 'login') {
        const res = await apiRequest<{ token: string; farmer: Farmer }>('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        });
        onAuthenticated(res.token, res.farmer);
      } else {
        const res = await apiRequest<{ token: string; farmer: Farmer }>('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            name,
            email,
            password,
            farmName: farmName || `${name}'s Farm`,
            location,
            farmSizeAcres: Number(farmSizeAcres) || 2.5,
            primarySoilType,
          }),
        });
        onAuthenticated(res.token, res.farmer);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleGuestExplore = async () => {
    setError(null);
    setBusy(true);
    try {
      const res = await apiRequest<{ token: string; farmer: Farmer }>('/api/auth/guest', {
        method: 'POST',
      });
      onAuthenticated(res.token, res.farmer);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start guest workspace.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F6F8F5]">
      {/* Left photographic hero panel */}
      <div className="relative hidden lg:flex lg:col-span-7 overflow-hidden bg-[#143323]">
        <img
          src={HERO_IMAGE}
          alt="Sunlit green terraced farmland at sunrise"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D2116]/90 via-[#0D2116]/40 to-[#0D2116]/15" />

        <div className="absolute inset-0 flex flex-col justify-between p-12 text-white">
          <div className="flex items-center gap-2.5">
            <Sprout className="w-6 h-6 text-[#A3D9B5]" strokeWidth={2} />
            <span className="font-display text-xl font-semibold tracking-tight">
              Smart Agriculture AI
            </span>
          </div>

          <div className="max-w-xl">
            <p className="text-sm font-medium text-[#CBE7D4] mb-3">
              Precision farming workspace
            </p>
            <h1 className="font-display text-4xl xl:text-5xl font-semibold leading-[1.1] tracking-tight text-balance mb-5">
              Make smarter planting, soil, and watering decisions.
            </h1>
            <p className="text-base text-[#E2EFE6]/90 leading-relaxed max-w-lg mb-8">
              Analyze soil NPK levels, match ideal crops with machine learning, inspect leaf photos for plant disease, plan irrigation schedules, and check live local weather in one workspace.
            </p>

            <div className="grid grid-cols-3 gap-6 border-t border-white/20 pt-6 text-sm">
              <div>
                <p className="font-mono text-2xl font-semibold text-white tabular-nums">22</p>
                <p className="text-[#CBE7D4] mt-0.5">Crop profiles modeled</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold text-white tabular-nums">Live</p>
                <p className="text-[#CBE7D4] mt-0.5">7-day Open-Meteo data</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold text-white tabular-nums">SQLite</p>
                <p className="text-[#CBE7D4] mt-0.5">Private farm history</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right auth panel */}
      <div className="lg:col-span-5 flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-14 bg-white border-l border-[#DCE3D8]">
        <div className="w-full max-w-md mx-auto">
          <div className="flex items-center gap-2 lg:hidden mb-8">
            <Sprout className="w-6 h-6 text-[#1B6B46]" strokeWidth={2} />
            <span className="font-display text-xl font-semibold text-[#14231B]">
              Smart Agriculture AI
            </span>
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#14231B]">
            {mode === 'login' ? 'Sign in to your farm' : 'Create farmer account'}
          </h2>
          <p className="text-sm text-[#4D6155] mt-2">
            {mode === 'login'
              ? 'Access your saved crop recommendations, leaf scans, and field reports.'
              : 'Register once to keep your soil tests, irrigation plans, and weather settings.'}
          </p>

          {/* Segmented control */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#EEF2EC] rounded-lg mt-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                mode === 'login'
                  ? 'bg-white text-[#14231B] shadow-xs'
                  : 'text-[#4D6155] hover:text-[#14231B]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                mode === 'register'
                  ? 'bg-white text-[#14231B] shadow-xs'
                  : 'text-[#4D6155] hover:text-[#14231B]'
              }`}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="mt-4 px-3.5 py-2.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-[#14231B] mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Priya Sharma"
                    className="w-full h-10 px-3 rounded-lg border border-[#DCE3D8] bg-white text-sm text-[#14231B] focus:outline-none focus:border-[#1B6B46] focus:ring-2 focus:ring-[#1B6B46]/15"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-[#14231B] mb-1.5">
                      Farm Name
                    </label>
                    <input
                      type="text"
                      value={farmName}
                      onChange={(e) => setFarmName(e.target.value)}
                      placeholder="Sunrise Plot"
                      className="w-full h-10 px-3 rounded-lg border border-[#DCE3D8] bg-white text-sm text-[#14231B] focus:outline-none focus:border-[#1B6B46] focus:ring-2 focus:ring-[#1B6B46]/15"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#14231B] mb-1.5">
                      City / Town
                    </label>
                    <input
                      type="text"
                      required
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Pune"
                      className="w-full h-10 px-3 rounded-lg border border-[#DCE3D8] bg-white text-sm text-[#14231B] focus:outline-none focus:border-[#1B6B46] focus:ring-2 focus:ring-[#1B6B46]/15"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-[#14231B] mb-1.5">
                      Farm Size (acres)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      required
                      value={farmSizeAcres}
                      onChange={(e) => setFarmSizeAcres(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-[#DCE3D8] bg-white text-sm font-mono tabular-nums text-[#14231B] focus:outline-none focus:border-[#1B6B46] focus:ring-2 focus:ring-[#1B6B46]/15"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#14231B] mb-1.5">
                      Soil Type
                    </label>
                    <select
                      value={primarySoilType}
                      onChange={(e) => setPrimarySoilType(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-[#DCE3D8] bg-white text-sm text-[#14231B] focus:outline-none focus:border-[#1B6B46] focus:ring-2 focus:ring-[#1B6B46]/15"
                    >
                      <option>Sandy</option>
                      <option>Sandy Loam</option>
                      <option>Loam</option>
                      <option>Clay Loam</option>
                      <option>Clay</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-[#14231B] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="farmer@example.com"
                className="w-full h-10 px-3 rounded-lg border border-[#DCE3D8] bg-white text-sm text-[#14231B] focus:outline-none focus:border-[#1B6B46] focus:ring-2 focus:ring-[#1B6B46]/15"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#14231B] mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                minLength={mode === 'register' ? 6 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'register' ? 'Minimum 6 characters' : 'Enter your password'}
                className="w-full h-10 px-3 rounded-lg border border-[#DCE3D8] bg-white text-sm text-[#14231B] focus:outline-none focus:border-[#1B6B46] focus:ring-2 focus:ring-[#1B6B46]/15"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full h-11 rounded-lg bg-[#1B6B46] hover:bg-[#145336] disabled:opacity-60 text-white font-medium text-sm transition-colors flex items-center justify-center gap-2"
            >
              <span>{busy ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#DCE3D8]" />
            </div>
            <div className="relative flex justify-center text-xs text-[#4D6155]">
              <span className="bg-white px-3">Or explore immediately</span>
            </div>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={handleGuestExplore}
            className="w-full h-11 rounded-lg border border-[#DCE3D8] bg-[#F6F8F5] hover:bg-[#EEF2EC] disabled:opacity-60 text-[#14231B] font-medium text-sm transition-colors"
          >
            Try Guest Farm Workspace (with sample logs)
          </button>

          <p className="text-xs text-[#4D6155] mt-6 leading-relaxed">
            Your farm records are stored in a local SQLite database with salted password hashing. You can also view the included Windows 11 Python and Streamlit source files inside the app after signing in.
          </p>
        </div>
      </div>
    </div>
  );
}
