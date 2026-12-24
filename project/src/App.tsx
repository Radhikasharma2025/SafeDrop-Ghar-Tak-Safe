import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useJourneys, useAlerts, useJourneyEvents } from '@/hooks/useData';
import { Journey } from '@/types';
import AppShell, { ScreenName } from '@/components/AppShell';
import LandingPage from '@/screens/LandingPage';
import AuthScreen from '@/screens/AuthScreen';
import Dashboard from '@/screens/Dashboard';
import TrustedContacts from '@/screens/TrustedContacts';
import StartJourney from '@/screens/StartJourney';
import ActiveJourney from '@/screens/ActiveJourney';
import AlertCenter from '@/screens/AlertCenter';
import JourneyHistory from '@/screens/JourneyHistory';
import ProfileSettings from '@/screens/ProfileSettings';
import ContactDemoView from '@/screens/ContactDemoView';
import JourneyComplete from '@/screens/JourneyComplete';
import { Siren, AlertCircle } from 'lucide-react';

type AppState = 'landing' | 'auth' | 'app';

export default function App() {
  const { session, user, profile, loading, isDemo, enterDemoMode } = useAuth();
  const { journeys } = useJourneys();
  const { addAlert } = useAlerts();

  const [appState, setAppState] = useState<AppState>('landing');
  const [screen, setScreen] = useState<ScreenName>('dashboard');
  const [completedJourney, setCompletedJourney] = useState<Journey | null>(null);
  const [sosModal, setSosModal] = useState(false);
  const [sosResult, setSosResult] = useState(false);

  // Determine app state based on auth
  useEffect(() => {
    if (loading) return;
    if (isDemo || (session && user && profile)) {
      setAppState('app');
    } else if (appState === 'app') {
      setAppState('landing');
    }
  }, [loading, isDemo, session, user, profile, appState]);

  const handleNavigate = (s: ScreenName) => {
    setScreen(s);
    setCompletedJourney(null);
  };

  const handleJourneyStarted = (journey: Journey) => {
    setScreen('active_journey');
  };

  const handleJourneyCompleted = () => {
    const completed = journeys.find((j) => j.status === 'completed');
    if (completed) {
      setCompletedJourney(completed);
    }
  };

  const handleSOS = () => {
    setSosModal(true);
  };

  const confirmSOS = async () => {
    setSosModal(false);
    const activeJourney = journeys.find((j) => j.status === 'active' || j.status === 'paused');
    try {
      await addAlert({
        journey_id: activeJourney?.id || null,
        alert_type: 'Manual SOS – Emergency Alert',
        recipients: [],
        location_shared: {},
        status: 'sos_triggered',
        demo_only: true,
      });
      setSosResult(true);
    } catch (err) {
      console.error('SOS alert failed:', err);
      setSosResult(true);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-navy-50">
        <div className="text-center">
          <div className="w-12 h-12 rounded-xl bg-teal-600 flex items-center justify-center mx-auto mb-3 animate-soft-pulse">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          </div>
          <p className="text-sm text-navy-400">Loading SafeDrop...</p>
        </div>
      </div>
    );
  }

  // Landing page
  if (appState === 'landing') {
    return (
      <LandingPage
        onGetStarted={() => setAppState('auth')}
        onViewDemo={() => {
          enterDemoMode();
          setAppState('app');
        }}
      />
    );
  }

  // Auth screen
  if (appState === 'auth') {
    return <AuthScreen />;
  }

  // Journey completion screen
  if (completedJourney && screen !== 'history') {
    return (
      <AppShell current={screen} onNavigate={handleNavigate}>
        <JourneyComplete
          journey={completedJourney}
          safetyCheckCount={0}
          alertCount={0}
          onNavigate={handleNavigate}
        />
      </AppShell>
    );
  }

  // Main app
  const activeJourney = journeys.find((j) => j.status === 'active' || j.status === 'paused');

  return (
    <>
      <AppShell current={screen} onNavigate={handleNavigate}>
        {screen === 'dashboard' && <Dashboard onNavigate={handleNavigate} onSOS={handleSOS} />}
        {screen === 'start_journey' && (
          <StartJourney onJourneyStarted={handleJourneyStarted} onNavigate={handleNavigate} />
        )}
        {screen === 'active_journey' && activeJourney && (
          <ActiveJourney
            journey={activeJourney}
            onNavigate={handleNavigate}
            onJourneyCompleted={handleJourneyCompleted}
            onSOS={handleSOS}
          />
        )}
        {screen === 'active_journey' && !activeJourney && (
          <div className="card p-12 text-center">
            <p className="text-sm text-navy-400 mb-4">No active journey right now.</p>
            <button onClick={() => handleNavigate('start_journey')} className="btn-primary">
              Start a Safe Journey
            </button>
          </div>
        )}
        {screen === 'contacts' && <TrustedContacts />}
        {screen === 'alerts' && <AlertCenter />}
        {screen === 'history' && <JourneyHistory />}
        {screen === 'profile' && <ProfileSettings />}
        {screen === 'privacy' && <ProfileSettings />}
        {screen === 'contact_demo_view' && <ContactDemoView />}
      </AppShell>

      {/* SOS confirmation modal */}
      {sosModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-navy-900/70 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 animate-slide-up">
            <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mb-4 mx-auto">
              <Siren className="w-7 h-7 text-red-500" />
            </div>
            <h3 className="font-bold text-navy-900 text-center mb-2">Trigger SOS?</h3>
            <p className="text-sm text-navy-500 text-center mb-4">
              A simulated emergency alert will be sent to your trusted contacts.
            </p>
            <div className="rounded-xl bg-red-50 border border-red-100 p-3 mb-4">
              <p className="text-xs text-red-700 leading-relaxed flex items-start gap-2">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                In a real emergency, please contact your local emergency services directly. SafeDrop does not dispatch emergency services.
              </p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setSosModal(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={confirmSOS} className="btn-danger flex-1">Confirm SOS</button>
            </div>
          </div>
        </div>
      )}

      {/* SOS result */}
      {sosResult && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-navy-900/70 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 animate-slide-up">
            <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mb-4 mx-auto">
              <Siren className="w-7 h-7 text-red-500" />
            </div>
            <h3 className="font-bold text-navy-900 text-center mb-2">SOS Triggered</h3>
            <p className="text-sm text-navy-500 text-center mb-4">
              A simulated emergency alert has been created. View it in the Alert Center.
            </p>
            <div className="rounded-xl bg-red-50 border border-red-100 p-3 mb-4 text-xs text-red-700 leading-relaxed">
              Remember: SafeDrop is a prototype and does not contact police, ambulance, or rescue services. In a real emergency, call your local emergency number directly.
            </div>
            <div className="flex gap-2">
              <button onClick={() => { setSosResult(false); handleNavigate('alerts'); }} className="btn-secondary flex-1">
                View Alerts
              </button>
              <button onClick={() => setSosResult(false)} className="btn-primary flex-1">
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
