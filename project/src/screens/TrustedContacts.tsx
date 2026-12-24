import { useState, FormEvent } from 'react';
import { Users, Plus, Pencil, Trash2, X, Phone, Mail, MapPin, Star, AlertCircle } from 'lucide-react';
import { useContacts } from '@/hooks/useData';
import { TrustedContact, NotificationPreferences } from '@/types';

const emptyContact: Omit<TrustedContact, 'id' | 'user_id' | 'created_at'> = {
  name: '',
  relationship: '',
  phone: '',
  email: '',
  priority: 1,
  can_receive_location: false,
  notification_preferences: { in_app: true, sms: false, email: false },
};

export default function TrustedContacts() {
  const { contacts, loading, addContact, updateContact, deleteContact } = useContacts();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyContact);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const openAdd = () => {
    setForm(emptyContact);
    setEditingId(null);
    setError(null);
    setShowForm(true);
  };

  const openEdit = (contact: TrustedContact) => {
    setForm({
      name: contact.name,
      relationship: contact.relationship,
      phone: contact.phone,
      email: contact.email,
      priority: contact.priority,
      can_receive_location: contact.can_receive_location,
      notification_preferences: { ...contact.notification_preferences },
    });
    setEditingId(contact.id);
    setError(null);
    setShowForm(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (form.name.trim().length < 2) return setError('Please enter a contact name.');
    if (form.phone.trim().length < 7 && form.email.trim().length < 3) {
      return setError('Please enter at least a phone number or email.');
    }

    setSaving(true);
    try {
      if (editingId) {
        await updateContact(editingId, form);
      } else {
        await addContact(form);
      }
      setShowForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save contact.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteContact(deleteId);
      setDeleteId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete contact.');
    }
  };

  const updateNotifPref = (key: keyof NotificationPreferences, value: boolean) => {
    setForm((prev) => ({
      ...prev,
      notification_preferences: { ...prev.notification_preferences, [key]: value },
    }));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-teal-600" />
            Trusted Contacts
          </h1>
          <p className="text-sm text-navy-500 mt-1">Manage who receives safety information during your journeys.</p>
        </div>
        <button onClick={openAdd} className="btn-primary !py-2.5">
          <Plus className="w-4 h-4" />
          Add Contact
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Contacts list */}
      {loading ? (
        <div className="card p-8 text-center text-navy-400">Loading contacts...</div>
      ) : contacts.length === 0 ? (
        <div className="card p-12 text-center">
          <Users className="w-12 h-12 text-navy-200 mx-auto mb-3" />
          <h3 className="font-semibold text-navy-700 mb-1">No trusted contacts yet</h3>
          <p className="text-sm text-navy-400 mb-4">Add people you trust to receive safety alerts during your journeys.</p>
          <button onClick={openAdd} className="btn-primary">
            <Plus className="w-4 h-4" />
            Add Your First Contact
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {contacts.map((contact) => (
            <div key={contact.id} className="card p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-teal-50 flex items-center justify-center font-semibold text-teal-600">
                    {contact.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-navy-900">{contact.name}</h3>
                    <p className="text-xs text-navy-400">{contact.relationship}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <span className="badge bg-navy-100 text-navy-600 text-[10px]">
                    <Star className="w-3 h-3" />
                    P{contact.priority}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 text-sm">
                {contact.phone && (
                  <div className="flex items-center gap-2 text-navy-600">
                    <Phone className="w-3.5 h-3.5 text-navy-400" />
                    {contact.phone}
                  </div>
                )}
                {contact.email && (
                  <div className="flex items-center gap-2 text-navy-600">
                    <Mail className="w-3.5 h-3.5 text-navy-400" />
                    <span className="truncate">{contact.email}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-navy-400" />
                  <span className={`text-xs ${contact.can_receive_location ? 'text-teal-600 font-medium' : 'text-navy-400'}`}>
                    {contact.can_receive_location ? 'Can receive location' : 'No location sharing'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-3 pt-3 border-t border-navy-50">
                <div className="flex flex-wrap gap-1 flex-1">
                  {contact.notification_preferences.in_app && (
                    <span className="badge bg-teal-50 text-teal-600 text-[10px]">In-app</span>
                  )}
                  {contact.notification_preferences.sms && (
                    <span className="badge bg-blue-50 text-blue-600 text-[10px]">SMS sim</span>
                  )}
                  {contact.notification_preferences.email && (
                    <span className="badge bg-purple-50 text-purple-600 text-[10px]">Email sim</span>
                  )}
                </div>
                <button
                  onClick={() => openEdit(contact)}
                  className="p-1.5 rounded-lg text-navy-400 hover:bg-navy-50 hover:text-navy-600"
                  aria-label="Edit contact"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setDeleteId(contact.id)}
                  className="p-1.5 rounded-lg text-red-400 hover:bg-red-50 hover:text-red-600"
                  aria-label="Delete contact"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-navy-900/50 backdrop-blur-sm p-0 sm:p-4">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-lg max-h-[90vh] overflow-y-auto animate-slide-up">
            <div className="flex items-center justify-between p-5 border-b border-navy-100 sticky top-0 bg-white z-10">
              <h2 className="font-bold text-navy-900">{editingId ? 'Edit Contact' : 'Add Trusted Contact'}</h2>
              <button onClick={() => setShowForm(false)} className="p-1.5 rounded-lg hover:bg-navy-50">
                <X className="w-5 h-5 text-navy-400" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="label-text" htmlFor="c-name">Contact Name</label>
                <input
                  id="c-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input-field"
                  placeholder="e.g. Meera"
                />
              </div>

              <div>
                <label className="label-text" htmlFor="c-rel">Relationship</label>
                <input
                  id="c-rel"
                  type="text"
                  value={form.relationship}
                  onChange={(e) => setForm({ ...form, relationship: e.target.value })}
                  className="input-field"
                  placeholder="e.g. Mother, Father, Friend"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-text" htmlFor="c-phone">Phone Number</label>
                  <input
                    id="c-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="input-field"
                    placeholder="+91 98765 43210"
                  />
                </div>
                <div>
                  <label className="label-text" htmlFor="c-email">Email</label>
                  <input
                    id="c-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="input-field"
                    placeholder="name@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="label-text" htmlFor="c-priority">Priority (1 = highest)</label>
                <select
                  id="c-priority"
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: parseInt(e.target.value) })}
                  className="input-field"
                >
                  <option value={1}>1 – Primary</option>
                  <option value={2}>2 – Secondary</option>
                  <option value={3}>3 – Tertiary</option>
                </select>
              </div>

              <div>
                <span className="label-text">Notification Methods (simulated)</span>
                <div className="space-y-2">
                  {([
                    { key: 'in_app' as const, label: 'In-app simulation' },
                    { key: 'sms' as const, label: 'SMS simulation' },
                    { key: 'email' as const, label: 'Email simulation' },
                  ]).map((opt) => (
                    <label key={opt.key} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.notification_preferences[opt.key]}
                        onChange={(e) => updateNotifPref(opt.key, e.target.checked)}
                        className="w-4 h-4 rounded border-navy-300 text-teal-600 focus:ring-teal-500"
                      />
                      <span className="text-sm text-navy-700">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.can_receive_location}
                  onChange={(e) => setForm({ ...form, can_receive_location: e.target.checked })}
                  className="w-4 h-4 rounded border-navy-300 text-teal-600 focus:ring-teal-500"
                />
                <span className="text-sm text-navy-700">Can receive location information during alerts</span>
              </label>

              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary flex-1">
                  {saving ? 'Saving...' : editingId ? 'Update' : 'Add Contact'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 animate-slide-up">
            <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mb-4 mx-auto">
              <Trash2 className="w-6 h-6 text-red-500" />
            </div>
            <h3 className="font-bold text-navy-900 text-center mb-2">Delete this contact?</h3>
            <p className="text-sm text-navy-500 text-center mb-5">
              This contact will no longer receive safety alerts from your journeys.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleDelete} className="btn-danger flex-1">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
