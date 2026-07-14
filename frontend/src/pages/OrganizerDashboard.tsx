import React, { useState, useEffect } from 'react';
import { api } from '../api/axios';

export const OrganizerDashboard = () => {
  const [title, setTitle] = useState('');
  const [venueId, setVenueId] = useState('');
  const [startTime, setStartTime] = useState('');
  const [venues, setVenues] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);

  const fetchData = async () => {
    const vRes = await api.get('/venues');
    setVenues(vRes.data);
    const eRes = await api.get('/events');
    setEvents(eRes.data);
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/events', { title, venue_id: venueId, start_time: startTime });
      alert('Event scheduled successfully!');
      fetchData();
    } catch (err) {
      alert('Failed to schedule event.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <h1 className="text-3xl font-bold mb-8">Organizer Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-gray-800 p-6 rounded-lg">
          <h2 className="text-xl font-bold mb-4">Schedule Event</h2>
          <form onSubmit={handleCreateEvent} className="space-y-4">
            <input type="text" placeholder="Event Title" className="w-full p-2 bg-gray-700 rounded" value={title} onChange={e => setTitle(e.target.value)} required />
            <select className="w-full p-2 bg-gray-700 rounded" value={venueId} onChange={e => setVenueId(e.target.value)} required>
              <option value="">Select Venue...</option>
              {venues.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
            </select>
            <input type="datetime-local" className="w-full p-2 bg-gray-700 rounded" value={startTime} onChange={e => setStartTime(e.target.value)} required />
            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 p-3 rounded font-bold">Schedule Event</button>
          </form>
        </div>

        <div className="bg-gray-800 p-6 rounded-lg">
          <h2 className="text-xl font-bold mb-4">Your Events</h2>
          <ul className="space-y-3">
            {events.map(e => (
              <li key={e.id} className="p-4 bg-gray-700 rounded">
                <div className="font-bold text-lg">{e.title}</div>
                <div className="text-sm text-gray-400">{new Date(e.start_time).toLocaleString()} • {e.venue?.name}</div>
                <div className="mt-2 text-xs bg-blue-900 inline-block px-2 py-1 rounded">Event ID: {e.id}</div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};