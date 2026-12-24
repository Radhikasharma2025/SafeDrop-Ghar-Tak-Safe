export interface Profile {
  id: string;
  name: string;
  email: string;
  mobile: string;
  emergency_preferences: EmergencyPreferences;
  privacy_preferences: PrivacyPreferences;
  created_at: string;
}

export interface EmergencyPreferences {
  alert_timeout_seconds: number;
  auto_alert_on_no_response: boolean;
  share_location_with_contacts: boolean;
}

export interface PrivacyPreferences {
  location_consent: boolean;
  data_retention_days: number;
  approximate_location_in_demo: boolean;
}

export interface TrustedContact {
  id: string;
  user_id: string;
  name: string;
  relationship: string;
  phone: string;
  email: string;
  priority: number;
  can_receive_location: boolean;
  notification_preferences: NotificationPreferences;
  created_at: string;
}

export interface NotificationPreferences {
  in_app: boolean;
  sms: boolean;
  email: boolean;
}

export type TravelMode = 'walking' | 'bicycle' | 'car' | 'public_transport';

export type JourneyStatus = 'active' | 'completed' | 'paused';

export interface Journey {
  id: string;
  user_id: string;
  start_location: string;
  destination: string;
  start_lat: number | null;
  start_lng: number | null;
  dest_lat: number | null;
  dest_lng: number | null;
  travel_mode: TravelMode;
  expected_duration_min: number;
  status: JourneyStatus;
  consent_given: boolean;
  demo_mode: boolean;
  started_at: string;
  completed_at: string | null;
  selected_contact_ids: string[];
}

export interface JourneyEvent {
  id: string;
  journey_id: string;
  user_id: string;
  event_type: string;
  timestamp: string;
  location: string | null;
  description: string;
  risk_score: number;
  resolved: boolean;
}

export interface Alert {
  id: string;
  journey_id: string | null;
  user_id: string;
  alert_type: string;
  recipients: RecipientInfo[];
  location_shared: SharedLocation;
  created_at: string;
  status: AlertStatus;
  demo_only: boolean;
}

export interface RecipientInfo {
  name: string;
  relationship: string;
  method: string;
}

export interface SharedLocation {
  lat?: number;
  lng?: number;
  label?: string;
  is_approximate?: boolean;
}

export type AlertStatus = 'safety_confirmed' | 'demo_alert_sent' | 'sos_triggered' | 'no_response' | 'journey_completed';

export type AnomalyType = 'route_deviation' | 'long_stop' | 'unexpected_delay' | 'destination_mismatch';

export interface AnomalyInfo {
  type: AnomalyType;
  label: string;
  riskScore: number;
  description: string;
}
