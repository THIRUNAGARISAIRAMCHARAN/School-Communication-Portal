import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '../db/database.js';

const JWT_SECRET = process.env.JWT_SECRET || 'xyz-ai-super-secret-key-2026';
const JWT_EXPIRY = '24h';

export async function loginUser(email, password) {
  const db = await getDb();
  
  const normalizedEmail = email.toLowerCase().trim();
  
  const user = await db.get(`
    SELECT id, email, password_hash, name, role, class, parent_id, is_active, is_first_login
    FROM users 
    WHERE lower(email) = lower(?) AND is_active = 1
  `, [normalizedEmail]);

  if (!user) {
    console.log(`❌ User not found: ${normalizedEmail}`);
    throw new Error('Invalid email or password');
  }

  console.log(`✅ User found: ${user.email} (${user.role})`);

  const isValid = await bcrypt.compare(password, user.password_hash);
  if (!isValid) {
    console.log(`❌ Invalid password for: ${user.email}`);
    throw new Error('Invalid email or password');
  }

  console.log(`✅ Password verified for: ${user.email}`);

  const token = jwt.sign(
    { 
      userId: user.id, 
      email: user.email, 
      role: user.role,
      name: user.name
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRY }
  );

  const sessionId = uuidv4();
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + 24);

  await db.run(`
    INSERT INTO sessions (id, user_id, token, expires_at)
    VALUES (?, ?, ?, ?)
  `, [sessionId, user.id, token, expiresAt.toISOString()]);

  await logAudit(user.id, 'login', 'User logged in');

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      class: user.class,
      parentId: user.parent_id,
      isFirstLogin: user.is_first_login === 1
    },
    isFirstLogin: user.is_first_login === 1
  };
}

export async function resetStudentPassword(rollNumber) {
  const db = await getDb();
  const email = `${rollNumber.toLowerCase()}@school.edu`;
  
  const user = await db.get(`
    SELECT id, email FROM users WHERE lower(email) = lower(?) AND role = 'student'
  `, [email]);
  
  if (!user) {
    throw new Error(`Student ${rollNumber} not found`);
  }
  
  const passwordHash = await bcrypt.hash(rollNumber, 10);
  await db.run(`
    UPDATE users SET password_hash = ?, is_first_login = 1 WHERE id = ?
  `, [passwordHash, user.id]);
  
  console.log(`✅ Password reset for ${rollNumber}: password = ${rollNumber}`);
  return { success: true, message: `Password reset to ${rollNumber}` };
}

export async function logoutUser(token) {
  const db = await getDb();
  await db.run('DELETE FROM sessions WHERE token = ?', [token]);
}

export async function verifyToken(token) {
  const db = await getDb();
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    
    const session = await db.get(
      'SELECT * FROM sessions WHERE token = ? AND expires_at > datetime("now")',
      [token]
    );
    
    if (!session) {
      throw new Error('Invalid or expired session');
    }
    
    const user = await db.get(`
      SELECT id, email, name, role, class, parent_id 
      FROM users WHERE id = ? AND is_active = 1
    `, [decoded.userId]);
    
    if (!user) {
      throw new Error('User not found');
    }
    
    return user;
  } catch (error) {
    throw new Error('Invalid token');
  }
}

export async function changePassword(userId, oldPassword, newPassword) {
  const db = await getDb();
  
  const user = await db.get('SELECT password_hash, is_first_login FROM users WHERE id = ?', [userId]);
  if (!user) {
    throw new Error('User not found');
  }
  
  const isValid = await bcrypt.compare(oldPassword, user.password_hash);
  if (!isValid) {
    throw new Error('Invalid current password');
  }
  
  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await db.run('UPDATE users SET password_hash = ?, is_first_login = 0 WHERE id = ?', [hashedPassword, userId]);
  
  await logAudit(userId, 'change_password', 'Password changed');
}

export async function logAudit(userId, action, details) {
  const db = await getDb();
  const id = uuidv4();
  await db.run(`
    INSERT INTO audit_log (id, user_id, action, details)
    VALUES (?, ?, ?, ?)
  `, [id, userId, action, details]);
}

export default {
  loginUser,
  resetStudentPassword,
  logoutUser,
  verifyToken,
  changePassword,
  logAudit
};
