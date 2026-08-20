import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import { getDb } from '../../db/database.js';
import { verifyToken } from '../../services/authService.js';

const router = express.Router();

// Middleware to verify teacher/principal/admin access
async function verifyTeacherAccess(req, res, next) {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ success: false, error: 'No token provided' });
    }
    
    const user = await verifyToken(token);
    if (!['teacher', 'principal', 'admin'].includes(user.role)) {
      return res.status(403).json({ success: false, error: 'Unauthorized access' });
    }
    
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ success: false, error: error.message });
  }
}

// Get all students (with filters)
router.get('/', verifyTeacherAccess, async (req, res) => {
  try {
    const db = await getDb();
    const { class: className, search } = req.query;
    
    let query = `
      SELECT 
        u.id, u.name, u.email, u.role,
        s.roll_number, s.class, s.section, s.date_of_birth,
        s.gender, s.phone, s.emergency_contact, s.admission_date,
        s.is_active
      FROM users u
      JOIN students s ON u.id = s.user_id
      WHERE u.role = 'student'
    `;
    
    const params = [];
    
    if (className) {
      query += ' AND s.class = ?';
      params.push(className);
    }
    
    if (search) {
      query += ' AND (u.name LIKE ? OR s.roll_number LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    
    query += ' ORDER BY s.class, u.name';
    
    const students = await db.all(query, params);
    
    res.json({
      success: true,
      data: students
    });
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Add new student
router.post('/', verifyTeacherAccess, async (req, res) => {
  try {
    const db = await getDb();
    const {
      name,
      email,
      password,
      class: className,
      section,
      rollNumber,
      dateOfBirth,
      gender,
      bloodGroup,
      phone,
      emergencyContact,
      address,
      medicalNotes,
      admissionDate
    } = req.body;

    // Validate required fields
    if (!name || !email || !password || !className || !rollNumber) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: name, email, password, class, rollNumber'
      });
    }

    // Check if email exists
    const existingUser = await db.get('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'Email already registered'
      });
    }

    // Check if roll number exists
    const existingRoll = await db.get('SELECT id FROM students WHERE roll_number = ?', [rollNumber]);
    if (existingRoll) {
      return res.status(400).json({
        success: false,
        error: 'Roll number already exists'
      });
    }

    const userId = `user_${uuidv4().slice(0, 8)}`;
    const studentId = `stu_${uuidv4().slice(0, 8)}`;
    const hashedPassword = await bcrypt.hash(password, 10);

    // Start transaction
    await db.run('BEGIN TRANSACTION');

    try {
      // Insert user
      await db.run(`
        INSERT INTO users (id, email, password_hash, name, role, class)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [userId, email, hashedPassword, name, 'student', className]);

      // Insert student
      await db.run(`
        INSERT INTO students (
          id, user_id, roll_number, class, section, 
          date_of_birth, gender, blood_group, phone, 
          emergency_contact, address, medical_notes, admission_date
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        studentId, userId, rollNumber, className, section || null,
        dateOfBirth || null, gender || null, bloodGroup || null,
        phone || null, emergencyContact || null, address || null,
        medicalNotes || null, admissionDate || new Date().toISOString().split('T')[0]
      ]);

      await db.run('COMMIT');

      // Log audit
      await logAudit(req.user.id, 'add_student', `Added student: ${name} (${rollNumber})`);

      res.status(201).json({
        success: true,
        message: 'Student added successfully',
        data: {
          id: userId,
          name,
          email,
          class: className,
          rollNumber
        }
      });

    } catch (error) {
      await db.run('ROLLBACK');
      throw error;
    }

  } catch (error) {
    console.error('Error adding student:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Update student
router.put('/:studentId', verifyTeacherAccess, async (req, res) => {
  try {
    const db = await getDb();
    const { studentId } = req.params;
    const updates = req.body;
    
    // Get student
    const student = await db.get(`
      SELECT u.id, u.name, u.email, s.id as student_id
      FROM users u
      JOIN students s ON u.id = s.user_id
      WHERE u.id = ? AND u.role = 'student'
    `, [studentId]);
    
    if (!student) {
      return res.status(404).json({
        success: false,
        error: 'Student not found'
      });
    }

    // Update user fields
    const userFields = ['name', 'email'];
    const studentFields = ['class', 'section', 'phone', 'emergency_contact', 'address', 'medical_notes', 'is_active'];
    
    const userUpdates = [];
    const studentUpdates = [];
    const params = [];

    for (const field of userFields) {
      if (updates[field] !== undefined) {
        userUpdates.push(`${field} = ?`);
        params.push(updates[field]);
      }
    }

    for (const field of studentFields) {
      if (updates[field] !== undefined) {
        studentUpdates.push(`${field} = ?`);
        params.push(updates[field]);
      }
    }

    // Add updated_at
    userUpdates.push('updated_at = CURRENT_TIMESTAMP');
    studentUpdates.push('updated_at = CURRENT_TIMESTAMP');

    if (userUpdates.length > 1) {
      params.push(studentId);
      await db.run(`
        UPDATE users SET ${userUpdates.join(', ')} WHERE id = ?
      `, params.slice(0, -1));
    }

    if (studentUpdates.length > 1) {
      const studentParams = params.slice(0, -1);
      studentParams.push(student.student_id);
      await db.run(`
        UPDATE students SET ${studentUpdates.join(', ')} WHERE id = ?
      `, studentParams);
    }

    await logAudit(req.user.id, 'update_student', `Updated student: ${student.name}`);

    res.json({
      success: true,
      message: 'Student updated successfully'
    });

  } catch (error) {
    console.error('Error updating student:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Delete student (soft delete)
router.delete('/:studentId', verifyTeacherAccess, async (req, res) => {
  try {
    const db = await getDb();
    const { studentId } = req.params;
    
    // Check if user exists and is student
    const student = await db.get(`
      SELECT u.id, u.name FROM users u
      WHERE u.id = ? AND u.role = 'student' AND u.is_active = 1
    `, [studentId]);
    
    if (!student) {
      return res.status(404).json({
        success: false,
        error: 'Student not found'
      });
    }

    // Soft delete (deactivate)
    await db.run('UPDATE users SET is_active = 0 WHERE id = ?', [studentId]);
    await db.run('UPDATE students SET is_active = 0 WHERE user_id = ?', [studentId]);

    await logAudit(req.user.id, 'delete_student', `Deleted student: ${student.name}`);

    res.json({
      success: true,
      message: 'Student deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting student:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get student details with attendance and grades
router.get('/:studentId/details', verifyTeacherAccess, async (req, res) => {
  try {
    const db = await getDb();
    const { studentId } = req.params;
    
    // Get student details
    const student = await db.get(`
      SELECT 
        u.id, u.name, u.email,
        s.roll_number, s.class, s.section, s.date_of_birth,
        s.gender, s.phone, s.emergency_contact, s.address,
        s.medical_notes, s.admission_date, s.is_active
      FROM users u
      JOIN students s ON u.id = s.user_id
      WHERE u.id = ? AND u.role = 'student'
    `, [studentId]);
    
    if (!student) {
      return res.status(404).json({
        success: false,
        error: 'Student not found'
      });
    }

    // Get attendance (last 30 days)
    const attendance = await db.all(`
      SELECT date, status, remarks, marked_by,
             (SELECT name FROM users WHERE id = attendance.marked_by) as marked_by_name
      FROM attendance
      WHERE student_id = (SELECT id FROM students WHERE user_id = ?)
      ORDER BY date DESC
      LIMIT 30
    `, [studentId]);

    // Get grades
    const grades = await db.all(`
      SELECT subject, exam_type, marks_obtained, max_marks, grade, term, academic_year
      FROM grades
      WHERE student_id = (SELECT id FROM students WHERE user_id = ?)
      ORDER BY created_at DESC
    `, [studentId]);

    res.json({
      success: true,
      data: {
        student,
        attendance,
        grades,
        attendanceSummary: {
          total: attendance.length,
          present: attendance.filter(a => a.status === 'present').length,
          absent: attendance.filter(a => a.status === 'absent').length,
          late: attendance.filter(a => a.status === 'late').length,
          percentage: attendance.length > 0 
            ? ((attendance.filter(a => a.status === 'present').length / attendance.length) * 100).toFixed(1)
            : 0
        }
      }
    });

  } catch (error) {
    console.error('Error fetching student details:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

async function logAudit(userId, action, details) {
  const db = await getDb();
  const id = uuidv4();
  await db.run(`
    INSERT INTO audit_log (id, user_id, action, details)
    VALUES (?, ?, ?, ?)
  `, [id, userId, action, details]);
}

export default router;
