import { useState } from 'react';
import { History, MapPin, Clock, Navigation, CheckCircle, Trash2, X, Route, ShieldCheck } from 'lucide-react';
import { useJourneys } from '@/hooks/useData';
import { Journey } from '@/types';
import { TRAVEL_MODE_LABELS } from '@/lib/demoData';

export default function JourneyHistory() {
  const { journeys, deleteJourney } = useJourneys();
  const [selectedJourney, setSelectedJourney] = useState<Journey | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteJourney(deleteId);
      setDeleteId(null);
    } catch (err) {
      console.error('Failed to delete journey:', err);
    }
  };

  const formatDuration = (start: string, end: string | null) => {
    if (!end) return 'In progress';
    const diff = new Date(end).getTime() - new Date(start).getTime();
    const min = Math.floor(diff / 60000);
    const sec = Math.floor((diff % 60000) / 1000);
    return `${min}m ${sec}s`;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 flex items-center gap-2">
            <History className="w-6 h-6 text-teal-600" />
            Journey History
          </h1>
          <p className="text-sm text-navy-500 mt-1">Review your past safe journeys and their outcomes.</p>
        </div>
        {journeys.length > 0 && (
          <button onClick={() => setDeleteId(journeys[0]?.id || null)} className="btn-secondary !py-2.5 text-sm">
            <Trash2 className="w-4 h-4" />
            Clear History
          </button>
        )}
      </div>

      {journeys.length === 0 ? (
        <div className="card p-12 text-center">
          <Route className="w-12 h-12 text-navy-200 mx-auto mb-3" />
          <h3 className="font-semibold text-navy-700 mb-1">No journeys yet</h3>
          <p className="text-sm text-navy-400">
            Your completed journeys will appear here. Start a safe journey to see it in your history.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {journeys.map((journey) => (
            <div
              key={journey.id}
              className="card p-4 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => setSelectedJourney(journey)}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    journey.status === 'completed' ? 'bg-teal-50' : 'bg-orange-50'
                  }`}>
                    {journey.status === 'completed' ? (
                      <CheckCircle className="w-5 h-5 text-teal-600" />
                    ) : (
                      <Route className="w-5 h-5 text-orange-500" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-navy-900 text-sm truncate">
                      {journey.start_location} → {journey.destination}
                    </p>
                    <div className="flex items-center gap-3 mt-1 flex-wrap">
                      <span className="text-xs text-navy-400 flex items-center gap-1">
                        <Navigation className="w-3 h-3" />
                        {TRAVEL_MODE_LABELS[journey.travel_mode]}
                      </span>
                      <span className="text-xs text-navy-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(journey.started_at).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      <span className={`badge text-[10px] ${
                        journey.status === 'completed' ? 'bg-teal-100 text-teal-700' : 'bg-orange-100 text-orange-700'
                      }`}>
                        {journey.status === 'completed' ? 'Completed' : 'Active'}
                      </span>
                      {journey.demo_mode && (
                        <span className="badge bg-amber-100 text-amber-700 text-[10px]">Demo</span>
                      )}
                      {journey.consent_given && (
                        <span className="badge bg-navy-100 text-navy-600 text-[10px]">
                          <ShieldCheck className="w-3 h-3" />
                          Consented
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Journey detail modal */}
      {selectedJourney && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-navy-900/50 backdrop-blur-sm p-0 sm:p-4">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-lg max-h-[90vh] overflow-y-auto animate-slide-up">
            <div className="flex items-center justify-between p-5 border-b border-navy-100 sticky top-0 bg-white z-10">
              <h2 className="font-bold text-navy-900">Journey Summary</h2>
              <button onClick={() => setSelectedJourney(null)} className="p-1.5 rounded-lg hover:bg-navy-50">
                <X className="w-5 h-5 text-navy-400" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="rounded-xl bg-navy-50 p-4 space-y-3">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-navy-400 font-medium">Starting Point</p>
                    <p className="text-sm text-navy-700">{selectedJourney.start_location}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Navigation className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-navy-400 font-medium">Destination</p>
                    <p className="text-sm text-navy-700">{selectedJourney.destination}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-navy-100 p-3">
                  <p className="text-xs text-navy-400 font-medium mb-1">Start Time</p>
                  <p className="text-sm font-semibold text-navy-700">
                    {new Date(selectedJourney.started_at).toLocaleString()}
                  </p>
                </div>
                <div className="rounded-xl border border-navy-100 p-3">
                  <p className="text-xs text-navy-400 font-medium mb-1">End Time</p>
                  <p className="text-sm font-semibold text-navy-700">
                    {selectedJourney.completed_at
                      ? new Date(selectedJourney.completed_at).toLocaleString()
                      : 'In progress'}
                  </p>
                </div>
                <div className="rounded-xl border border-navy-100 p-3">
                  <p className="text-xs text-navy-400 font-medium mb-1">Duration</p>
                  <p className="text-sm font-semibold text-navy-700">
                    {formatDuration(selectedJourney.started_at, selectedJourney.completed_at)}
                  </p>
                </div>
                <div className="rounded-xl border border-navy-100 p-3">
                  <p className="text-xs text-navy-400 font-medium mb-1">Travel Mode</p>
                  <p className="text-sm font-semibold text-navy-700">
                    {TRAVEL_MODE_LABELS[selectedJourney.travel_mode]}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs text-navy-400 font-medium mb-1.5">Contacts Notified</p>
                <p className="text-sm text-navy-600">{selectedJourney.selected_contact_ids.length} trusted contacts selected</p>
              </div>

              {selectedJourney.demo_mode && (
                <div className="rounded-xl bg-amber-50 border border-amber-100 p-3 text-xs text-amber-700">
                  This was a demo journey with simulated data. No real location tracking or alerts were involved.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 animate-slide-up">
            <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mb-4 mx-auto">
              <Trash2 className="w-6 h-6 text-red-500" />
            </div>
            <h3 className="font-bold text-navy-900 text-center mb-2">Clear journey history?</h3>
            <p className="text-sm text-navy-500 text-center mb-5">
              This will remove all journey records. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleDelete} className="btn-danger flex-1">Clear All</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
