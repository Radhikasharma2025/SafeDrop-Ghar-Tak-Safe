import { ReactNode } from 'react';
import {
  LayoutDashboard,
  MapPin,
  Route,
  Users,
  Bell,
  History,
  UserCircle,
  ShieldCheck,
  LogOut,
  Eye,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export type ScreenName =
  | 'dashboard'
  | 'start_journey'
  | 'active_journey'
  | 'contacts'
  | 'alerts'
  | 'history'
  | 'profile'
  | 'privacy'
  | 'contact_demo_view';

interface AppShellProps {
  current: ScreenName;
  onNavigate: (screen: ScreenName) => void;
  children: ReactNode;
}

const navItems: { name: ScreenName; label: string; icon: typeof LayoutDashboard }[] = [
  { name: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { name: 'start_journey', label: 'Start Journey', icon: MapPin },
  { name: 'active_journey', label: 'Active Journey', icon: Route },
  { name: 'contacts', label: 'Trusted Contacts', icon: Users },
  { name: 'alerts', label: 'Alerts', icon: Bell },
  { name: 'history', label: 'Journey History', icon: History },
  { name: 'profile', label: 'Profile', icon: UserCircle },
  { name: 'privacy', label: 'Privacy Settings', icon: ShieldCheck },
];

export default function AppShell({ current, onNavigate, children }: AppShellProps) {
  const { profile, signOut, isDemo } = useAuth();

  return (
    <div className="min-h-screen bg-navy-50 flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-64 flex-shrink-0 flex-col bg-navy-900 text-white fixed inset-y-0 left-0 z-30">
        <div className="p-5 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-teal-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-bold text-sm">SafeDrop</div>
              <div className="text-[10px] text-teal-300">Ghar Tak Safe</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = current === item.name;
            return (
              <button
                key={item.name}
                onClick={() => onNavigate(item.name)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-teal-600 text-white'
                    : 'text-navy-200 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                {item.label}
              </button>
            );
          })}

          <button
            onClick={() => onNavigate('contact_demo_view')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              current === 'contact_demo_view'
                ? 'bg-teal-600 text-white'
                : 'text-navy-200 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Eye className="w-4 h-4 flex-shrink-0" />
            Contact Demo View
          </button>
        </nav>

        <div className="p-3 border-t border-white/10">
          {isDemo && (
            <div className="mb-3 rounded-lg bg-amber-500/10 border border-amber-500/20 px-3 py-2">
              <span className="text-xs font-semibold text-amber-300">Demo Mode Active</span>
            </div>
          )}
          <div className="flex items-center gap-2 px-3 py-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-teal-500/20 flex items-center justify-center text-teal-300 font-semibold text-sm">
              {profile?.name?.charAt(0) || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate">{profile?.name || 'User'}</div>
              <div className="text-[10px] text-navy-300 truncate">{profile?.email || 'demo@example.com'}</div>
            </div>
          </div>
          <button
            onClick={signOut}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-navy-200 hover:bg-white/5 hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 inset-x-0 z-30 bg-navy-900 text-white">
        <div className="flex items-center justify-between h-14 px-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-teal-600 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-sm">SafeDrop</span>
            {isDemo && (
              <span className="badge bg-amber-500/20 text-amber-300 text-[10px]">DEMO</span>
            )}
          </div>
          <button
            onClick={() => onNavigate('dashboard')}
            className="p-2"
            aria-label="Home"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main content */}
      <main className="flex-1 lg:ml-64 pt-14 lg:pt-0 pb-20 lg:pb-0 min-h-screen">
        <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">{children}</div>
      </main>

      {/* Mobile bottom nav */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-navy-100 shadow-lg">
        <div className="flex items-center justify-around h-16">
          {navItems.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const active = current === item.name;
            return (
              <button
                key={item.name}
                onClick={() => onNavigate(item.name)}
                className={`flex flex-col items-center gap-1 px-2 py-1.5 ${
                  active ? 'text-teal-600' : 'text-navy-400'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-medium">{item.label.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
