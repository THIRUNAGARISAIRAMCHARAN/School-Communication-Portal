import { v4 as uuidv4 } from 'uuid';
import { getDb } from '../db/database.js';
import { processChatMessage } from '../services/llmService.js';

// Store active users and their socket IDs
const activeUsers = new Map(); // userId -> socketId
const userSockets = new Map(); // socketId -> userId

export function chatHandler(io, socket) {
  console.log(`🔌 New connection: ${socket.id}`);

  // Register user
  socket.on('register', async (data) => {
    const { userId, role, name } = data;
    
    activeUsers.set(userId, socket.id);
    userSockets.set(socket.id, userId);
    
    socket.userId = userId;
    socket.role = role;
    socket.name = name;
    
    console.log(`✅ User registered: ${name} (${role}) - ${userId}`);
    
    socket.emit('registered', { 
      success: true, 
      message: `Connected as ${name}` 
    });
    
    io.emit('user-online', { 
      userId, 
      name, 
      role, 
      online: true 
    });
  });

  // Handle Automated School Helper Queries (chat-message)
  socket.on('chat-message', async (data) => {
    const { message, userId, role = 'student', language = 'en', history = [] } = data;
    
    if (!message || !message.trim()) return;

    socket.emit('typing', { isTyping: true });

    try {
      const response = await processChatMessage({
        message,
        userId: userId || socket.userId || 'guest',
        role: role || socket.role || 'student',
        language,
        sessionId: socket.id,
        history
      });

      socket.emit('chat-response', {
        message: response.message || response.content,
        content: response.message || response.content,
        role: 'assistant',
        timestamp: new Date().toISOString()
      });
    } catch (err) {
      console.error('School Helper error:', err);
      socket.emit('chat-response', {
        message: "I'm currently unable to fetch that data. Please try again in a moment.",
        content: "I'm currently unable to fetch that data. Please try again in a moment.",
        role: 'assistant',
        timestamp: new Date().toISOString()
      });
    } finally {
      socket.emit('typing', { isTyping: false });
    }
  });

  // Handle Direct Real-time Messaging between users
  socket.on('direct-message', async (data) => {
    const { recipientId, message, recipientRole, senderId, senderName, senderRole } = data;
    
    console.log(`📨 Message from ${senderName} (${senderRole}) to ${recipientId}: ${message}`);
    
    const isAllowed = validateCommunication(senderRole, recipientRole);
    if (!isAllowed) {
      socket.emit('message-error', {
        error: 'You are not authorized to communicate with this user',
        message: `❌ ${senderRole} cannot talk to ${recipientRole}`
      });
      return;
    }
    
    const recipientSocketId = activeUsers.get(recipientId);
    const messageObj = {
      id: uuidv4(),
      senderId,
      senderName,
      senderRole,
      recipientId,
      recipientRole,
      message,
      timestamp: new Date().toISOString(),
      read: false
    };
    
    try {
      const db = await getDb();
      await db.run(`
        INSERT INTO messages (id, sender_id, recipient_id, message, timestamp, read)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [messageObj.id, senderId, recipientId, message, messageObj.timestamp, 0]);
    } catch (error) {
      console.error('Error storing message:', error);
    }
    
    if (recipientSocketId) {
      io.to(recipientSocketId).emit('new-message', messageObj);
      socket.emit('message-sent', { 
        success: true, 
        message: 'Message delivered',
        data: messageObj
      });
    } else {
      socket.emit('message-sent', {
        success: true,
        message: 'Message sent (recipient offline)',
        data: messageObj,
        offline: true
      });
    }
  });

  // Get conversation history
  socket.on('get-conversation', async (data) => {
    const { userId, otherUserId } = data;
    
    try {
      const db = await getDb();
      const messages = await db.all(`
        SELECT * FROM messages 
        WHERE (sender_id = ? AND recipient_id = ?) 
           OR (sender_id = ? AND recipient_id = ?)
        ORDER BY timestamp ASC
        LIMIT 50
      `, [userId, otherUserId, otherUserId, userId]);
      
      socket.emit('conversation-history', { 
        messages: messages || [], 
        otherUserId 
      });
    } catch (error) {
      console.error('Error fetching conversation:', error);
      socket.emit('conversation-error', { error: 'Failed to fetch messages' });
    }
  });

  // Get online users
  socket.on('get-online-users', () => {
    const onlineUsers = [];
    for (const [userId, socketId] of activeUsers) {
      const sock = io.sockets.sockets.get(socketId);
      if (sock) {
        onlineUsers.push({
          userId: sock.userId,
          name: sock.name,
          role: sock.role,
          online: true
        });
      }
    }
    socket.emit('online-users', onlineUsers);
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    const userId = userSockets.get(socket.id);
    if (userId) {
      activeUsers.delete(userId);
      userSockets.delete(socket.id);
      
      io.emit('user-offline', { 
        userId, 
        online: false 
      });
      
      console.log(`❌ User disconnected: ${userId}`);
    }
  });
}

export function initializeSocket(io) {
  io.on('connection', (socket) => {
    chatHandler(io, socket);
  });
  console.log('🔌 Socket.io handler initialized for School Helper & Direct Messaging');
}

function validateCommunication(senderRole, recipientRole) {
  const rules = {
    'student': ['admin'],
    'teacher': ['admin', 'student'],
    'admin': ['student', 'teacher', 'principal']
  };
  
  if (recipientRole === 'admin') return true;
  const allowedRoles = rules[senderRole] || [];
  return allowedRoles.includes(recipientRole);
}

export default { initializeSocket, chatHandler };
