import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Route, MapPin, Clock, Navigation, Pause, Play, CheckCircle,
  AlertTriangle, Shield, HelpCircle, Siren, X, Eye, Activity,
  Phone, Mail, Bell, Timer, ChevronRight, AlertCircle, Ban
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useContacts, useJourneys, useAlerts, useJourneyEvents } from '@/hooks/useData';
import { Journey, AnomalyType, AlertStatus, TrustedContact } from '@/types';
import { ScreenName } from '@/components/AppShell';
import MapView from '@/components/MapView';
import {
  ANOMALIES, generateSimulatedRoute, generateDeviatedRoute,
  TRAVEL_MODE_LABELS, DEMO_START, DEMO_DEST,
} from '@/lib/demoData';

interface ActiveJourneyProps {
  journey: Journey;
  onNavigate: (screen: ScreenName) => void;
  onJourneyCompleted: () => void;
  onSOS: () => void;
}

type SafetyResponseType = 'safe' | 'need_help' | 'sos' | null;

export default function ActiveJourney({ journey, onNavigate, onJourneyCompleted, onSOS }: ActiveJourneyProps) {
  const { profile, isDemo } = useAuth();
  const { contacts } = useContacts();
  const { updateJourney } = useJourneys();
  const { addAlert } = useAlerts();
  const { events, addEvent } = useJourneyEvents(journey.id);

  const [isPaused, setIsPaused] = useState(journey.status === 'paused');
  const [progress, setProgress] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [currentPos, setCurrentPos] = useState<{ lat: number; lng: number } | null>(null);
  const [isDeviated, setIsDeviated] = useState(false);
  const [deviationIndex, setDeviationIndex] = useState(0);
  const [showSafetyCheck, setShowSafetyCheck] = useState(false);
  const [activeAnomaly, setActiveAnomaly] = useState<AnomalyType | null>(null);
  const [riskScore, setRiskScore] = useState(0);
  const [safetyResponse, setSafetyResponse] = useState<SafetyResponseType>(null);
  const [showCompleteConfirm, setShowCompleteConfirm] = useState(false);
  const [showNeedHelpConfirm, setShowNeedHelpConfirm] = useState(false);
  const [showSOSConfirm, setShowSOSConfirm] = useState(false);
  const [showAlertResult, setShowAlertResult] = useState<AlertStatus | null>(null);
  const [countdown, setCountdown] = useState(profile?.emergency_preferences?.alert_timeout_seconds || 30);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startCoords = {
    lat: journey.start_lat ?? DEMO_START.lat,
    lng: journey.start_lng ?? DEMO_START.lng,
    label: journey.start_location,
  };
  const destCoords = {
    lat: journey.dest_lat ?? DEMO_DEST.lat,
    lng: journey.dest_lng ?? DEMO_DEST.lng,
    label: journey.destination,
  };

  const totalSteps = 100;
  const routePoints = useRef(generateSimulatedRoute(startCoords, destCoords, totalSteps)).current;
  const deviatedRoutePoints = useRef(
    generateDeviatedRoute(startCoords, destCoords, totalSteps, 60)
  ).current;

  const selectedContacts = contacts.filter((c) => journey.selected_contact_ids.includes(c.id));
  const contactsWLocation = selectedContacts.filter((c) => c.can_receive_location);

  // Simulate movement
  useEffect(() => {
    if (isPaused || showSafetyCheck) return;

    intervalRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= totalSteps) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          return totalSteps;
        }
        const next = prev + 1;
        const points = isDeviated ? deviatedRoutePoints : routePoints;
        if (points[next]) {
          setCurrentPos({ lat: points[next].lat, lng: points[next].lng });
        }
        return next;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPaused, showSafetyCheck, isDeviated, routePoints, deviatedRoutePoints]);

  // Elapsed timer
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [isPaused]);

  // Initialize event for journey start
  useEffect(() => {
    addEvent({
      event_type: 'journey_start',
      location: journey.start_location,
      description: 'Safe journey started with monitoring active.',
      risk_score: 0,
      resolved: true,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Countdown timer for safety check
  useEffect(() => {
    if (!showSafetyCheck || safetyResponse !== null) return;

    countdownRef.current = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          if (countdownRef.current) clearInterval(countdownRef.current);
          handleNoResponse();
          return 0;
        }
        return c - 1;
      });
    }, 1000);

    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showSafetyCheck, safetyResponse]);

  const simulateAnomaly = (type: AnomalyType) => {
    if (isPaused) return;
    const anomaly = ANOMALIES[type];
    setActiveAnomaly(type);
    setRiskScore((prev) => prev + anomaly.riskScore);
    setIsDeviated(type === 'route_deviation');
    if (type === 'route_deviation') setDeviationIndex(60);
    setShowSafetyCheck(true);
    setSafetyResponse(null);
    setCountdown(profile?.emergency_preferences?.alert_timeout_seconds || 30);

    addEvent({
      event_type: 'anomaly_detected',
      location: currentPos ? `${currentPos.lat.toFixed(4)}, ${currentPos.lng.toFixed(4)}` : null,
      description: `${anomaly.label} detected (demo). ${anomaly.description}`,
      risk_score: anomaly.riskScore,
      resolved: false,
    });
  };

  const createSimulatedAlert = useCallback(
    async (alertType: string, status: AlertStatus) => {
      const recipients = selectedContacts.map((c) => ({
        name: c.name,
        relationship: c.relationship,
        method: c.notification_preferences.in_app
          ? 'in_app'
          : c.notification_preferences.sms
          ? 'sms_sim'
          : 'email_sim',
      }));

      const locationShared = {
        lat: currentPos?.lat,
        lng: currentPos?.lng,
        label: currentPos
          ? `${currentPos.lat.toFixed(4)}, ${currentPos.lng.toFixed(4)}`
          : 'Last available location',
        is_approximate: isDemo && profile?.privacy_preferences?.approximate_location_in_demo,
      };

      await addAlert({
        journey_id: journey.id,
        alert_type: alertType,
        recipients,
        location_shared: locationShared,
        status,
        demo_only: true,
      });

      setShowAlertResult(status);
    },
    [selectedContacts, currentPos, isDemo, profile, journey.id, addAlert]
  );

  const handleSafe = async () => {
    setSafetyResponse('safe');
    setShowSafetyCheck(false);
    setActiveAnomaly(null);
    setIsDeviated(false);
    setShowAlertResult('safety_confirmed');

    await addEvent({
      event_type: 'safety_confirmed',
      location: currentPos ? `${currentPos.lat.toFixed(4)}, ${currentPos.lng.toFixed(4)}` : null,
      description: 'User confirmed safety. Journey continues.',
      risk_score: 0,
      resolved: true,
    });
  };

  const handleNeedHelp = async () => {
    setSafetyResponse('need_help');
    setShowSafetyCheck(false);
    setShowNeedHelpConfirm(false);
    await createSimulatedAlert('Need Help – Safety Alert', 'demo_alert_sent');

    await addEvent({
      event_type: 'need_help',
      location: currentPos ? `${currentPos.lat.toFixed(4)}, ${currentPos.lng.toFixed(4)}` : null,
      description: 'User requested help. Simulated alert sent to trusted contacts.',
      risk_score: riskScore,
      resolved: true,
    });
  };

  const handleSOS = async () => {
    setSafetyResponse('sos');
    setShowSafetyCheck(false);
    setShowSOSConfirm(false);
    await createSimulatedAlert('SOS – Emergency Alert', 'sos_triggered');

    await addEvent({
      event_type: 'sos_triggered',
      location: currentPos ? `${currentPos.lat.toFixed(4)}, ${currentPos.lng.toFixed(4)}` : null,
      description: 'SOS triggered by user. Simulated emergency alert sent to trusted contacts.',
      risk_score: 100,
      resolved: true,
    });
  };

  const handleNoResponse = async () => {
    setSafetyResponse(null);
    setShowSafetyCheck(false);

    if (profile?.emergency_preferences?.auto_alert_on_no_response) {
      await createSimulatedAlert('No Response – Auto Alert', 'no_response');

      await addEvent({
        event_type: 'no_response',
        location: currentPos ? `${currentPos.lat.toFixed(4)}, ${currentPos.lng.toFixed(4)}` : null,
        description: 'No response received during safety check. Auto alert sent per emergency preferences.',
        risk_score: riskScore,
        resolved: true,
      });
    } else {
      setShowAlertResult('no_response');
    }
  };

  const handleComplete = async () => {
    setShowCompleteConfirm(false);
    await updateJourney(journey.id, {
      status: 'completed',
      completed_at: new Date().toISOString(),
    });

    await addAlert({
      journey_id: journey.id,
      alert_type: 'Journey Completed Safely',
      recipients: selectedContacts.map((c) => ({
        name: c.name,
        relationship: c.relationship,
        method: 'in_app',
      })),
      location_shared: {},
      status: 'journey_completed',
      demo_only: true,
    });

    await addEvent({
      event_type: 'journey_complete',
      location: journey.destination,
      description: 'Journey completed safely. Monitoring stopped.',
      risk_score: 0,
      resolved: true,
    });

    onJourneyCompleted();
  };

  const togglePause = async () => {
    const newPaused = !isPaused;
    setIsPaused(newPaused);
    await updateJourney(journey.id, { status: newPaused ? 'paused' : 'active' });
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const remainingMin = Math.max(0, Math.round((journey.expected_duration_min * (1 - progress / totalSteps))));
  const progressPercent = Math.round((progress / totalSteps) * 100);

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 flex items-center gap-2">
            <Route className="w-6 h-6 text-teal-600" />
            Active Journey
          </h1>
          <p className="text-sm text-navy-500 mt-0.5">
            {journey.start_location} → {journey.destination}
          </p>
        </div>
        <div className={`badge ${isPaused ? 'bg-orange-100 text-orange-700' : 'bg-teal-100 text-teal-700'} text-sm`}>
          <span className={`w-2 h-2 rounded-full ${isPaused ? 'bg-orange-500' : 'bg-teal-500 animate-soft-pulse'}`} />
          {isPaused ? 'Monitoring Paused' : 'Active Monitoring'}
        </div>
      </div>

      {/* Monitoring notice */}
      <div className="rounded-xl bg-teal-50 border border-teal-100 px-4 py-3 text-sm text-teal-800 flex items-center gap-2">
        <Activity className="w-4 h-4 flex-shrink-0" />
        SafeDrop is monitoring this voluntarily started journey for unusual patterns.
      </div>

      {/* Map */}
      <div className="card overflow-hidden h-[300px] sm:h-[400px] relative">
        <MapView
          start={startCoords}
          end={destCoords}
          currentPos={currentPos ?? undefined}
          routePoints={routePoints}
          deviatedRoutePoints={isDeviated ? deviatedRoutePoints : undefined}
          isDeviated={isDeviated}
          className="h-full w-full"
        />
        {isDeviated && (
          <div className="absolute top-3 left-3 z-[1000] rounded-lg bg-orange-500 text-white px-3 py-1.5 text-xs font-semibold shadow-lg flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" />
            Route Deviation (Demo)
          </div>
        )}
      </div>

      {/* Journey stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-4 h-4 text-navy-400" />
            <span className="text-xs text-navy-400 font-medium">Elapsed</span>
          </div>
          <p className="text-lg font-bold text-navy-900">{formatTime(elapsedSec)}</p>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-1">
            <Timer className="w-4 h-4 text-navy-400" />
            <span className="text-xs text-navy-400 font-medium">Remaining</span>
          </div>
          <p className="text-lg font-bold text-navy-900">~{remainingMin} min</p>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-1">
            <Navigation className="w-4 h-4 text-navy-400" />
            <span className="text-xs text-navy-400 font-medium">Mode</span>
          </div>
          <p className="text-lg font-bold text-navy-900">{TRAVEL_MODE_LABELS[journey.travel_mode]}</p>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-1">
            <Activity className="w-4 h-4 text-navy-400" />
            <span className="text-xs text-navy-400 font-medium">Progress</span>
          </div>
          <p className="text-lg font-bold text-navy-900">{progressPercent}%</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-navy-500">Journey Progress</span>
          <span className="text-xs text-navy-400">{progressPercent}%</span>
        </div>
        <div className="h-2 rounded-full bg-navy-100 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-1000 ${isDeviated ? 'bg-orange-500' : 'bg-teal-500'}`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Risk indicator (demo) */}
      {riskScore > 0 && (
        <div className="card p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-navy-500 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              Demo Risk Indicator
            </span>
            <span className={`text-sm font-bold ${
              riskScore >= 60 ? 'text-red-600' : riskScore >= 30 ? 'text-orange-600' : 'text-teal-600'
            }`}>
              {riskScore}
            </span>
          </div>
          <div className="h-2 rounded-full bg-navy-100 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                riskScore >= 60 ? 'bg-red-500' : riskScore >= 30 ? 'bg-orange-500' : 'bg-teal-500'
              }`}
              style={{ width: `${Math.min(100, riskScore)}%` }}
            />
          </div>
          <p className="text-[10px] text-navy-400 mt-1.5">This is a demo risk indicator, not a guaranteed prediction of danger.</p>
        </div>
      )}

      {/* Simulation controls */}
      <div className="card p-5">
        <h3 className="font-semibold text-navy-900 text-sm mb-1">Simulate Anomaly (Demo)</h3>
        <p className="text-xs text-navy-400 mb-3">Trigger a simulated unusual pattern to test the safety check workflow.</p>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(ANOMALIES) as AnomalyType[]).map((type) => {
            const anomaly = ANOMALIES[type];
            return (
              <button
                key={type}
                onClick={() => simulateAnomaly(type)}
                disabled={isPaused || showSafetyCheck}
                className="rounded-xl border border-orange-200 bg-orange-50 px-3 py-2.5 text-sm font-medium text-orange-700 hover:bg-orange-100 transition-colors disabled:opacity-50 text-left"
              >
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  <div>
                    <div>{anomaly.label}</div>
                    <div className="text-[10px] text-orange-500">+{anomaly.riskScore} risk</div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Safety response buttons */}
      <div className="card p-5">
        <h3 className="font-semibold text-navy-900 text-sm mb-3">Quick Safety Response</h3>
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={handleSafe}
            className="rounded-xl bg-green-600 text-white py-3.5 font-semibold text-sm hover:bg-green-700 transition-colors flex flex-col items-center gap-1"
          >
            <Shield className="w-5 h-5" />
            I'm Safe
          </button>
          <button
            onClick={() => setShowNeedHelpConfirm(true)}
            className="rounded-xl bg-orange-500 text-white py-3.5 font-semibold text-sm hover:bg-orange-600 transition-colors flex flex-col items-center gap-1"
          >
            <HelpCircle className="w-5 h-5" />
            Need Help
          </button>
          <button
            onClick={() => setShowSOSConfirm(true)}
            className="rounded-xl bg-red-600 text-white py-3.5 font-semibold text-sm hover:bg-red-700 transition-colors flex flex-col items-center gap-1"
          >
            <Siren className="w-5 h-5" />
            SOS
          </button>
        </div>
      </div>

      {/* Selected contacts */}
      <div className="card p-5">
        <h3 className="font-semibold text-navy-900 text-sm mb-3">Trusted Contacts Notified</h3>
        {selectedContacts.length === 0 ? (
          <p className="text-sm text-navy-400">No contacts selected for this journey.</p>
        ) : (
          <div className="space-y-2">
            {selectedContacts.map((c) => (
              <div key={c.id} className="flex items-center gap-3 py-2">
                <div className="w-8 h-8 rounded-full bg-teal-50 flex items-center justify-center text-xs font-semibold text-teal-600">
                  {c.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-navy-800">{c.name}</p>
                  <p className="text-xs text-navy-400">{c.relationship}</p>
                </div>
                {c.can_receive_location && (
                  <span className="badge bg-teal-50 text-teal-600 text-[10px]">
                    <MapPin className="w-3 h-3" />
                    Location
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Journey timeline */}
      {events.length > 0 && (
        <div className="card p-5">
          <h3 className="font-semibold text-navy-900 text-sm mb-3">Journey Timeline</h3>
          <div className="space-y-3">
            {events.map((evt, i) => (
              <div key={evt.id} className="flex items-start gap-3">
                <div className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${
                  evt.event_type === 'sos_triggered' ? 'bg-red-500' :
                  evt.event_type === 'anomaly_detected' ? 'bg-orange-500' :
                  evt.event_type === 'safety_confirmed' || evt.event_type === 'journey_complete' ? 'bg-green-500' :
                  evt.event_type === 'need_help' || evt.event_type === 'no_response' ? 'bg-orange-500' :
                  'bg-teal-500'
                }`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-navy-700">{evt.description}</p>
                  <p className="text-xs text-navy-400 mt-0.5">
                    {new Date(evt.timestamp).toLocaleTimeString()}
                    {evt.risk_score > 0 && ` · Risk +${evt.risk_score}`}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button onClick={togglePause} className="btn-secondary flex-1">
          {isPaused ? <><Play className="w-4 h-4" /> Resume Monitoring</> : <><Pause className="w-4 h-4" /> Pause Demo Monitoring</>}
        </button>
        <button onClick={() => setShowCompleteConfirm(true)} className="btn-primary flex-1">
          <CheckCircle className="w-4 h-4" />
          Complete Journey
        </button>
      </div>

      {/* Safety Check Modal */}
      {showSafetyCheck && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/70 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 animate-slide-up">
            <div className="text-center mb-5">
              <div className="w-16 h-16 rounded-full bg-orange-50 flex items-center justify-center mx-auto mb-4 animate-soft-pulse">
                <AlertTriangle className="w-8 h-8 text-orange-500" />
              </div>
              <h2 className="text-xl font-bold text-navy-900 mb-2">Are you safe?</h2>
              <p className="text-sm text-navy-500 leading-relaxed">
                {activeAnomaly ? ANOMALIES[activeAnomaly].description : 'Your journey is taking an unusual pattern.'}
              </p>
              <p className="text-xs text-navy-400 mt-2">
                This is a prototype simulation, not a real AI safety decision.
              </p>
            </div>

            {/* Countdown */}
            <div className="text-center mb-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-navy-50 px-4 py-2">
                <Timer className="w-4 h-4 text-navy-400" />
                <span className="text-sm font-semibold text-navy-700">
                  Auto-alert in {countdown}s
                </span>
              </div>
            </div>

            {/* Response buttons */}
            {safetyResponse === null ? (
              <div className="space-y-2.5">
                <button
                  onClick={handleSafe}
                  className="w-full rounded-xl bg-green-600 text-white py-4 font-semibold hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Shield className="w-5 h-5" />
                  I'm Safe
                </button>
                <button
                  onClick={() => setShowNeedHelpConfirm(true)}
                  className="w-full rounded-xl bg-orange-500 text-white py-4 font-semibold hover:bg-orange-600 transition-colors flex items-center justify-center gap-2"
                >
                  <HelpCircle className="w-5 h-5" />
                  Need Help
                </button>
                <button
                  onClick={() => setShowSOSConfirm(true)}
                  className="w-full rounded-xl bg-red-600 text-white py-4 font-semibold hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Siren className="w-5 h-5" />
                  SOS
                </button>
              </div>
            ) : (
              <p className="text-center text-sm text-navy-500">Responding...</p>
            )}

            <button
              onClick={() => {
                setShowSafetyCheck(false);
                setActiveAnomaly(null);
                setIsDeviated(false);
                setSafetyResponse(null);
              }}
              className="w-full mt-3 text-xs text-navy-400 hover:text-navy-600 py-2"
            >
              Dismiss safety check
            </button>
          </div>
        </div>
      )}

      {/* Need Help confirmation */}
      {showNeedHelpConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-navy-900/70 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 animate-slide-up">
            <div className="w-14 h-14 rounded-full bg-orange-50 flex items-center justify-center mb-4 mx-auto">
              <HelpCircle className="w-7 h-7 text-orange-500" />
            </div>
            <h3 className="font-bold text-navy-900 text-center mb-2">Send Help Alert?</h3>
            <p className="text-sm text-navy-500 text-center mb-4">
              A simulated alert will be sent to your selected trusted contacts with your current location.
            </p>

            <div className="rounded-xl bg-navy-50 p-3 mb-4 space-y-2">
              <p className="text-xs font-semibold text-navy-600">Information that will be shared:</p>
              <div className="text-xs text-navy-500 space-y-1">
                <p>• Your name: {profile?.name}</p>
                <p>• Alert type: Need Help</p>
                {contactsWLocation.length > 0 && (
                  <p>• Current location: {currentPos ? `${currentPos.lat.toFixed(4)}, ${currentPos.lng.toFixed(4)}` : 'Last available'}</p>
                )}
                <p>• Recipients: {selectedContacts.map((c) => c.name).join(', ')}</p>
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setShowNeedHelpConfirm(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleNeedHelp} className="flex-1 rounded-xl bg-orange-500 text-white py-3 font-semibold hover:bg-orange-600 transition-colors">
                Send Alert
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SOS confirmation */}
      {showSOSConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-navy-900/70 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 animate-slide-up">
            <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mb-4 mx-auto">
              <Siren className="w-7 h-7 text-red-500" />
            </div>
            <h3 className="font-bold text-navy-900 text-center mb-2">Trigger SOS?</h3>
            <p className="text-sm text-navy-500 text-center mb-4">
              A simulated emergency alert will be sent to all your trusted contacts with your current location.
            </p>

            <div className="rounded-xl bg-red-50 border border-red-100 p-3 mb-4">
              <p className="text-xs text-red-700 leading-relaxed flex items-start gap-2">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                In a real emergency, please also contact your local emergency services directly. SafeDrop does not dispatch emergency services.
              </p>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setShowSOSConfirm(false)} className="btn-secondary flex-1">
                <Ban className="w-4 h-4" />
                Cancel
              </button>
              <button onClick={handleSOS} className="flex-1 rounded-xl bg-red-600 text-white py-3 font-semibold hover:bg-red-700 transition-colors">
                Confirm SOS
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Alert result */}
      {showAlertResult && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-navy-900/70 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 animate-slide-up">
            <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-4 mx-auto ${
              showAlertResult === 'safety_confirmed' ? 'bg-green-50' :
              showAlertResult === 'journey_completed' ? 'bg-teal-50' :
              showAlertResult === 'sos_triggered' ? 'bg-red-50' :
              'bg-orange-50'
            }`}>
              {showAlertResult === 'safety_confirmed' ? <Shield className="w-7 h-7 text-green-600" /> :
               showAlertResult === 'journey_completed' ? <CheckCircle className="w-7 h-7 text-teal-600" /> :
               showAlertResult === 'sos_triggered' ? <Siren className="w-7 h-7 text-red-500" /> :
               <Bell className="w-7 h-7 text-orange-500" />}
            </div>

            <h3 className="font-bold text-navy-900 text-center mb-2">
              {showAlertResult === 'safety_confirmed' && 'Safety Confirmed'}
              {showAlertResult === 'demo_alert_sent' && 'Demo Alert Sent'}
              {showAlertResult === 'sos_triggered' && 'SOS Triggered'}
              {showAlertResult === 'no_response' && 'No Response – Demo Workflow'}
              {showAlertResult === 'journey_completed' && 'Journey Completed'}
            </h3>

            <p className="text-sm text-navy-500 text-center mb-4">
              {showAlertResult === 'safety_confirmed' && 'You confirmed you are safe. Journey continues.'}
              {showAlertResult === 'demo_alert_sent' && 'A simulated alert has been sent to your trusted contacts.'}
              {showAlertResult === 'sos_triggered' && 'A simulated emergency alert has been sent. Please contact local emergency services directly.'}
              {showAlertResult === 'no_response' && 'No response was received. A simulated auto-alert has been sent per your preferences.'}
              {showAlertResult === 'journey_completed' && 'Your journey has been completed safely. Monitoring stopped.'}
            </p>

            {showAlertResult === 'sos_triggered' && (
              <div className="rounded-xl bg-red-50 border border-red-100 p-3 mb-4 text-xs text-red-700 leading-relaxed">
                Remember: SafeDrop is a prototype and does not contact police, ambulance, or rescue services.
                In a real emergency, call your local emergency number directly.
              </div>
            )}

            {selectedContacts.length > 0 && showAlertResult !== 'safety_confirmed' && (
              <div className="rounded-xl bg-navy-50 p-3 mb-4">
                <p className="text-xs font-semibold text-navy-600 mb-2">Simulated alert sent to:</p>
                {selectedContacts.map((c) => (
                  <div key={c.id} className="flex items-center gap-2 py-1">
                    <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-[10px] font-semibold text-navy-600">
                      {c.name.charAt(0)}
                    </div>
                    <span className="text-xs text-navy-600 flex-1">{c.name}</span>
                    <span className="text-[10px] text-navy-400">
                      {c.notification_preferences.in_app ? 'In-app sim' :
                       c.notification_preferences.sms ? 'SMS sim' : 'Email sim'}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              {showAlertResult !== 'safety_confirmed' && (
                <button
                  onClick={() => onNavigate('contact_demo_view')}
                  className="btn-secondary flex-1"
                >
                  <Eye className="w-4 h-4" />
                  Contact View
                </button>
              )}
              <button onClick={() => setShowAlertResult(null)} className="btn-primary flex-1">
                Continue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Complete journey confirmation */}
      {showCompleteConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-navy-900/70 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 animate-slide-up">
            <div className="w-14 h-14 rounded-full bg-teal-50 flex items-center justify-center mb-4 mx-auto">
              <CheckCircle className="w-7 h-7 text-teal-600" />
            </div>
            <h3 className="font-bold text-navy-900 text-center mb-2">Complete Journey?</h3>
            <p className="text-sm text-navy-500 text-center mb-5">
              Monitoring will stop and your trusted contacts will be notified you arrived safely.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setShowCompleteConfirm(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleComplete} className="btn-primary flex-1">Complete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
