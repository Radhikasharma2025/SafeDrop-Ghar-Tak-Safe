import { Shield, MapPin, Bell, Users, Siren, ArrowRight, Eye, Lock, Heart } from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
  onViewDemo: () => void;
}

const features = [
  {
    icon: MapPin,
    title: 'Voluntary Journey Monitoring',
    description: 'You start the journey. SafeDrop monitors only while you are actively travelling — never in the background.',
    color: 'bg-teal-50 text-teal-600',
  },
  {
    icon: Bell,
    title: 'Safety Check',
    description: 'When something unusual happens on your route, SafeDrop asks: "Are you safe?" — giving you a chance to respond.',
    color: 'bg-orange-50 text-orange-600',
  },
  {
    icon: Users,
    title: 'Trusted Contacts',
    description: 'Choose who receives safety information. You control who is alerted and what they see.',
    color: 'bg-blue-50 text-blue-600',
  },
  {
    icon: Siren,
    title: 'Manual SOS',
    description: 'Trigger a simulated emergency alert at any time during your journey with a single tap.',
    color: 'bg-red-50 text-red-600',
  },
];

export default function LandingPage({ onGetStarted, onViewDemo }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-navy-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-teal-600 flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="font-bold text-navy-900">SafeDrop</span>
                <span className="ml-2 text-xs text-teal-600 font-medium">Ghar Tak Safe</span>
              </div>
            </div>
            <button onClick={onGetStarted} className="btn-primary !py-2">
              Get Started
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-navy-50 to-white">
        <div className="absolute top-20 right-10 w-96 h-96 bg-teal-100/40 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-navy-100/50 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 border border-teal-200 px-4 py-1.5 mb-6">
              <Shield className="w-4 h-4 text-teal-600" />
              <span className="text-sm font-medium text-teal-700">Women's Journey Safety Assistant</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-navy-900 leading-tight mb-6">
              Reach Safe.
              <br />
              <span className="text-teal-600">Stay Connected.</span>
            </h1>

            <p className="text-lg text-navy-500 leading-relaxed mb-8 max-w-2xl mx-auto">
              SafeDrop monitors your voluntarily started journey, identifies unusual travel patterns,
              and checks on you — so that if something happens and you can't ask for help yourself,
              your trusted people have a chance to know and respond.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button onClick={onGetStarted} className="btn-primary w-full sm:w-auto">
                Get Started
                <ArrowRight className="w-4 h-4" />
              </button>
              <button onClick={onViewDemo} className="btn-secondary w-full sm:w-auto">
                <Eye className="w-4 h-4" />
                View Demo
              </button>
            </div>

            <p className="mt-6 text-sm text-navy-400 flex items-center justify-center gap-2">
              <Lock className="w-4 h-4" />
              Your journey starts only when you choose to start it.
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-navy-900 mb-3">How SafeDrop Helps</h2>
            <p className="text-navy-500 max-w-2xl mx-auto">
              Not just an SOS app — a journey safety assistant designed to provide timely safety checks and emergency support.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={i}
                  className="card p-6 hover:shadow-md transition-shadow animate-fade-in"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <div className={`w-12 h-12 rounded-xl ${f.color} flex items-center justify-center mb-4`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-semibold text-navy-900 mb-2">{f.title}</h3>
                  <p className="text-sm text-navy-500 leading-relaxed">{f.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 bg-navy-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-navy-900 mb-3">Your Safe Journey, Step by Step</h2>
            <p className="text-navy-500">User controls when the journey starts and who receives safety information.</p>
          </div>

          <div className="space-y-4">
            {[
              { step: '1', title: 'Start Your Journey', desc: 'Enter your starting point, destination, and travel mode with explicit consent.' },
              { step: '2', title: 'SafeDrop Monitors', desc: 'The app watches for unusual patterns along your route — only while your journey is active.' },
              { step: '3', title: 'Safety Check', desc: 'If something seems off, you get asked: "Are you safe?" with I\'m Safe, Need Help, or SOS options.' },
              { step: '4', title: 'Trusted Contacts Alerted', desc: 'If you need help or can\'t respond, your trusted contacts receive a simulated alert with your location.' },
              { step: '5', title: 'Arrive Safely', desc: 'Complete your journey and monitoring stops. Your contacts are notified you arrived safely.' },
            ].map((s) => (
              <div key={s.step} className="flex items-start gap-4 card p-5">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-teal-600 text-white font-bold flex items-center justify-center text-sm">
                  {s.step}
                </div>
                <div>
                  <h3 className="font-semibold text-navy-900">{s.title}</h3>
                  <p className="text-sm text-navy-500 mt-1">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Privacy section */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="card p-8 lg:p-10 bg-gradient-to-br from-teal-50 to-white border-teal-100">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-teal-600 flex items-center justify-center">
                <Heart className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-navy-900">Privacy First, Always</h2>
            </div>
            <ul className="space-y-3 text-navy-600">
              <li className="flex items-start gap-2"><span className="text-teal-600 mt-0.5">•</span> Location is monitored only during an active journey</li>
              <li className="flex items-start gap-2"><span className="text-teal-600 mt-0.5">•</span> Monitoring stops automatically after journey completion</li>
              <li className="flex items-start gap-2"><span className="text-teal-600 mt-0.5">•</span> You control who receives safety information</li>
              <li className="flex items-start gap-2"><span className="text-teal-600 mt-0.5">•</span> No background tracking — ever</li>
              <li className="flex items-start gap-2"><span className="text-teal-600 mt-0.5">•</span> Delete your data anytime</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Disclaimer */}
      <section className="py-8 bg-navy-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-sm text-navy-200 leading-relaxed">
            SafeDrop is a prototype for journey safety assistance. It does not guarantee personal safety,
            detect danger with certainty, or replace local emergency services. In a real emergency,
            contact your local emergency number directly.
          </p>
        </div>
      </section>
    </div>
  );
}
