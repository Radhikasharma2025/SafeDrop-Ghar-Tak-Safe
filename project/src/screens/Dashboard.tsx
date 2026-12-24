import { MapPin, UserPlus, Siren, History, Users, ShieldCheck, Bell, ChevronRight, Activity } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useContacts, useJourneys, useAlerts } from '@/hooks/useData';
import { ScreenName } from '@/components/AppShell';
import { TRAVEL_MODE_LABELS } from '@/lib/demoData';

interface DashboardProps {
  onNavigate: (screen: ScreenName) => void;
  onSOS: () => void;
}

export default function Dashboard({ onNavigate, onSOS }: DashboardProps) {
  const { profile, isDemo } = useAuth();
  const { contacts } = useContacts();
  const { journeys } = useJourneys();
  const { alerts } = useAlerts();

  const activeJourney = journeys.find((j) => j.status === 'active' || j.status === 'paused');
  const recentAlerts = alerts.slice(0, 3);
  const completedJourneys = journeys.filter((j) => j.status === 'completed');

  const statusLabel = activeJourney
    ? activeJourney.status === 'paused'
      ? 'Monitoring Paused'
      : 'Active Journey'
    : 'No Active Journey';
  const statusColor = activeJourney
    ? activeJourney.status === 'paused'
      ? 'bg-orange-100 text-orange-700'
      : 'bg-teal-100 text-teal-700'
    : 'bg-navy-100 text-navy-600';

  const quickActions = [
    { label: 'Start Safe Journey', icon: MapPin, screen: 'start_journey' as ScreenName, color: 'bg-teal-50 text-teal-600' },
    { label: 'Add Trusted Contact', icon: UserPlus, screen: 'contacts' as ScreenName, color: 'bg-blue-50 text-blue-600' },
    { label: 'Manual SOS', icon: Siren, action: 'sos', color: 'bg-red-50 text-red-600' },
    { label: 'View Journey History', icon: History, screen: 'history' as ScreenName, color: 'bg-navy-100 text-navy-700' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Greeting + status */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">
            Hello, {profile?.name?.split(' ')[0] || 'there'}
          </h1>
          <p className="text-sm text-navy-500 mt-0.5">Stay safe on your journeys today.</p>
        </div>
        <div className={`badge ${statusColor} text-sm`}>
          <Activity className="w-4 h-4" />
          {statusLabel}
        </div>
      </div>

      {isDemo && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 flex-shrink-0" />
          You are in Demo Mode. All data is simulated and no real alerts are sent.
        </div>
      )}

      {/* Active journey banner */}
      {activeJourney && (
        <div className="card p-5 bg-gradient-to-br from-teal-50 to-white border-teal-100 cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => onNavigate('active_journey')}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-teal-600 flex items-center justify-center">
                <MapPin className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-semibold text-navy-900">Journey in progress</p>
                <p className="text-sm text-navy-500">
                  To: {activeJourney.destination} · {TRAVEL_MODE_LABELS[activeJourney.travel_mode]}
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-navy-300" />
          </div>
        </div>
      )}

      {/* Quick actions */}
      <div>
        <h2 className="text-sm font-semibold text-navy-700 mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {quickActions.map((action, i) => {
            const Icon = action.icon;
            return (
              <button
                key={i}
                onClick={() => {
                  if (action.action === 'sos') onSOS();
                  else if (action.screen) onNavigate(action.screen);
                }}
                className="card p-4 text-left hover:shadow-md transition-all active:scale-[0.98]"
              >
                <div className={`w-10 h-10 rounded-xl ${action.color} flex items-center justify-center mb-3`}>
                  <Icon className="w-5 h-5" />
                </div>
                <p className="text-sm font-semibold text-navy-900">{action.label}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Trusted contacts summary */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-teal-600" />
              <h3 className="font-semibold text-navy-900 text-sm">Trusted Contacts</h3>
            </div>
            <button onClick={() => onNavigate('contacts')} className="text-xs text-teal-600 font-medium">
              Manage
            </button>
          </div>
          {contacts.length === 0 ? (
            <p className="text-sm text-navy-400 py-3 text-center">No contacts added yet.</p>
          ) : (
            <div className="space-y-2">
              {contacts.slice(0, 3).map((c) => (
                <div key={c.id} className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-navy-100 flex items-center justify-center text-xs font-semibold text-navy-600">
                    {c.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-navy-800 truncate">{c.name}</p>
                    <p className="text-xs text-navy-400">{c.relationship}</p>
                  </div>
                  {c.can_receive_location && (
                    <span className="text-[10px] text-teal-600 font-medium">Location</span>
                  )}
                </div>
              ))}
              {contacts.length > 3 && (
                <p className="text-xs text-navy-400 pt-1">+{contacts.length - 3} more</p>
              )}
            </div>
          )}
        </div>

        {/* Privacy summary */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck className="w-4 h-4 text-teal-600" />
            <h3 className="font-semibold text-navy-900 text-sm">Privacy & Consent</h3>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-navy-500">Location consent</span>
              <span className={`font-medium ${profile?.privacy_preferences?.location_consent ? 'text-teal-600' : 'text-navy-400'}`}>
                {profile?.privacy_preferences?.location_consent ? 'Granted' : 'Not granted'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-navy-500">Data retention</span>
              <span className="font-medium text-navy-700">
                {profile?.privacy_preferences?.data_retention_days || 7} days
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-navy-500">Demo location</span>
              <span className="font-medium text-navy-700">
                {profile?.privacy_preferences?.approximate_location_in_demo ? 'Approximate' : 'Precise'}
              </span>
            </div>
          </div>
          <button onClick={() => onNavigate('privacy')} className="text-xs text-teal-600 font-medium mt-3">
            Manage settings →
          </button>
        </div>

        {/* Recent alerts */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-teal-600" />
              <h3 className="font-semibold text-navy-900 text-sm">Recent Alerts</h3>
            </div>
            <button onClick={() => onNavigate('alerts')} className="text-xs text-teal-600 font-medium">
              View all
            </button>
          </div>
          {recentAlerts.length === 0 ? (
            <p className="text-sm text-navy-400 py-3 text-center">No alerts yet.</p>
          ) : (
            <div className="space-y-2">
              {recentAlerts.map((a) => (
                <div key={a.id} className="flex items-center gap-2.5">
                  <div className={`w-2 h-2 rounded-full ${
                    a.status === 'sos_triggered' ? 'bg-red-500' :
                    a.status === 'safety_confirmed' ? 'bg-green-500' :
                    a.status === 'demo_alert_sent' ? 'bg-orange-500' :
                    'bg-navy-300'
                  }`} />
                  <p className="text-sm text-navy-700 flex-1 truncate">{a.alert_type}</p>
                  <span className="text-xs text-navy-400">
                    {new Date(a.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Journey history quick view */}
      {completedJourneys.length > 0 && (
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-navy-900 text-sm">Recent Journeys</h3>
            <button onClick={() => onNavigate('history')} className="text-xs text-teal-600 font-medium">
              View all →
            </button>
          </div>
          <div className="space-y-2">
            {completedJourneys.slice(0, 3).map((j) => (
              <div key={j.id} className="flex items-center gap-3 py-2 border-b border-navy-50 last:border-0">
                <MapPin className="w-4 h-4 text-teal-600 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-navy-800 truncate">
                    {j.start_location} → {j.destination}
                  </p>
                  <p className="text-xs text-navy-400">
                    {TRAVEL_MODE_LABELS[j.travel_mode]} · {new Date(j.started_at).toLocaleDateString()}
                  </p>
                </div>
                <span className="badge bg-green-100 text-green-700 text-[10px]">Completed</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
