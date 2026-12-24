import { CheckCircle, MapPin, Navigation, Clock, Bell, Users, Route, ShieldCheck, Home } from 'lucide-react';
import { Journey } from '@/types';
import { useContacts } from '@/hooks/useData';
import { TRAVEL_MODE_LABELS } from '@/lib/demoData';
import { ScreenName } from '@/components/AppShell';

interface JourneyCompleteProps {
  journey: Journey;
  safetyCheckCount: number;
  alertCount: number;
  onNavigate: (screen: ScreenName) => void;
}

export default function JourneyComplete({
  journey,
  safetyCheckCount,
  alertCount,
  onNavigate,
}: JourneyCompleteProps) {
  const { contacts } = useContacts();
  const selectedContacts = contacts.filter((c) => journey.selected_contact_ids.includes(c.id));

  const startTime = new Date(journey.started_at);
  const endTime = journey.completed_at ? new Date(journey.completed_at) : new Date();
  const durationMs = endTime.getTime() - startTime.getTime();
  const durationMin = Math.floor(durationMs / 60000);
  const durationSec = Math.floor((durationMs % 60000) / 1000);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 animate-fade-in">
      <div className="max-w-lg w-full">
        {/* Success animation */}
        <div className="text-center mb-6">
          <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-4 animate-slide-up">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-navy-900 mb-2">Journey Completed Safely</h1>
          <p className="text-sm text-navy-500">Monitoring has been stopped. Your trusted contacts have been notified.</p>
        </div>

        {/* Summary card */}
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-navy-900 text-sm flex items-center gap-2 pb-3 border-b border-navy-50">
            <Route className="w-4 h-4 text-teal-600" />
            Journey Summary
          </h2>

          {/* Route */}
          <div className="space-y-2">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-navy-400 font-medium">Start Point</p>
                <p className="text-sm text-navy-700">{journey.start_location}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Navigation className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-navy-400 font-medium">Destination</p>
                <p className="text-sm text-navy-700">{journey.destination}</p>
              </div>
            </div>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="rounded-xl bg-navy-50 p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <Clock className="w-3.5 h-3.5 text-navy-400" />
                <span className="text-xs text-navy-400 font-medium">Start Time</span>
              </div>
              <p className="text-sm font-semibold text-navy-700">{startTime.toLocaleTimeString()}</p>
            </div>
            <div className="rounded-xl bg-navy-50 p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <Clock className="w-3.5 h-3.5 text-navy-400" />
                <span className="text-xs text-navy-400 font-medium">End Time</span>
              </div>
              <p className="text-sm font-semibold text-navy-700">{endTime.toLocaleTimeString()}</p>
            </div>
            <div className="rounded-xl bg-navy-50 p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <Clock className="w-3.5 h-3.5 text-navy-400" />
                <span className="text-xs text-navy-400 font-medium">Duration</span>
              </div>
              <p className="text-sm font-semibold text-navy-700">{durationMin}m {durationSec}s</p>
            </div>
            <div className="rounded-xl bg-navy-50 p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <Navigation className="w-3.5 h-3.5 text-navy-400" />
                <span className="text-xs text-navy-400 font-medium">Mode</span>
              </div>
              <p className="text-sm font-semibold text-navy-700">{TRAVEL_MODE_LABELS[journey.travel_mode]}</p>
            </div>
            <div className="rounded-xl bg-navy-50 p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <ShieldCheck className="w-3.5 h-3.5 text-navy-400" />
                <span className="text-xs text-navy-400 font-medium">Safety Checks</span>
              </div>
              <p className="text-sm font-semibold text-navy-700">{safetyCheckCount}</p>
            </div>
            <div className="rounded-xl bg-navy-50 p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <Bell className="w-3.5 h-3.5 text-navy-400" />
                <span className="text-xs text-navy-400 font-medium">Alerts</span>
              </div>
              <p className="text-sm font-semibold text-navy-700">{alertCount}</p>
            </div>
          </div>
        </div>

        {/* Notification simulation */}
        <div className="card p-4 mt-4 bg-teal-50 border-teal-100">
          <div className="flex items-center gap-2 mb-2">
            <Bell className="w-4 h-4 text-teal-600" />
            <p className="text-sm font-semibold text-teal-800">Simulated Notification Sent</p>
          </div>
          <p className="text-xs text-teal-700 mb-2">
            "Journey Completed Safely" notification sent to:
          </p>
          <div className="space-y-1.5">
            {selectedContacts.length === 0 ? (
              <p className="text-xs text-teal-600">No contacts were selected for this journey.</p>
            ) : (
              selectedContacts.map((c) => (
                <div key={c.id} className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-teal-600" />
                  <span className="text-xs text-teal-700">{c.name} ({c.relationship})</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Demo disclaimer */}
        {journey.demo_mode && (
          <div className="rounded-xl bg-amber-50 border border-amber-100 p-3 mt-4 text-xs text-amber-700">
            This was a demo journey with simulated data. No real location tracking, alerts, or notifications were sent.
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 mt-6">
          <button onClick={() => onNavigate('history')} className="btn-secondary flex-1">
            <Route className="w-4 h-4" />
            View History
          </button>
          <button onClick={() => onNavigate('dashboard')} className="btn-primary flex-1">
            <Home className="w-4 h-4" />
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
