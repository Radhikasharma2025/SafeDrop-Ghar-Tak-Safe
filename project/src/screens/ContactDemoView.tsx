import { useState } from 'react';
import { Eye, Bell, MapPin, Navigation, Clock, Phone, Mail, Siren, AlertTriangle, Shield, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useContacts, useAlerts } from '@/hooks/useData';
import { Alert } from '@/types';

export default function ContactDemoView() {
  const { profile } = useAuth();
  const { contacts } = useContacts();
  const { alerts } = useAlerts();
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(alerts[0] || null);
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null);

  const relevantAlerts = alerts.filter(
    (a) => a.status !== 'journey_completed'
  );
  const displayAlert = selectedAlert || relevantAlerts[0] || null;
  const selectedContact = contacts.find((c) => c.id === selectedContactId) || contacts[0] || null;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Demo label */}
      <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800 flex items-center gap-2">
        <Eye className="w-4 h-4 flex-shrink-0" />
        Trusted Contact Demo View – Prototype Only. This is a simulation of what a trusted contact would see.
      </div>

      <div>
        <h1 className="text-2xl font-bold text-navy-900 flex items-center gap-2">
          <Eye className="w-6 h-6 text-teal-600" />
          Trusted Contact View
        </h1>
        <p className="text-sm text-navy-500 mt-1">See what your trusted contacts would receive during a safety alert.</p>
      </div>

      {/* Contact selector */}
      {contacts.length > 0 && (
        <div className="card p-4">
          <p className="text-xs text-navy-400 font-medium mb-2">Viewing as:</p>
          <div className="flex flex-wrap gap-2">
            {contacts.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedContactId(c.id)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  (selectedContactId || contacts[0]?.id) === c.id
                    ? 'bg-teal-600 text-white'
                    : 'bg-navy-50 text-navy-600 hover:bg-navy-100'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Alert banner */}
      {displayAlert ? (
        <div className="card overflow-hidden">
          {/* Alert header */}
          <div className={`px-5 py-4 ${
            displayAlert.status === 'sos_triggered' ? 'bg-red-600 text-white' :
            displayAlert.status === 'safety_confirmed' ? 'bg-green-600 text-white' :
            'bg-orange-500 text-white'
          }`}>
            <div className="flex items-center gap-3">
              {displayAlert.status === 'sos_triggered' ? <Siren className="w-6 h-6" /> :
               displayAlert.status === 'safety_confirmed' ? <Shield className="w-6 h-6" /> :
               <Bell className="w-6 h-6" />}
              <div>
                <p className="font-bold text-lg">
                  {displayAlert.status === 'sos_triggered' ? 'SOS Emergency Alert' :
                   displayAlert.status === 'safety_confirmed' ? 'Safety Confirmed' :
                   'Safety Alert'}
                </p>
                <p className="text-sm opacity-90">{displayAlert.alert_type}</p>
              </div>
            </div>
          </div>

          {/* Alert content */}
          <div className="p-5 space-y-4">
            {/* User info */}
            <div className="flex items-center gap-3 pb-4 border-b border-navy-50">
              <div className="w-12 h-12 rounded-full bg-teal-50 flex items-center justify-center font-semibold text-teal-600 text-lg">
                {profile?.name?.charAt(0) || 'U'}
              </div>
              <div>
                <p className="font-semibold text-navy-900">{profile?.name || 'User'}</p>
                <p className="text-xs text-navy-400">SafeDrop User</p>
              </div>
            </div>

            {/* Alert details */}
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-navy-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-navy-400 font-medium">Time of Alert</p>
                  <p className="text-sm text-navy-700">{new Date(displayAlert.created_at).toLocaleString()}</p>
                </div>
              </div>

              {displayAlert.location_shared && displayAlert.location_shared.lat && (
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-teal-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-navy-400 font-medium">Current / Last Available Location</p>
                    <p className="text-sm text-navy-700">
                      {displayAlert.location_shared.label || `${displayAlert.location_shared.lat}, ${displayAlert.location_shared.lng}`}
                      {displayAlert.location_shared.is_approximate && (
                        <span className="text-xs text-amber-600 ml-1">(approximate)</span>
                      )}
                    </p>
                  </div>
                </div>
              )}

              {displayAlert.recipients.length > 0 && (
                <div className="flex items-start gap-3">
                  <Navigation className="w-4 h-4 text-navy-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-navy-400 font-medium">Journey</p>
                    <p className="text-sm text-navy-700">
                      Alert sent to {displayAlert.recipients.length} trusted contact{displayAlert.recipients.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Suggested actions */}
            <div className="rounded-xl bg-navy-50 p-4">
              <p className="text-xs font-semibold text-navy-600 mb-3">Suggested Actions:</p>
              <div className="space-y-2">
                <div className="flex items-center gap-2 rounded-lg bg-white p-2.5">
                  <Phone className="w-4 h-4 text-teal-600" />
                  <span className="text-sm text-navy-700">Call {profile?.name?.split(' ')[0] || 'the user'} directly</span>
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-white p-2.5">
                  <Mail className="w-4 h-4 text-blue-600" />
                  <span className="text-sm text-navy-700">Contact through the configured method</span>
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-white p-2.5">
                  <Siren className="w-4 h-4 text-red-500" />
                  <span className="text-sm text-navy-700">
                    Contact local emergency services if the situation appears urgent
                  </span>
                </div>
              </div>
            </div>

            {/* Status */}
            <div className="flex items-center gap-2">
              <span className={`badge text-xs ${
                displayAlert.status === 'sos_triggered' ? 'bg-red-100 text-red-700' :
                displayAlert.status === 'safety_confirmed' ? 'bg-green-100 text-green-700' :
                'bg-orange-100 text-orange-700'
              }`}>
                {displayAlert.status === 'sos_triggered' && <Siren className="w-3 h-3" />}
                {displayAlert.status === 'safety_confirmed' && <Shield className="w-3 h-3" />}
                {(displayAlert.status === 'demo_alert_sent' || displayAlert.status === 'no_response') && <AlertTriangle className="w-3 h-3" />}
                {displayAlert.status.replace(/_/g, ' ')}
              </span>
              {displayAlert.demo_only && (
                <span className="badge bg-amber-100 text-amber-700 text-xs">Demo Only</span>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="card p-12 text-center">
          <Bell className="w-12 h-12 text-navy-200 mx-auto mb-3" />
          <h3 className="font-semibold text-navy-700 mb-1">No alerts to display</h3>
          <p className="text-sm text-navy-400">
            When a safety alert is triggered during a journey, this view will show what your trusted contacts would see.
          </p>
        </div>
      )}

      {/* Alert history selector */}
      {relevantAlerts.length > 0 && (
        <div className="card p-5">
          <h3 className="font-semibold text-navy-900 text-sm mb-3">Select an alert to preview:</h3>
          <div className="space-y-2">
            {relevantAlerts.map((a) => (
              <button
                key={a.id}
                onClick={() => setSelectedAlert(a)}
                className={`w-full flex items-center gap-3 rounded-xl border-2 p-3 text-left transition-all ${
                  displayAlert?.id === a.id ? 'border-teal-500 bg-teal-50' : 'border-navy-100 hover:border-navy-200'
                }`}
              >
                <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                  a.status === 'sos_triggered' ? 'bg-red-500' :
                  a.status === 'safety_confirmed' ? 'bg-green-500' :
                  'bg-orange-500'
                }`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-navy-800 truncate">{a.alert_type}</p>
                  <p className="text-xs text-navy-400">{new Date(a.created_at).toLocaleString()}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Contact info card */}
      {selectedContact && (
        <div className="card p-5">
          <h3 className="font-semibold text-navy-900 text-sm mb-3">Contact Information (Demo)</h3>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-teal-50 flex items-center justify-center font-semibold text-teal-600">
              {selectedContact.name.charAt(0)}
            </div>
            <div>
              <p className="font-medium text-navy-900">{selectedContact.name}</p>
              <p className="text-xs text-navy-400">{selectedContact.relationship}</p>
            </div>
          </div>
          <div className="space-y-1.5 text-sm">
            {selectedContact.phone && (
              <div className="flex items-center gap-2 text-navy-600">
                <Phone className="w-3.5 h-3.5 text-navy-400" />
                {selectedContact.phone}
              </div>
            )}
            {selectedContact.email && (
              <div className="flex items-center gap-2 text-navy-600">
                <Mail className="w-3.5 h-3.5 text-navy-400" />
                {selectedContact.email}
              </div>
            )}
          </div>
          <div className="mt-3 pt-3 border-t border-navy-50 flex items-center gap-2 flex-wrap">
            <span className="text-xs text-navy-400">Notification methods:</span>
            {selectedContact.notification_preferences.in_app && (
              <span className="badge bg-teal-50 text-teal-600 text-[10px]">In-app sim</span>
            )}
            {selectedContact.notification_preferences.sms && (
              <span className="badge bg-blue-50 text-blue-600 text-[10px]">SMS sim</span>
            )}
            {selectedContact.notification_preferences.email && (
              <span className="badge bg-purple-50 text-purple-600 text-[10px]">Email sim</span>
            )}
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <div className="rounded-xl bg-navy-900 text-white p-4">
        <p className="text-xs text-navy-200 leading-relaxed">
          SafeDrop is a prototype for journey safety assistance. It does not guarantee personal safety,
          detect danger with certainty, or replace local emergency services. In a real emergency,
          contact your local emergency number directly.
        </p>
      </div>
    </div>
  );
}
