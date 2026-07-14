import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { api } from '../api/axios';

const socket = io('http://localhost:5000');

export const SeatMap = ({ eventId }: { eventId: string }) => {
  const [seats, setSeats] = useState<any[]>([]);
  const [cart, setCart] = useState<string[]>([]);

  useEffect(() => {
    api.get(`/events/${eventId}/seats`).then((res) => setSeats(res.data));
    socket.emit('join_event_room', eventId);
    socket.on('seat_updated', (updatedSeat) => {
      setSeats((prev) => prev.map(s => s.id === updatedSeat.id ? { ...s, ...updatedSeat } : s));
    });

    return () => { socket.off('seat_updated'); };
  }, [eventId]);

  const handleSeatClick = async (eventSeatId: string, status: string) => {
    if (status !== 'AVAILABLE') return;

    try {
      await api.post('/bookings/hold', { eventSeatId });
      setCart(prev => [...prev, eventSeatId]);
    } catch (err) {
      alert('Seat is no longer available');
    }
  };

  const handleCheckout = async () => {
    try {
      await api.post('/bookings/confirm', { eventId, seatIds: cart, amount: cart.length * 50 });
      alert('Booking Successful! Check your email for the QR Code.');
      setCart([]);
    } catch (err) {
      alert('Checkout failed');
    }
  };

  return (
    <div className="p-8 bg-gray-900 min-h-screen text-white">
      <h2 className="text-3xl font-bold mb-8 text-center">Stage</h2>
      <div className="grid grid-cols-8 gap-4 max-w-4xl mx-auto">
        {seats.map((seat) => (
          <button
            key={seat.id}
            disabled={seat.status !== 'AVAILABLE'}
            onClick={() => handleSeatClick(seat.id, seat.status)}
            className={`p-4 rounded-md transition-all ${
              seat.status === 'AVAILABLE' ? 'bg-green-500 hover:bg-green-400' :
              seat.status === 'HELD' ? 'bg-yellow-500 cursor-not-allowed' :
              'bg-gray-700 cursor-not-allowed'
            }`}
          >
            {seat.seat.row}{seat.seat.column}
          </button>
        ))}
      </div>
      {cart.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-blue-600 p-4 text-center">
          <p className="mb-2">{cart.length} seats selected (Hold expires in 10 mins)</p>
          <button onClick={handleCheckout} className="bg-white text-blue-900 px-6 py-2 rounded font-bold">
            Checkout Now
          </button>
        </div>
      )}
    </div>
  );
};