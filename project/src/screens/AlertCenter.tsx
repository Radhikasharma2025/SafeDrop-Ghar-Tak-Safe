import { useState } from 'react';
import { Bell, Trash2, MapPin, Users, Clock, CheckCircle, AlertTriangle, Siren, Ban, X } from 'lucide-react';
import { useAlerts } from '@/hooks/useData';
import { Alert } from '@/types';

const statusConfig: Record<string, { label: string; color: string; icon: typeof CheckCircle }> = {
  safety_confirmed: { label: 'Safety Confirmed', color: 'bg-green-100 text-green-700', icon: CheckCircle },
  demo_alert_sent: { label: 'Demo Alert Sent', color: 'bg-orange-100 text-orange-700', icon: AlertTriangle },
  sos_triggered: { label: 'SOS Triggered', color: 'bg-red-100 text-red-700', icon: Siren },
  no_response: { label: 'No Response', color: 'bg-navy-100 text-navy-600', icon: Ban },
  journey_completed: { label: 'Journey Completed', color: 'bg-teal-100 text-teal-700', icon: CheckCircle },
};

export default function AlertCenter() {
  const { alerts, loading, clearAlerts } = useAlerts();
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);

  const handleClear = async () => {
    try {
      await clearAlerts();
      setShowClearConfirm(false);
    } catch (err) {
      console.error('Failed to clear alerts:', err);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 flex items-center gap-2">
            <Bell className="w-6 h-6 text-teal-600" />
            Alert Center
          </h1>
          <p className="text-sm text-navy-500 mt-1">History of simulated safety alerts and their resolutions.</p>
        </div>
        {alerts.length > 0 && (
          <button onClick={() => setShowClearConfirm(true)} className="btn-secondary !py-2.5 text-sm">
            <Trash2 className="w-4 h-4" />
            Clear Demo History
          </button>
        )}
      </div>

      {loading ? (
        <div className="card p-8 text-center text-navy-400">Loading alerts...</div>
      ) : alerts.length === 0 ? (
        <div className="card p-12 text-center">
          <Bell className="w-12 h-12 text-navy-200 mx-auto mb-3" />
          <h3 className="font-semibold text-navy-700 mb-1">No alerts yet</h3>
          <p className="text-sm text-navy-400">
            Simulated alerts from your journeys will appear here. Start a safe journey and simulate an anomaly to see this in action.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert) => {
            const cfg = statusConfig[alert.status] || statusConfig.demo_alert_sent;
            const StatusIcon = cfg.icon;
            return (
              <div
                key={alert.id}
                className="card p-4 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => setSelectedAlert(alert)}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      alert.status === 'sos_triggered' ? 'bg-red-50' :
                      alert.status === 'safety_confirmed' || alert.status === 'journey_completed' ? 'bg-teal-50' :
                      'bg-orange-50'
                    }`}>
                      <StatusIcon className={`w-5 h-5 ${
                        alert.status === 'sos_triggered' ? 'text-red-500' :
                        alert.status === 'safety_confirmed' || alert.status === 'journey_completed' ? 'text-teal-600' :
                        'text-orange-500'
                      }`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-navy-900 text-sm">{alert.alert_type}</p>
                      <p className="text-xs text-navy-400 mt-0.5 flex items-center gap-1.5">
                        <Clock className="w-3 h-3" />
                        {new Date(alert.created_at).toLocaleString()}
                      </p>
                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                        <span className={`badge ${cfg.color} text-[10px]`}>{cfg.label}</span>
                        {alert.demo_only && (
                          <span className="badge bg-amber-100 text-amber-700 text-[10px]">Demo Only</span>
                        )}
                        <span className="text-xs text-navy-400 flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {alert.recipients.length} recipient{alert.recipients.length !== 1 ? 's' : ''}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Alert detail modal */}
      {selectedAlert && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-navy-900/50 backdrop-blur-sm p-0 sm:p-4">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-lg max-h-[90vh] overflow-y-auto animate-slide-up">
            <div className="flex items-center justify-between p-5 border-b border-navy-100 sticky top-0 bg-white z-10">
              <h2 className="font-bold text-navy-900">Alert Details</h2>
              <button onClick={() => setSelectedAlert(null)} className="p-1.5 rounded-lg hover:bg-navy-50">
                <X className="w-5 h-5 text-navy-400" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <p className="text-xs text-navy-400 font-medium mb-1">Alert Type</p>
                <p className="text-sm font-semibold text-navy-900">{selectedAlert.alert_type}</p>
              </div>
              <div>
                <p className="text-xs text-navy-400 font-medium mb-1">Date & Time</p>
                <p className="text-sm text-navy-700">{new Date(selectedAlert.created_at).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs text-navy-400 font-medium mb-1">Status</p>
                <span className={`badge ${statusConfig[selectedAlert.status]?.color || 'bg-navy-100 text-navy-600'} text-xs`}>
                  {statusConfig[selectedAlert.status]?.label || selectedAlert.status}
                </span>
              </div>
              {selectedAlert.location_shared && selectedAlert.location_shared.lat && (
                <div>
                  <p className="text-xs text-navy-400 font-medium mb-1">Shared Location</p>
                  <div className="rounded-xl bg-navy-50 p-3 text-sm text-navy-600 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-teal-600" />
                    {selectedAlert.location_shared.label || `${selectedAlert.location_shared.lat}, ${selectedAlert.location_shared.lng}`}
                    {selectedAlert.location_shared.is_approximate && (
                      <span className="text-xs text-amber-600">(approximate)</span>
                    )}
                  </div>
                </div>
              )}
              <div>
                <p className="text-xs text-navy-400 font-medium mb-1">Recipients</p>
                <div className="space-y-2">
                  {selectedAlert.recipients.map((r, i) => (
                    <div key={i} className="flex items-center gap-2 rounded-xl bg-navy-50 p-2.5">
                      <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-xs font-semibold text-navy-600">
                        {r.name.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-navy-800">{r.name}</p>
                        <p className="text-xs text-navy-400">{r.relationship}</p>
                      </div>
                      <span className="text-xs text-navy-400">{r.method}</span>
                    </div>
                  ))}
                </div>
              </div>
              {selectedAlert.demo_only && (
                <div className="rounded-xl bg-amber-50 border border-amber-100 p-3 text-xs text-amber-700">
                  This is a simulated demo alert. No real messages were sent to contacts.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Clear confirmation */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 animate-slide-up">
            <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mb-4 mx-auto">
              <Trash2 className="w-6 h-6 text-red-500" />
            </div>
            <h3 className="font-bold text-navy-900 text-center mb-2">Clear all demo alerts?</h3>
            <p className="text-sm text-navy-500 text-center mb-5">
              This will remove all alert history. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setShowClearConfirm(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleClear} className="btn-danger flex-1">Clear All</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
