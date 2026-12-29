import {
  CloudSun,
  Droplets,
  FlaskConical,
  History,
  LayoutDashboard,
  Leaf,
  LogOut,
  Sprout,
  TerminalSquare,
  X,
} from 'lucide-react';
import type { Farmer, ViewId } from '../types';

interface SidebarProps {
  activeView: ViewId;
  onSelectView: (view: ViewId) => void;
  farmer: Farmer;
  onLogout: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{ id: ViewId; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'crop', label: 'Crop Recommender', icon: Sprout },
  { id: 'disease', label: 'Disease Detection', icon: Leaf },
  { id: 'soil', label: 'Soil Analysis', icon: FlaskConical },
  { id: 'irrigation', label: 'Smart Irrigation', icon: Droplets },
  { id: 'weather', label: 'Weather & Advice', icon: CloudSun },
  { id: 'history', label: 'Farm Records', icon: History },
  { id: 'python-guide', label: 'Python Setup Guide', icon: TerminalSquare },
];

export function Sidebar({
  activeView,
  onSelectView,
  farmer,
  onLogout,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const content = (
    <div className="flex flex-col h-full bg-white border-r border-[#DCE3D8]">
      {/* Brand header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-[#DCE3D8] shrink-0">
        <button
          type="button"
          onClick={() => {
            onSelectView('dashboard');
            onCloseMobile();
          }}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0"
        >
          <Sprout className="w-5 h-5 text-[#1B6B46]" strokeWidth={2.2} />
          <span className="font-display text-[17px] font-semibold tracking-tight text-[#14231B]">
            Smart Agriculture AI
          </span>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 rounded-md text-[#4D6155] hover:bg-[#EEF2EC]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation items */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectView(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#E8F2EC] text-[#145336]'
                  : 'text-[#4D6155] hover:bg-[#F6F8F5] hover:text-[#14231B]'
              }`}
            >
              <Icon
                className={`w-[18px] h-[18px] shrink-0 ${
                  active ? 'text-[#1B6B46]' : 'text-[#6A7F72]'
                }`}
                strokeWidth={active ? 2.1 : 1.8}
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Farmer account footer */}
      <div className="p-4 border-t border-[#DCE3D8] shrink-0">
        <div className="mb-3">
          <p className="text-sm font-semibold text-[#14231B] truncate">{farmer.name}</p>
          <p className="text-xs text-[#4D6155] truncate mt-0.5">
            {farmer.farmName} · {farmer.location}
          </p>
          <p className="text-xs text-[#6A7F72] font-mono tabular-nums mt-0.5">
            {farmer.farmSizeAcres} acres · {farmer.primarySoilType}
          </p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="w-full h-9 px-3 rounded-lg border border-[#DCE3D8] hover:bg-[#F6F8F5] text-sm font-medium text-[#4D6155] hover:text-[#14231B] transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[256px] shrink-0 h-screen sticky top-0">
        {content}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0D2116]/45"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-[272px] max-w-[85vw] h-full shadow-xl z-10">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
