import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { TrustedContact, Journey, JourneyEvent, Alert } from '@/types';
import { DEMO_CONTACTS } from '@/lib/demoData';

export function useContacts() {
  const { user, isDemo } = useAuth();
  const [contacts, setContacts] = useState<TrustedContact[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchContacts = useCallback(async () => {
    if (isDemo) {
      setContacts(
        DEMO_CONTACTS.map((c, i) => ({
          ...c,
          id: `demo-contact-${i}`,
          user_id: 'demo-user-id',
          created_at: new Date().toISOString(),
        }))
      );
      setLoading(false);
      return;
    }
    if (!user) return;
    const { data, error } = await supabase
      .from('trusted_contacts')
      .select('*')
      .eq('user_id', user.id)
      .order('priority', { ascending: true });
    if (error) {
      console.error('Error fetching contacts:', error.message);
    } else {
      setContacts(data as TrustedContact[]);
    }
    setLoading(false);
  }, [user, isDemo]);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  const addContact = async (contact: Omit<TrustedContact, 'id' | 'user_id' | 'created_at'>) => {
    if (isDemo) {
      const newContact: TrustedContact = {
        ...contact,
        id: `demo-contact-${Date.now()}`,
        user_id: 'demo-user-id',
        created_at: new Date().toISOString(),
      };
      setContacts((prev) => [...prev, newContact]);
      return;
    }
    if (!user) return;
    const { data, error } = await supabase
      .from('trusted_contacts')
      .insert({ ...contact, user_id: user.id })
      .select()
      .single();
    if (error) throw new Error(error.message);
    setContacts((prev) => [...prev, data as TrustedContact]);
  };

  const updateContact = async (id: string, updates: Partial<TrustedContact>) => {
    if (isDemo) {
      setContacts((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
      return;
    }
    const { error } = await supabase.from('trusted_contacts').update(updates).eq('id', id);
    if (error) throw new Error(error.message);
    setContacts((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
  };

  const deleteContact = async (id: string) => {
    if (isDemo) {
      setContacts((prev) => prev.filter((c) => c.id !== id));
      return;
    }
    const { error } = await supabase.from('trusted_contacts').delete().eq('id', id);
    if (error) throw new Error(error.message);
    setContacts((prev) => prev.filter((c) => c.id !== id));
  };

  return { contacts, loading, addContact, updateContact, deleteContact, refetch: fetchContacts };
}

export function useJourneys() {
  const { user, isDemo } = useAuth();
  const [journeys, setJourneys] = useState<Journey[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchJourneys = useCallback(async () => {
    if (isDemo) {
      setLoading(false);
      return;
    }
    if (!user) return;
    const { data, error } = await supabase
      .from('journeys')
      .select('*')
      .eq('user_id', user.id)
      .order('started_at', { ascending: false });
    if (error) {
      console.error('Error fetching journeys:', error.message);
    } else {
      setJourneys(data as Journey[]);
    }
    setLoading(false);
  }, [user, isDemo]);

  useEffect(() => {
    fetchJourneys();
  }, [fetchJourneys]);

  const addJourney = async (journey: Omit<Journey, 'id' | 'user_id' | 'started_at'>) => {
    if (isDemo) {
      const newJourney: Journey = {
        ...journey,
        id: `demo-journey-${Date.now()}`,
        user_id: 'demo-user-id',
        started_at: new Date().toISOString(),
      };
      setJourneys((prev) => [newJourney, ...prev]);
      return newJourney;
    }
    if (!user) throw new Error('Not authenticated');
    const { data, error } = await supabase
      .from('journeys')
      .insert({ ...journey, user_id: user.id })
      .select()
      .single();
    if (error) throw new Error(error.message);
    const newJourney = data as Journey;
    setJourneys((prev) => [newJourney, ...prev]);
    return newJourney;
  };

  const updateJourney = async (id: string, updates: Partial<Journey>) => {
    if (isDemo) {
      setJourneys((prev) => prev.map((j) => (j.id === id ? { ...j, ...updates } : j)));
      return;
    }
    const { error } = await supabase.from('journeys').update(updates).eq('id', id);
    if (error) throw new Error(error.message);
    setJourneys((prev) => prev.map((j) => (j.id === id ? { ...j, ...updates } : j)));
  };

  const deleteJourney = async (id: string) => {
    if (isDemo) {
      setJourneys((prev) => prev.filter((j) => j.id !== id));
      return;
    }
    const { error } = await supabase.from('journeys').delete().eq('id', id);
    if (error) throw new Error(error.message);
    setJourneys((prev) => prev.filter((j) => j.id !== id));
  };

  return { journeys, loading, addJourney, updateJourney, deleteJourney, refetch: fetchJourneys };
}

export function useAlerts() {
  const { user, isDemo } = useAuth();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAlerts = useCallback(async () => {
    if (isDemo) {
      setLoading(false);
      return;
    }
    if (!user) return;
    const { data, error } = await supabase
      .from('alerts')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (error) {
      console.error('Error fetching alerts:', error.message);
    } else {
      setAlerts(data as Alert[]);
    }
    setLoading(false);
  }, [user, isDemo]);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  const addAlert = async (alert: Omit<Alert, 'id' | 'user_id' | 'created_at'>) => {
    if (isDemo) {
      const newAlert: Alert = {
        ...alert,
        id: `demo-alert-${Date.now()}`,
        user_id: 'demo-user-id',
        created_at: new Date().toISOString(),
      };
      setAlerts((prev) => [newAlert, ...prev]);
      return newAlert;
    }
    if (!user) throw new Error('Not authenticated');
    const { data, error } = await supabase
      .from('alerts')
      .insert({ ...alert, user_id: user.id })
      .select()
      .single();
    if (error) throw new Error(error.message);
    const newAlert = data as Alert;
    setAlerts((prev) => [newAlert, ...prev]);
    return newAlert;
  };

  const clearAlerts = async () => {
    if (isDemo) {
      setAlerts([]);
      return;
    }
    if (!user) return;
    const { error } = await supabase.from('alerts').delete().eq('user_id', user.id);
    if (error) throw new Error(error.message);
    setAlerts([]);
  };

  return { alerts, loading, addAlert, clearAlerts, refetch: fetchAlerts };
}

export function useJourneyEvents(journeyId: string | null) {
  const { user, isDemo } = useAuth();
  const [events, setEvents] = useState<JourneyEvent[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchEvents = useCallback(async () => {
    if (!journeyId) {
      setLoading(false);
      return;
    }
    if (isDemo) {
      setLoading(false);
      return;
    }
    if (!user) return;
    const { data, error } = await supabase
      .from('journey_events')
      .select('*')
      .eq('journey_id', journeyId)
      .order('timestamp', { ascending: true });
    if (error) {
      console.error('Error fetching events:', error.message);
    } else {
      setEvents(data as JourneyEvent[]);
    }
    setLoading(false);
  }, [journeyId, user, isDemo]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const addEvent = async (event: Omit<JourneyEvent, 'id' | 'user_id' | 'timestamp' | 'journey_id'>) => {
    if (!journeyId) return;
    if (isDemo) {
      const newEvent: JourneyEvent = {
        ...event,
        journey_id: journeyId,
        id: `demo-event-${Date.now()}`,
        user_id: 'demo-user-id',
        timestamp: new Date().toISOString(),
      };
      setEvents((prev) => [...prev, newEvent]);
      return newEvent;
    }
    if (!user) return;
    const { data, error } = await supabase
      .from('journey_events')
      .insert({ ...event, journey_id: journeyId, user_id: user.id })
      .select()
      .single();
    if (error) throw new Error(error.message);
    const newEvent = data as JourneyEvent;
    setEvents((prev) => [...prev, newEvent]);
    return newEvent;
  };

  return { events, loading, addEvent, refetch: fetchEvents };
}
