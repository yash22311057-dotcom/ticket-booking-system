import React, { useState, useEffect } from 'react';
import { api } from '../api/axios';

export const AdminDashboard = () => {
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [rows, setRows] = useState(10);
  const [seatsPerRow, setSeatsPerRow] = useState(10);
  const [premiumRows, setPremiumRows] = useState(2);
  const [venues, setVenues] = useState<any[]>([]);

  const fetchVenues = async () => {
    const res = await api.get('/venues');
    setVenues(res.data);
  };

  useEffect(() => {
    fetchVenues();
  }, []);

  const handleCreateVenue = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/venues', { name, location, rows, seatsPerRow, premiumRows });
      alert('Venue created successfully!');
      fetchVenues();
    } catch (err) {
      alert('Failed to create venue.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard - Infrastructure</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-gray-800 p-6 rounded-lg">
          <h2 className="text-xl font-bold mb-4">Create New Venue</h2>
          <form onSubmit={handleCreateVenue} className="space-y-4">
            <input type="text" placeholder="Venue Name" className="w-full p-2 bg-gray-700 rounded" value={name} onChange={e => setName(e.target.value)} required />
            <input type="text" placeholder="Location" className="w-full p-2 bg-gray-700 rounded" value={location} onChange={e => setLocation(e.target.value)} required />
            <div className="grid grid-cols-3 gap-4">
              <input type="number" placeholder="Rows" className="w-full p-2 bg-gray-700 rounded" value={rows} onChange={e => setRows(Number(e.target.value))} required />
              <input type="number" placeholder="Seats/Row" className="w-full p-2 bg-gray-700 rounded" value={seatsPerRow} onChange={e => setSeatsPerRow(Number(e.target.value))} required />
              <input type="number" placeholder="Premium Rows" className="w-full p-2 bg-gray-700 rounded" value={premiumRows} onChange={e => setPremiumRows(Number(e.target.value))} required />
            </div>
            <button type="submit" className="w-full bg-green-600 hover:bg-green-500 p-3 rounded font-bold">Build Venue</button>
          </form>
        </div>

        <div className="bg-gray-800 p-6 rounded-lg">
          <h2 className="text-xl font-bold mb-4">Existing Venues</h2>
          <ul className="space-y-2">
            {venues.map(v => (
              <li key={v.id} className="p-3 bg-gray-700 rounded flex justify-between">
                <span>{v.name} ({v.location})</span>
                <span className="text-gray-400">{v._count.seats} Seats</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};