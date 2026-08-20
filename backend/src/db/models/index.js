// Re-export everything from database.js for convenience
export {
  initializeDatabase,
  seedDatabase,
  findUserByUsername,
  findUserById,
  getAllUsers,
  createSession,
  getSession,
  endSession,
  addMessage,
  getSessionMessages,
  getRecentMessages,
  createEscalation,
  getEscalation,
  updateEscalationStatus,
  getPendingEscalations,
  getEscalationsByUser,
} from '../database.js';

export { default as db } from '../database.js';
