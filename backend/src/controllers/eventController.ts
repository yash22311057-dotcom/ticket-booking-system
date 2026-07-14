import { Response } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import prisma from '../config/db';

export const createEvent = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, venue_id, start_time } = req.body;
    const organizerId = req.user!.id;
    const venue = await prisma.venue.findUnique({ where: { id: venue_id }, include: { seats: true } });
    if (!venue) { res.status(404).json({ error: 'Venue not found' }); return; }

    const event = await prisma.event.create({
      data: { title, venue_id, organizer_id: organizerId, start_time: new Date(start_time) },
    });

    const eventSeatsData = venue.seats.map(seat => ({
      event_id: event.id, seat_id: seat.id, status: 'AVAILABLE' as const
    }));
    await prisma.eventSeat.createMany({ data: eventSeatsData });

    res.status(201).json({ message: 'Event created', eventId: event.id });
  } catch (error) { res.status(500).json({ error: 'Internal server error' }); }
};

export const getEvents = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const events = await prisma.event.findMany({
      include: { venue: true }
    });
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getEventSeats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const seats = await prisma.eventSeat.findMany({ where: { event_id: id }, include: { seat: true } });
    res.json(seats);
  } catch (error) { res.status(500).json({ error: 'Internal server error' }); }
};