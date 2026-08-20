import express from 'express';
import { loginUser, logoutUser, verifyToken, changePassword, resetStudentPassword, logAudit } from '../../services/authService.js';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import { getDb } from '../../db/database.js';

const router = express.Router();

// Debug endpoint - list students
router.get('/debug/users', async (req, res) => {
  try {
    const db = await getDb();
    const users = await db.all(`
      SELECT id, email, name, role, class, is_first_login 
      FROM users 
      WHERE role = 'student'
      ORDER BY email
    `);
    res.json({
      success: true,
      count: users.length,
      users: users.map(u => ({
        ...u,
        password: u.email.split('@')[0].toUpperCase()
      }))
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Reset student password (development only)
router.post('/reset-password', async (req, res) => {
  try {
    const { rollNumber } = req.body;
    if (!rollNumber) {
      return res.status(400).json({ error: 'Roll number required' });
    }
    
    const result = await resetStudentPassword(rollNumber);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Login endpoint
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ 
        success: false, 
        error: 'Email and password are required' 
      });
    }
    
    const result = await loginUser(email, password);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(401).json({
      success: false,
      error: error.message
    });
  }
});

// Verify token endpoint
router.get('/verify', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ 
        success: false, 
        error: 'No token provided' 
      });
    }
    
    const user = await verifyToken(token);
    res.json({
      success: true,
      data: { user }
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      error: error.message
    });
  }
});

// Logout endpoint
router.post('/logout', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (token) {
      await logoutUser(token);
    }
    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Change password
router.post('/change-password', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ 
        success: false, 
        error: 'No token provided' 
      });
    }
    
    const user = await verifyToken(token);
    const { oldPassword, newPassword } = req.body;
    
    await changePassword(user.id, oldPassword, newPassword);
    
    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

export default router;
