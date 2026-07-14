import { Queue, Worker } from 'bullmq';
import prisma from '../config/db';
import { io } from '../index';
import nodemailer from 'nodemailer';
import QRCode from 'qrcode';

const connection = { host: process.env.REDIS_HOST || 'localhost', port: 6379 };

export const holdQueue = new Queue('bookingQueue', { connection });

const transporter = nodemailer.createTransport({
  host: 'smtp.ethereal.email',
  port: 587,
  auth: { user: 'test', pass: 'test' }
});

new Worker('bookingQueue', async job => {
  if (job.name === 'expireHold') {
    const { eventSeatId, eventId } = job.data;
    const seat = await prisma.eventSeat.findUnique({ where: { id: eventSeatId } });
    
    if (seat && seat.status === 'HELD') {
      const releasedSeat = await prisma.eventSeat.update({
        where: { id: eventSeatId },
        data: { status: 'AVAILABLE', hold_expires: null }
      });
      io.to(`event_${eventId}`).emit('seat_updated', releasedSeat);
      
      await processWaitlist(eventId, seat.seat_id);
    }
  }

  if (job.name === 'sendTicket') {
    const { bookingId, userId } = job.data;
    const user = await prisma.user.findUnique({ where: { id: userId } });
    const qrBuffer = await QRCode.toBuffer(`BookingRef:${bookingId}`);
    
    await transporter.sendMail({
      from: '"Ticket Booking" <noreply@tickets.com>',
      to: user?.email,
      subject: 'Your Ticket Confirmation',
      text: `Your booking reference is ${bookingId}.`,
      attachments: [{ filename: 'ticket.png', content: qrBuffer }]
    });
  }
}, { connection });

async function processWaitlist(eventId: string, seatId: string) {
  const seat = await prisma.seat.findUnique({ where: { id: seatId }});
  const nextInLine = await prisma.waitlist.findFirst({
    where: { event_id: eventId, category: seat?.category, status: 'PENDING' },
    orderBy: { created_at: 'asc' }
  });

  if (nextInLine) {
    await prisma.waitlist.update({
      where: { id: nextInLine.id },
      data: { status: 'OFFERED', offer_expires: new Date(Date.now() + 15 * 60000) }
    });
  }
}