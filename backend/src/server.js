import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { initializeDatabase as initDatabase } from './db/database.js';
import { apiRateLimiter, sanitizeInput, detectSqlInjection } from './api/middleware/security.js';
import { initializeSocket as chatHandler } from './socket/index.js';
import authRoutes from './api/routes/auth.js';
import studentRoutes from './api/routes/students.js';
import chatRoutes from './api/routes/chat.js';
import escalationRoutes from './api/routes/escalation.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

// ===== API KEY VALIDATION =====
console.log('\n🔐 ===== API KEY STATUS =====');
if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here') {
  console.log('✅ OpenAI API Key: LOADED');
  console.log('   → AI responses will be REAL');
} else {
  console.log('⚠️  OpenAI API Key: MISSING or INVALID');
  console.log('   → Using MOCK MODE (predefined responses)');
}

if (process.env.ELEVENLABS_API_KEY && process.env.ELEVENLABS_API_KEY !== 'your_elevenlabs_key_here') {
  console.log('✅ ElevenLabs API Key: LOADED');
  console.log('   → High-quality voice output enabled');
} else {
  console.log('⚠️  ElevenLabs API Key: MISSING or INVALID');
  console.log('   → Using Web Speech API for voice');
}
console.log('=================================\n');

// Security middleware
app.use(helmet({ contentSecurityPolicy: false })); // Disable CSP blocking inline scripts in dev

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});
app.use('/api', limiter);

// Middleware
app.use(cors());
app.use(express.json());
app.use(sanitizeInput);
app.use(detectSqlInjection);
app.use(apiRateLimiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/escalation', escalationRoutes);

// Root API info endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'XYZ AI API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      students: '/api/students',
      chat: '/api/chat',
      escalation: '/api/escalation'
    }
  });
});

// Health check with API status
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    database: 'connected',
    services: {
      openai: process.env.OPENAI_API_KEY ? 'configured' : 'mock_mode',
      elevenlabs: process.env.ELEVENLABS_API_KEY ? 'configured' : 'fallback'
    },
    port: process.env.PORT || 5001
  });
});

// Socket.io
chatHandler(io);

// Initialize Database and Start Server
const PORT = process.env.PORT || 5001;

async function startServer() {
  try {
    await initDatabase();
    console.log('✅ Database initialized successfully');
    
    httpServer.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📍 API URL: http://localhost:${PORT}`);
      console.log(`🔌 WebSocket: ws://localhost:${PORT}`);
      console.log('\n📊 Health Check: http://localhost:' + PORT + '/api/health\n');
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
