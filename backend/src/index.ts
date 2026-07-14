import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { Server } from 'socket.io';
import authRoutes from './routes/authRoutes';
import venueRoutes from './routes/venueRoutes';
import eventRoutes from './routes/eventRoutes';
import bookingRoutes from './routes/bookingRoutes';

dotenv.config();

const app = express();
const server = http.createServer(app);

export const io = new Server(server, { cors: { origin: '*' } });

app.use(helmet());
app.use(cors());
app.use(express.json());

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/venues', venueRoutes);
app.use('/api/v1/events', eventRoutes);
app.use('/api/v1/bookings', bookingRoutes);

io.on('connection', (socket) => {
  socket.on('join_event_room', (eventId) => {
    socket.join(`event_${eventId}`);
  });
});

server.listen(process.env.PORT || 5000, () => console.log('Server started.'));