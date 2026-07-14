import { Response } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import prisma from '../config/db';
import { holdQueue } from '../workers/queue';
import { io } from '../index';

export const holdSeat = async (req: AuthRequest, res: Response): Promise<void> => {
  const { eventSeatId } = req.body;
  try {
    const result = await prisma.$transaction(async (tx) => {
      const seatLookup = await tx.$queryRaw<any[]>`
        SELECT * FROM "EventSeat" WHERE id = ${eventSeatId} FOR UPDATE
      `;
      if (!seatLookup.length || seatLookup[0].status !== 'AVAILABLE') {
        throw new Error('Seat is no longer available');
      }

      const holdExpiry = new Date(Date.now() + 10 * 60000);
      const updatedSeat = await tx.eventSeat.update({
        where: { id: eventSeatId },
        data: { status: 'HELD', hold_expires: holdExpiry }
      });
      return updatedSeat;
    });

    await holdQueue.add('expireHold', { eventSeatId: result.id, eventId: result.event_id }, { delay: 10 * 60000 });
    io.to(`event_${result.event_id}`).emit('seat_updated', result);

    res.json({ message: 'Seat held successfully', seat: result });
  } catch (error: any) {
    res.status(409).json({ error: error.message });
  }
};

export const confirmBooking = async (req: AuthRequest, res: Response): Promise<void> => {
  const { eventId, seatIds, amount } = req.body;
  const userId = req.user!.id;
  try {
    const booking = await prisma.$transaction(async (tx) => {
      const newBooking = await tx.booking.create({
        data: { user_id: userId, event_id: eventId, total_amount: amount }
      });
      
      const updatedSeats = await Promise.all(seatIds.map((id: string) => 
        tx.eventSeat.update({
          where: { id },
          data: { status: 'BOOKED', booking_id: newBooking.id, hold_expires: null }
        })
      ));
      return { newBooking, updatedSeats };
    });

    booking.updatedSeats.forEach(seat => io.to(`event_${eventId}`).emit('seat_updated', seat));
    await holdQueue.add('sendTicket', { bookingId: booking.newBooking.id, userId });

    res.json({ message: 'Booking confirmed', booking: booking.newBooking });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error during checkout' });
  }
};