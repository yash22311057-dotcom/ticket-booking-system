import { Response } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import prisma from '../config/db';

export const createVenue = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, location, rows, seatsPerRow, premiumRows } = req.body;
    const adminId = req.user!.id;
    const venue = await prisma.venue.create({ data: { name, location, created_by: adminId } });
    const seatData = [];
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

    for (let i = 0; i < rows; i++) {
      const rowLetter = alphabet[i] || `R${i}`;
      const category = i < premiumRows ? 'PREMIUM' : 'STANDARD';
      for (let j = 1; j <= seatsPerRow; j++) {
        seatData.push({ venue_id: venue.id, row: rowLetter, column: j, category: category });
      }
    }
    await prisma.seat.createMany({ data: seatData });
    res.status(201).json({ message: 'Venue created', venueId: venue.id });
  } catch (error) { res.status(500).json({ error: 'Internal server error' }); }
};

export const getVenues = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const venues = await prisma.venue.findMany({ include: { _count: { select: { seats: true } } } });
    res.json(venues);
  } catch (error) { res.status(500).json({ error: 'Internal server error' }); }
};