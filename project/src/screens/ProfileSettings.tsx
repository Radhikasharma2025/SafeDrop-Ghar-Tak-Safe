import { useState, FormEvent, useEffect } from 'react';
import { UserCircle, ShieldCheck, Bell, Clock, Database, Trash2, AlertCircle, Check, Save } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { EmergencyPreferences, PrivacyPreferences } from '@/types';

export default function ProfileSettings() {
  const { profile, user, isDemo, refreshProfile, signOut } = useAuth();
  const [name, setName] = useState(profile?.name || '');
  const [mobile, setMobile] = useState(profile?.mobile || '');
  const [email, setEmail] = useState(user?.email || profile?.email || 'demo@example.com');
  const [alertTimeout, setAlertTimeout] = useState(profile?.emergency_preferences?.alert_timeout_seconds || 30);
  const [autoAlert, setAutoAlert] = useState(profile?.emergency_preferences?.auto_alert_on_no_response ?? true);
  const [shareLocation, setShareLocation] = useState(profile?.emergency_preferences?.share_location_with_contacts ?? true);
  const [locationConsent, setLocationConsent] = useState(profile?.privacy_preferences?.location_consent ?? true);
  const [retentionDays, setRetentionDays] = useState(profile?.privacy_preferences?.data_retention_days || 7);
  const [approximateDemo, setApproximateDemo] = useState(profile?.privacy_preferences?.approximate_location_in_demo ?? true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.name);
      setMobile(profile.mobile);
      setAlertTimeout(profile.emergency_preferences?.alert_timeout_seconds || 30);
      setAutoAlert(profile.emergency_preferences?.auto_alert_on_no_response ?? true);
      setShareLocation(profile.emergency_preferences?.share_location_with_contacts ?? true);
      setLocationConsent(profile.privacy_preferences?.location_consent ?? true);
      setRetentionDays(profile.privacy_preferences?.data_retention_days || 7);
      setApproximateDemo(profile.privacy_preferences?.approximate_location_in_demo ?? true);
    }
  }, [profile]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    if (isDemo) {
      setSaved(true);
      setSaving(false);
      setTimeout(() => setSaved(false), 2000);
      return;
    }

    if (!user) return;

    try {
      const emergencyPrefs: EmergencyPreferences = {
        alert_timeout_seconds: alertTimeout,
        auto_alert_on_no_response: autoAlert,
        share_location_with_contacts: shareLocation,
      };
      const privacyPrefs: PrivacyPreferences = {
        location_consent: locationConsent,
        data_retention_days: retentionDays,
        approximate_location_in_demo: approximateDemo,
      };

      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          name,
          mobile,
          emergency_preferences: emergencyPrefs,
          privacy_preferences: privacyPrefs,
        })
        .eq('id', user.id);

      if (updateError) throw new Error(updateError.message);
      await refreshProfile();
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteData = async () => {
    if (isDemo) {
      setShowDeleteConfirm(false);
      signOut();
      return;
    }
    if (!user) return;
    try {
      await supabase.from('alerts').delete().eq('user_id', user.id);
      await supabase.from('journey_events').delete().eq('user_id', user.id);
      await supabase.from('journeys').delete().eq('user_id', user.id);
      await supabase.from('trusted_contacts').delete().eq('user_id', user.id);
      setShowDeleteConfirm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete data.');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 flex items-center gap-2">
          <UserCircle className="w-6 h-6 text-teal-600" />
          Profile & Privacy Settings
        </h1>
        <p className="text-sm text-navy-500 mt-1">Manage your personal information and privacy preferences.</p>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5">
        {/* Personal info */}
        <div className="card p-5 space-y-4">
          <h3 className="font-semibold text-navy-900 text-sm">Personal Information</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="label-text" htmlFor="p-name">Full Name</label>
              <input
                id="p-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text" htmlFor="p-mobile">Mobile Number</label>
              <input
                id="p-mobile"
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="input-field"
              />
            </div>
          </div>
          <div>
            <label className="label-text" htmlFor="p-email">Email</label>
            <input
              id="p-email"
              type="email"
              value={email}
              disabled
              className="input-field opacity-60 cursor-not-allowed"
            />
            <p className="text-xs text-navy-400 mt-1">Email cannot be changed after registration.</p>
          </div>
        </div>

        {/* Emergency preferences */}
        <div className="card p-5 space-y-4">
          <h3 className="font-semibold text-navy-900 text-sm flex items-center gap-2">
            <Bell className="w-4 h-4 text-teal-600" />
            Emergency Preferences
          </h3>
          <div>
            <label className="label-text" htmlFor="timeout">Alert Timeout (seconds)</label>
            <div className="flex items-center gap-3">
              <input
                id="timeout"
                type="range"
                min="10"
                max="120"
                step="5"
                value={alertTimeout}
                onChange={(e) => setAlertTimeout(parseInt(e.target.value))}
                className="flex-1 accent-teal-600"
              />
              <span className="text-sm font-semibold text-navy-700 w-16 text-right">{alertTimeout}s</span>
            </div>
            <p className="text-xs text-navy-400 mt-1">Time to wait for your response before sending an auto-alert.</p>
          </div>

          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={autoAlert}
              onChange={(e) => setAutoAlert(e.target.checked)}
              className="w-4 h-4 rounded border-navy-300 text-teal-600 focus:ring-teal-500 mt-0.5"
            />
            <div>
              <span className="text-sm font-medium text-navy-700">Auto-alert on no response</span>
              <p className="text-xs text-navy-400">Send a simulated alert to trusted contacts if you don't respond to a safety check.</p>
            </div>
          </label>

          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={shareLocation}
              onChange={(e) => setShareLocation(e.target.checked)}
              className="w-4 h-4 rounded border-navy-300 text-teal-600 focus:ring-teal-500 mt-0.5"
            />
            <div>
              <span className="text-sm font-medium text-navy-700">Share location with contacts during alerts</span>
              <p className="text-xs text-navy-400">Allow your current or last available location to be included in alerts.</p>
            </div>
          </label>
        </div>

        {/* Privacy preferences */}
        <div className="card p-5 space-y-4">
          <h3 className="font-semibold text-navy-900 text-sm flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-teal-600" />
            Privacy & Consent
          </h3>

          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={locationConsent}
              onChange={(e) => setLocationConsent(e.target.checked)}
              className="w-4 h-4 rounded border-navy-300 text-teal-600 focus:ring-teal-500 mt-0.5"
            />
            <div>
              <span className="text-sm font-medium text-navy-700">Location-sharing consent</span>
              <p className="text-xs text-navy-400">Allow SafeDrop to access your location only during an active journey.</p>
            </div>
          </label>

          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={approximateDemo}
              onChange={(e) => setApproximateDemo(e.target.checked)}
              className="w-4 h-4 rounded border-navy-300 text-teal-600 focus:ring-teal-500 mt-0.5"
            />
            <div>
              <span className="text-sm font-medium text-navy-700">Approximate location in demo mode</span>
              <p className="text-xs text-navy-400">Mask precise location coordinates when sharing in demo mode.</p>
            </div>
          </label>

          <div>
            <label className="label-text flex items-center gap-2" htmlFor="retention">
              <Clock className="w-4 h-4 text-navy-400" />
              Data Retention (days)
            </label>
            <select
              id="retention"
              value={retentionDays}
              onChange={(e) => setRetentionDays(parseInt(e.target.value))}
              className="input-field"
            >
              <option value={1}>1 day</option>
              <option value={3}>3 days</option>
              <option value={7}>7 days</option>
              <option value={14}>14 days</option>
              <option value={30}>30 days</option>
            </select>
            <p className="text-xs text-navy-400 mt-1">Journey data older than this will be eligible for deletion.</p>
          </div>
        </div>

        {/* Privacy explanation */}
        <div className="card p-5 bg-teal-50 border-teal-100">
          <h3 className="font-semibold text-teal-800 text-sm mb-3">How Your Privacy Is Protected</h3>
          <ul className="space-y-2 text-sm text-teal-700">
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 mt-0.5 flex-shrink-0" />
              Location is monitored only during an active journey
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 mt-0.5 flex-shrink-0" />
              Monitoring stops after journey completion
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 mt-0.5 flex-shrink-0" />
              You control who receives safety information
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 mt-0.5 flex-shrink-0" />
              No background tracking — ever
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 mt-0.5 flex-shrink-0" />
              Demo data should not be treated as real emergency data
            </li>
          </ul>
        </div>

        {/* Save button */}
        <button type="submit" disabled={saving} className="btn-primary w-full">
          {saving ? 'Saving...' : saved ? <><Check className="w-4 h-4" /> Saved</> : <><Save className="w-4 h-4" /> Save Settings</>}
        </button>
      </form>

      {/* Data management */}
      <div className="card p-5 space-y-4 border-red-100">
        <h3 className="font-semibold text-navy-900 text-sm flex items-center gap-2">
          <Database className="w-4 h-4 text-red-500" />
          Data Management
        </h3>
        <p className="text-sm text-navy-500">
          Delete all your journey data, alerts, and trusted contacts. This action cannot be undone.
        </p>
        <button onClick={() => setShowDeleteConfirm(true)} className="btn-danger w-full sm:w-auto">
          <Trash2 className="w-4 h-4" />
          Delete My Data
        </button>
      </div>

      {/* Delete confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 animate-slide-up">
            <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mb-4 mx-auto">
              <Trash2 className="w-6 h-6 text-red-500" />
            </div>
            <h3 className="font-bold text-navy-900 text-center mb-2">Delete all your data?</h3>
            <p className="text-sm text-navy-500 text-center mb-5">
              This will permanently delete your journeys, alerts, and trusted contacts. This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setShowDeleteConfirm(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleDeleteData} className="btn-danger flex-1">Delete Everything</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
