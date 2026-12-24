import { TrustedContact, Journey, JourneyEvent, Alert, AnomalyInfo } from '@/types';

export const DEMO_CONTACTS: Omit<TrustedContact, 'id' | 'user_id' | 'created_at'>[] = [
  {
    name: 'Meera (Demo)',
    relationship: 'Mother',
    phone: '+91 98100 11111',
    email: 'meera.demo@example.com',
    priority: 1,
    can_receive_location: true,
    notification_preferences: { in_app: true, sms: true, email: true },
  },
  {
    name: 'Rajesh (Demo)',
    relationship: 'Father',
    phone: '+91 98100 22222',
    email: 'rajesh.demo@example.com',
    priority: 2,
    can_receive_location: true,
    notification_preferences: { in_app: true, sms: true, email: false },
  },
  {
    name: 'Priya (Demo)',
    relationship: 'Friend',
    phone: '+91 98100 33333',
    email: 'priya.demo@example.com',
    priority: 3,
    can_receive_location: false,
    notification_preferences: { in_app: true, sms: false, email: true },
  },
];

// Demo locations around Delhi (approximate)
export const DEMO_START = { lat: 28.6139, lng: 77.209, label: 'Connaught Place, New Delhi (Demo)' };
export const DEMO_DEST = { lat: 28.5355, lng: 77.391, label: 'Noida Sector 18 (Demo)' };

// Anomaly definitions
export const ANOMALIES: Record<string, AnomalyInfo> = {
  route_deviation: {
    type: 'route_deviation',
    label: 'Route Deviation',
    riskScore: 40,
    description: 'Your journey appears to be taking a different route than expected.',
  },
  long_stop: {
    type: 'long_stop',
    label: 'Long Unexpected Stop',
    riskScore: 25,
    description: 'You seem to have stopped for longer than expected.',
  },
  unexpected_delay: {
    type: 'unexpected_delay',
    label: 'Unexpected Delay',
    riskScore: 20,
    description: 'Your journey is taking longer than the expected duration.',
  },
  destination_mismatch: {
    type: 'destination_mismatch',
    label: 'Destination Mismatch',
    riskScore: 30,
    description: 'Your current direction does not match your destination.',
  },
};

// Simulated route points (interpolated between start and destination)
export function generateSimulatedRoute(
  start: { lat: number; lng: number },
  end: { lat: number; lng: number },
  steps: number
): { lat: number; lng: number }[] {
  const points: { lat: number; lng: number }[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    points.push({
      lat: start.lat + (end.lat - start.lat) * t,
      lng: start.lng + (end.lng - start.lng) * t,
    });
  }
  return points;
}

// Deviated route (curves away from the straight path)
export function generateDeviatedRoute(
  start: { lat: number; lng: number },
  end: { lat: number; lng: number },
  steps: number,
  deviationIndex: number
): { lat: number; lng: number }[] {
  const points: { lat: number; lng: number }[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    let lat = start.lat + (end.lat - start.lat) * t;
    let lng = start.lng + (end.lng - start.lng) * t;
    if (i >= deviationIndex) {
      const devT = (i - deviationIndex) / (steps - deviationIndex);
      lat += 0.015 * devT;
      lng -= 0.01 * devT;
    }
    points.push({ lat, lng });
  }
  return points;
}

export const TRAVEL_MODE_LABELS: Record<string, string> = {
  walking: 'Walking',
  bicycle: 'Bicycle',
  car: 'Car',
  public_transport: 'Public Transport',
};

export const TRAVEL_MODE_SPEEDS: Record<string, number> = {
  walking: 5,
  bicycle: 15,
  car: 40,
  public_transport: 25,
};
