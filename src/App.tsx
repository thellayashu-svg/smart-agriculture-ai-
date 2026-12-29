import { useCallback, useEffect, useState } from 'react';
import { Menu } from 'lucide-react';
import { AuthView } from './components/AuthView';
import { CropRecommenderView } from './components/CropRecommenderView';
import { DashboardView } from './components/DashboardView';
import { DiseaseDetectionView } from './components/DiseaseDetectionView';
import { HistoryView } from './components/HistoryView';
import { IrrigationView } from './components/IrrigationView';
import { PythonGuideView } from './components/PythonGuideView';
import { Sidebar } from './components/Sidebar';
import { SoilAnalysisView } from './components/SoilAnalysisView';
import { WeatherView } from './components/WeatherView';
import { apiRequest, setAuthToken } from './lib/api';
import type { Farmer, ViewId, WeatherData } from './types';

const VIEW_TITLES: Record<ViewId, string> = {
  dashboard: 'Dashboard',
  crop: 'Crop Recommender',
  disease: 'Disease Detection',
  soil: 'Soil Analysis',
  irrigation: 'Smart Irrigation',
  weather: 'Weather & Advice',
  history: 'Farm Records',
  'python-guide': 'Python Setup Guide',
};

export default function App() {
  const [farmer, setFarmer] = useState<Farmer | null>(null);
  const [activeView, setActiveView] = useState<ViewId>('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);

  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const fetchWeather = useCallback(async (city: string) => {
    setWeatherLoading(true);
    setWeatherError(null);
    try {
      const data = await apiRequest<WeatherData>(`/api/weather?city=${encodeURIComponent(city)}`);
      setWeather(data);
    } catch (err) {
      setWeatherError(err instanceof Error ? err.message : 'Unable to fetch weather data.');
    } finally {
      setWeatherLoading(false);
    }
  }, []);

  useEffect(() => {
    if (farmer) {
      fetchWeather(farmer.location || 'Bengaluru');
    }
  }, [farmer, fetchWeather]);

  const handleAuthenticated = (token: string, nextFarmer: Farmer) => {
    setAuthToken(token);
    setFarmer(nextFarmer);
    setActiveView('dashboard');
    setRefreshTick((t) => t + 1);
  };

  const handleLogout = async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // Clear local session even if server already expired it
    }
    setAuthToken(null);
    setFarmer(null);
    setWeather(null);
  };

  const triggerRefresh = () => setRefreshTick((t) => t + 1);

  if (!farmer) {
    return <AuthView onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="min-h-screen flex bg-[#F6F8F5] text-[#14231B]">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        farmer={farmer}
        onLogout={handleLogout}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean single-row top workspace header */}
        <header className="h-16 bg-white border-b border-[#DCE3D8] px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#4D6155] hover:bg-[#EEF2EC]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-[#6A7F72] whitespace-nowrap">
                {farmer.farmName}
              </span>
              <span className="hidden sm:inline text-[#C9D3C4]" aria-hidden="true">
                /
              </span>
              <h1 className="font-display text-lg font-semibold text-[#14231B] truncate">
                {VIEW_TITLES[activeView]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {activeView !== 'disease' && (
              <button
                type="button"
                onClick={() => setActiveView('disease')}
                className="h-9 px-3.5 rounded-lg bg-[#1B6B46] hover:bg-[#145336] text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
              >
                New Leaf Scan
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-[1280px] w-full mx-auto">
          {activeView === 'dashboard' && (
            <DashboardView
              farmer={farmer}
              onNavigate={setActiveView}
              weather={weather}
              weatherLoading={weatherLoading}
              refreshTick={refreshTick}
            />
          )}
          {activeView === 'crop' && (
            <CropRecommenderView weather={weather} onRecordSaved={triggerRefresh} />
          )}
          {activeView === 'disease' && (
            <DiseaseDetectionView onRecordSaved={triggerRefresh} />
          )}
          {activeView === 'soil' && <SoilAnalysisView onRecordSaved={triggerRefresh} />}
          {activeView === 'irrigation' && (
            <IrrigationView
              farmer={farmer}
              weather={weather}
              onRecordSaved={triggerRefresh}
            />
          )}
          {activeView === 'weather' && (
            <WeatherView
              weather={weather}
              loading={weatherLoading}
              error={weatherError}
              onSearchCity={fetchWeather}
              defaultCity={farmer.location}
            />
          )}
          {activeView === 'history' && <HistoryView onRecordChanged={triggerRefresh} />}
          {activeView === 'python-guide' && <PythonGuideView />}
        </main>
      </div>
    </div>
  );
}
