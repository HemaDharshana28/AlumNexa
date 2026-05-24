import { useState, useEffect } from 'react';
import Layout from '../components/common/Layout';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Calendar, MapPin, Users, Plus, Video, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

function EventCard({ event, onRegister, currentUserId }) {
  const isRegistered = event.registrations?.some(r => r.user === currentUserId || r.user?._id === currentUserId);
  const isPast = new Date(event.date) < new Date();

  return (
    <div className="card overflow-hidden">
      <div className="h-2 w-full" style={{ background: 'linear-gradient(90deg,var(--navy),var(--gold))' }} />
      <div className="p-6">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <span className={`badge text-xs mb-2 capitalize`}
              style={{ background: 'rgba(201,168,76,0.12)', color: 'var(--gold)' }}>{event.eventType}</span>
            <h3 className="font-semibold text-base" style={{ color: 'var(--navy)' }}>{event.title}</h3>
          </div>
          {event.isVirtual && <Video size={16} className="text-blue-400 flex-shrink-0 mt-1" />}
        </div>
        <p className="text-sm text-slate-500 mb-4 line-clamp-2">{event.description}</p>
        <div className="space-y-1.5 mb-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <Clock size={12} />
            <span>{new Date(event.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
          </div>
          {event.location && <div className="flex items-center gap-2"><MapPin size={12} /><span>{event.location}</span></div>}
          <div className="flex items-center gap-2">
            <Users size={12} />
            <span>{event.registrations?.length || 0} registered{event.maxCapacity ? ` / ${event.maxCapacity}` : ''}</span>
          </div>
        </div>
        {!isPast && (
          <button
            onClick={() => onRegister(event._id, isRegistered)}
            className={isRegistered ? 'btn-outline w-full text-sm' : 'btn-primary w-full text-sm'}
          >
            {isRegistered ? 'Unregister' : 'Register Now'}
          </button>
        )}
        {isPast && <span className="text-xs text-slate-400 block text-center">Event ended</span>}
      </div>
    </div>
  );
}

function CreateEventModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ title: '', description: '', eventType: 'other', date: '', location: '', isVirtual: false, isPublished: true });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/events', form);
      toast.success('Event created!');
      onCreated();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create event');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="card w-full max-w-lg p-8 max-h-screen overflow-y-auto">
        <h2 className="font-display text-xl font-bold mb-6" style={{ color: 'var(--navy)' }}>Create Event</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--navy)' }}>Title *</label>
            <input className="input-field" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--navy)' }}>Description *</label>
            <textarea className="input-field" rows={3} value={form.description} onChange={e => setForm({...form, description: e.target.value})} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--navy)' }}>Type</label>
              <select className="input-field" value={form.eventType} onChange={e => setForm({...form, eventType: e.target.value})}>
                {['reunion', 'webinar', 'workshop', 'networking', 'seminar', 'other'].map(t => <option key={t} value={t} className="capitalize">{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--navy)' }}>Date & Time *</label>
              <input type="datetime-local" className="input-field" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--navy)' }}>Location</label>
            <input className="input-field" placeholder="Venue or 'Online'" value={form.location} onChange={e => setForm({...form, location: e.target.value})} />
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="virtual" checked={form.isVirtual} onChange={e => setForm({...form, isVirtual: e.target.checked})} className="w-4 h-4" />
            <label htmlFor="virtual" className="text-sm text-slate-600">This is a virtual event</label>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" className="btn-primary flex-1" disabled={loading}>{loading ? 'Creating...' : 'Create Event'}</button>
            <button type="button" onClick={onClose} className="btn-outline flex-1">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [filter, setFilter] = useState('upcoming');
  const { user } = useAuth();

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const url = user?.role === 'admin' ? '/events/admin/all' : `/events?${filter === 'upcoming' ? 'upcoming=true' : ''}`;
      const { data } = await api.get(url);
      setEvents(data.events || []);
    } catch { toast.error('Failed to load events'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchEvents(); }, [filter]);

  const handleRegister = async (eventId, isRegistered) => {
    try {
      if (isRegistered) {
        await api.delete(`/events/${eventId}/unregister`);
        toast.success('Unregistered');
      } else {
        await api.post(`/events/${eventId}/register`);
        toast.success('Registered for event!');
      }
      fetchEvents();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--navy)' }}>Events</h1>
          <p className="text-slate-500 text-sm mt-1">Reunions, webinars & networking opportunities</p>
        </div>
        {(user?.role === 'admin' || user?.role === 'alumni') && (
          <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> Create Event
          </button>
        )}
      </div>

      {user?.role !== 'admin' && (
        <div className="flex gap-2 mb-6">
          {['upcoming', 'all'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === f ? 'bg-navy text-white' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'}`}
              style={filter === f ? { background: 'var(--navy)' } : {}}>
              {f === 'upcoming' ? 'Upcoming' : 'All Events'}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16"><div className="animate-spin w-8 h-8 border-4 border-yellow-400 border-t-transparent rounded-full" /></div>
      ) : events.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <Calendar size={40} className="mx-auto mb-3 opacity-30" />
          <p>No events found</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map(ev => <EventCard key={ev._id} event={ev} onRegister={handleRegister} currentUserId={user?.id} />)}
        </div>
      )}

      {showCreate && <CreateEventModal onClose={() => setShowCreate(false)} onCreated={fetchEvents} />}
    </Layout>
  );
}
