import { useState, FormEvent, useEffect } from 'react';
import { MapPin, Navigation, Clock, Users, ShieldCheck, Check, AlertCircle, Crosshair, Car, Bike, Footprints, Bus } from 'lucide-react';
import { useContacts, useJourneys } from '@/hooks/useData';
import { useAuth } from '@/context/AuthContext';
import { TravelMode, Journey } from '@/types';
import { DEMO_START, DEMO_DEST, TRAVEL_MODE_LABELS } from '@/lib/demoData';
import { ScreenName } from '@/components/AppShell';

interface StartJourneyProps {
  onJourneyStarted: (journey: Journey) => void;
  onNavigate: (screen: ScreenName) => void;
}

const travelModes: { mode: TravelMode; label: string; icon: typeof Car }[] = [
  { mode: 'walking', label: 'Walking', icon: Footprints },
  { mode: 'bicycle', label: 'Bicycle', icon: Bike },
  { mode: 'car', label: 'Car', icon: Car },
  { mode: 'public_transport', label: 'Public Transport', icon: Bus },
];

export default function StartJourney({ onJourneyStarted, onNavigate }: StartJourneyProps) {
  const { profile, isDemo } = useAuth();
  const { contacts } = useContacts();
  const { addJourney, journeys } = useJourneys();

  const [startLocation, setStartLocation] = useState('');
  const [destination, setDestination] = useState('');
  const [travelMode, setTravelMode] = useState<TravelMode>('walking');
  const [expectedDuration, setExpectedDuration] = useState(30);
  const [selectedContacts, setSelectedContacts] = useState<string[]>([]);
  const [locationConsent, setLocationConsent] = useState(false);
  const [emergencyAlertPref, setEmergencyAlertPref] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showConsent, setShowConsent] = useState(false);
  const [usingGeolocation, setUsingGeolocation] = useState(false);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [startCoords, setStartCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [destCoords, setDestCoords] = useState<{ lat: number; lng: number } | null>(null);

  const activeJourney = journeys.find((j) => j.status === 'active' || j.status === 'paused');

  useEffect(() => {
    if (isDemo && !startLocation) {
      setStartLocation(DEMO_START.label);
      setDestination(DEMO_DEST.label);
      setStartCoords({ lat: DEMO_START.lat, lng: DEMO_START.lng });
      setDestCoords({ lat: DEMO_DEST.lat, lng: DEMO_DEST.lng });
    }
  }, [isDemo, startLocation]);

  const handleGeolocation = () => {
    setUsingGeolocation(true);
    setGeoStatus(null);
    if (!navigator.geolocation) {
      setGeoStatus('Geolocation is not supported by your browser. Using demo location instead.');
      setStartLocation(DEMO_START.label);
      setStartCoords({ lat: DEMO_START.lat, lng: DEMO_START.lng });
      setUsingGeolocation(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setStartCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setStartLocation(`Current Location (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`);
        setGeoStatus('Location detected successfully.');
        setUsingGeolocation(false);
      },
      () => {
        setGeoStatus('Location permission denied. Using demo starting location instead.');
        setStartLocation(DEMO_START.label);
        setStartCoords({ lat: DEMO_START.lat, lng: DEMO_START.lng });
        setUsingGeolocation(false);
      },
      { timeout: 10000 }
    );
  };

  const toggleContact = (id: string) => {
    setSelectedContacts((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!startLocation.trim()) return setError('Please enter a starting location.');
    if (!destination.trim()) return setError('Please enter a destination.');
    if (!locationConsent) return setError('Please provide location-sharing consent to start a safe journey.');
    if (selectedContacts.length === 0) return setError('Select at least one trusted contact to notify in case of emergency.');

    setShowConsent(true);
  };

  const confirmStart = async () => {
    setLoading(true);
    setError(null);
    try {
      const newJourney = await addJourney({
        start_location: startLocation,
        destination,
        start_lat: startCoords?.lat ?? null,
        start_lng: startCoords?.lng ?? null,
        dest_lat: destCoords?.lat ?? DEMO_DEST.lat,
        dest_lng: destCoords?.lng ?? DEMO_DEST.lng,
        travel_mode: travelMode,
        expected_duration_min: expectedDuration,
        status: 'active',
        consent_given: true,
        demo_mode: isDemo,
        completed_at: null,
        selected_contact_ids: selectedContacts,
      });
      setShowConsent(false);
      if (newJourney) {
        onJourneyStarted(newJourney as Journey);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start journey.');
    } finally {
      setLoading(false);
    }
  };

  if (activeJourney) {
    return (
      <div className="space-y-6 animate-fade-in">
        <h1 className="text-2xl font-bold text-navy-900">Start Safe Journey</h1>
        <div className="card p-8 text-center">
          <div className="w-14 h-14 rounded-full bg-orange-50 flex items-center justify-center mx-auto mb-4">
            <Navigation className="w-7 h-7 text-orange-500" />
          </div>
          <h3 className="font-semibold text-navy-900 mb-2">A journey is already active</h3>
          <p className="text-sm text-navy-500 mb-4">
            You have an active journey to {activeJourney.destination}. Complete it before starting a new one.
          </p>
          <button onClick={() => onNavigate('active_journey')} className="btn-primary">
            View Active Journey
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 flex items-center gap-2">
          <MapPin className="w-6 h-6 text-teal-600" />
          Start Safe Journey
        </h1>
        <p className="text-sm text-navy-500 mt-1">Your journey starts only when you choose to start it.</p>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Starting location */}
        <div className="card p-5 space-y-4">
          <h3 className="font-semibold text-navy-900 text-sm flex items-center gap-2">
            <MapPin className="w-4 h-4 text-teal-600" />
            Starting Location
          </h3>
          <div>
            <label className="label-text" htmlFor="start">Where are you starting from?</label>
            <input
              id="start"
              type="text"
              value={startLocation}
              onChange={(e) => setStartLocation(e.target.value)}
              className="input-field"
              placeholder="Enter your starting point"
            />
          </div>
          <button type="button" onClick={handleGeolocation} disabled={usingGeolocation} className="btn-secondary !py-2 text-sm">
            <Crosshair className="w-4 h-4" />
            {usingGeolocation ? 'Detecting...' : 'Use My Current Location'}
          </button>
          {geoStatus && (
            <p className="text-xs text-navy-500 flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-teal-600" />
              {geoStatus}
            </p>
          )}
          {isDemo && (
            <p className="text-xs text-amber-600 bg-amber-50 rounded-lg px-3 py-2">
              Demo mode: a sample starting location in New Delhi is pre-filled.
            </p>
          )}
        </div>

        {/* Destination */}
        <div className="card p-5 space-y-4">
          <h3 className="font-semibold text-navy-900 text-sm flex items-center gap-2">
            <Navigation className="w-4 h-4 text-teal-600" />
            Destination
          </h3>
          <div>
            <label className="label-text" htmlFor="dest">Where are you going?</label>
            <input
              id="dest"
              type="text"
              value={destination}
              onChange={(e) => {
                setDestination(e.target.value);
                if (!destCoords) setDestCoords({ lat: DEMO_DEST.lat, lng: DEMO_DEST.lng });
              }}
              className="input-field"
              placeholder="Enter your destination"
            />
          </div>
        </div>

        {/* Travel mode */}
        <div className="card p-5 space-y-4">
          <h3 className="font-semibold text-navy-900 text-sm">Travel Mode</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {travelModes.map((tm) => {
              const Icon = tm.icon;
              const active = travelMode === tm.mode;
              return (
                <button
                  key={tm.mode}
                  type="button"
                  onClick={() => setTravelMode(tm.mode)}
                  className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all ${
                    active
                      ? 'border-teal-500 bg-teal-50 text-teal-700'
                      : 'border-navy-100 bg-white text-navy-500 hover:border-navy-200'
                  }`}
                >
                  <Icon className="w-6 h-6" />
                  <span className="text-xs font-medium">{tm.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Expected duration */}
        <div className="card p-5 space-y-4">
          <h3 className="font-semibold text-navy-900 text-sm flex items-center gap-2">
            <Clock className="w-4 h-4 text-teal-600" />
            Expected Journey Duration
          </h3>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min="5"
              max="120"
              step="5"
              value={expectedDuration}
              onChange={(e) => setExpectedDuration(parseInt(e.target.value))}
              className="flex-1 accent-teal-600"
            />
            <span className="text-sm font-semibold text-navy-700 w-20 text-right">
              {expectedDuration} min
            </span>
          </div>
        </div>

        {/* Trusted contacts selection */}
        <div className="card p-5 space-y-4">
          <h3 className="font-semibold text-navy-900 text-sm flex items-center gap-2">
            <Users className="w-4 h-4 text-teal-600" />
            Select Trusted Contacts to Notify
          </h3>
          {contacts.length === 0 ? (
            <p className="text-sm text-navy-400 py-2">
              No trusted contacts added yet. Add contacts before starting a journey.
            </p>
          ) : (
            <div className="space-y-2">
              {contacts.map((c) => {
                const selected = selectedContacts.includes(c.id);
                return (
                  <label
                    key={c.id}
                    className={`flex items-center gap-3 rounded-xl border-2 p-3 cursor-pointer transition-all ${
                      selected ? 'border-teal-500 bg-teal-50' : 'border-navy-100 hover:border-navy-200'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleContact(c.id)}
                      className="w-4 h-4 rounded border-navy-300 text-teal-600 focus:ring-teal-500"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-navy-800">{c.name}</p>
                      <p className="text-xs text-navy-400">{c.relationship}</p>
                    </div>
                    {c.can_receive_location && (
                      <span className="text-[10px] text-teal-600 font-medium">Location</span>
                    )}
                  </label>
                );
              })}
            </div>
          )}
        </div>

        {/* Consent + preferences */}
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
            <span className="text-sm text-navy-700 leading-relaxed">
              I consent to sharing my journey information (including location) with my selected trusted contacts
              according to my privacy settings. Location is monitored only during this active journey.
            </span>
          </label>
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={emergencyAlertPref}
              onChange={(e) => setEmergencyAlertPref(e.target.checked)}
              className="w-4 h-4 rounded border-navy-300 text-teal-600 focus:ring-teal-500 mt-0.5"
            />
            <span className="text-sm text-navy-700 leading-relaxed">
              Allow simulated emergency alerts to be sent to trusted contacts if I need help or cannot respond.
            </span>
          </label>
        </div>

        <button type="submit" className="btn-primary w-full !py-3.5 text-base">
          <ShieldCheck className="w-5 h-5" />
          Start Safe Journey
        </button>
      </form>

      {/* Consent confirmation modal */}
      {showConsent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 animate-slide-up">
            <div className="w-14 h-14 rounded-full bg-teal-50 flex items-center justify-center mb-4 mx-auto">
              <ShieldCheck className="w-7 h-7 text-teal-600" />
            </div>
            <h3 className="font-bold text-navy-900 text-center mb-3">Confirm Journey Start</h3>
            <div className="rounded-xl bg-navy-50 p-4 mb-4 text-sm text-navy-600 leading-relaxed">
              By starting this journey, you agree to share journey information according to your selected privacy settings.
              <br /><br />
              <strong>From:</strong> {startLocation}<br />
              <strong>To:</strong> {destination}<br />
              <strong>Mode:</strong> {TRAVEL_MODE_LABELS[travelMode]}<br />
              <strong>Contacts:</strong> {selectedContacts.length} selected
            </div>
            <p className="text-xs text-navy-400 text-center mb-5">
              Monitoring will stop automatically when you complete the journey.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setShowConsent(false)} className="btn-secondary flex-1">
                Cancel
              </button>
              <button onClick={confirmStart} disabled={loading} className="btn-primary flex-1">
                {loading ? 'Starting...' : 'Start Journey'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
