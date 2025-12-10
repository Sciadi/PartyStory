import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { setupSocketHandlers } from './socket-handlers.js';

const app = express();
const httpServer = createServer(app);

// Configurazione CORS
app.use(cors());

// Socket.io setup
const io = new Server(httpServer, {
  cors: {
    origin: process.env.NODE_ENV === 'production' 
      ? [
          "https://partystory.vercel.app",
          "https://party-story.vercel.app", 
          /^https:\/\/partystory-[a-z0-9]+-sciadi\.vercel\.app$/,
          /^https:\/\/party-story-[a-z0-9]+-sciadi\.vercel\.app$/
        ]
      : ["http://localhost:5174", "http://localhost:5173", /^http:\/\/192\.168\.\d+\.\d+:517[34]$/],
    methods: ["GET", "POST"],
    credentials: true
  },
  transports: ['websocket', 'polling'],
  pingTimeout: 60000,
  pingInterval: 25000
});

// Setup socket handlers
setupSocketHandlers(io);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

const PORT = process.env.PORT || 3000;

httpServer.listen(PORT, () => {
  console.log(`🎮 PartyStory Server listening on port ${PORT}`);
  console.log(`🔌 Socket.io ready for connections`);
});
