import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path, { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

let db = null;

export async function getDb() {
  if (db) return db;
  try {
    const dbPath = join(__dirname, '../../../xyz_ai.db');
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database
    });
    await db.exec('PRAGMA journal_mode = WAL');
    await db.exec('PRAGMA foreign_keys = ON');
    return db;
  } catch (err) {
    console.error('Database connection failed:', err);
    throw err;
  }
}

export async function initDatabase() {
  const database = await getDb();

  await database.exec('PRAGMA foreign_keys = ON;');

  // ===== USERS TABLE =====
  await database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('student', 'parent', 'teacher', 'principal', 'admin')),
      class TEXT,
      parent_id TEXT,
      is_first_login BOOLEAN DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      is_active BOOLEAN DEFAULT 1,
      FOREIGN KEY (parent_id) REFERENCES users(id)
    );
  `);

  // ===== STUDENTS TABLE =====
  await database.exec(`
    CREATE TABLE IF NOT EXISTS students (
      id TEXT PRIMARY KEY,
      user_id TEXT UNIQUE NOT NULL,
      roll_number TEXT UNIQUE NOT NULL,
      class TEXT NOT NULL,
      section TEXT,
      date_of_birth DATE,
      gender TEXT CHECK(gender IN ('male', 'female', 'other')),
      blood_group TEXT,
      phone TEXT,
      address TEXT,
      emergency_contact TEXT,
      medical_notes TEXT,
      admission_date DATE,
      is_active BOOLEAN DEFAULT 1,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);

  // ===== ATTENDANCE TABLE =====
  await database.exec(`
    CREATE TABLE IF NOT EXISTS attendance (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      date DATE NOT NULL,
      status TEXT CHECK(status IN ('present', 'absent', 'late', 'half-day')),
      marked_by TEXT NOT NULL,
      remarks TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (student_id) REFERENCES students(id),
      FOREIGN KEY (marked_by) REFERENCES users(id),
      UNIQUE(student_id, date)
    );
  `);

  // ===== GRADES TABLE =====
  await database.exec(`
    CREATE TABLE IF NOT EXISTS grades (
      id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL,
      subject TEXT NOT NULL,
      exam_type TEXT CHECK(exam_type IN ('quarterly', 'half-yearly', 'annual', 'unit-test')),
      marks_obtained REAL,
      max_marks REAL DEFAULT 100,
      grade TEXT CHECK(grade IN ('A+', 'A', 'B+', 'B', 'C', 'D', 'F')),
      term TEXT,
      academic_year TEXT,
      remarks TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (student_id) REFERENCES students(id)
    );
  `);

  // ===== SUBJECTS TABLE =====
  await database.exec(`
    CREATE TABLE IF NOT EXISTS subjects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      code TEXT UNIQUE,
      class TEXT NOT NULL,
      teacher_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (teacher_id) REFERENCES users(id)
    );
  `);

  // ===== SESSIONS TABLE =====
  await database.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token TEXT UNIQUE,
      expires_at DATETIME,
      role TEXT,
      language TEXT DEFAULT 'en',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      last_active DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);

  // ===== MESSAGES TABLE =====
  await database.exec(`
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      sender_id TEXT,
      recipient_id TEXT,
      message TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      read BOOLEAN DEFAULT 0,
      session_id TEXT,
      user_id TEXT,
      role TEXT,
      content TEXT,
      language TEXT DEFAULT 'en',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // ===== ESCALATIONS TABLE =====
  await database.exec(`
    CREATE TABLE IF NOT EXISTS escalations (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      type TEXT CHECK(type IN ('teacher', 'management', 'counselor', 'low', 'normal', 'medium', 'high', 'urgent')),
      status TEXT CHECK(status IN ('pending', 'confirmed', 'completed', 'cancelled')) DEFAULT 'pending',
      reason TEXT,
      priority TEXT CHECK(priority IN ('low', 'medium', 'high', 'urgent', 'normal')) DEFAULT 'normal',
      assigned_to TEXT,
      resolved_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (assigned_to) REFERENCES users(id)
    );
  `);

  // ===== AUDIT LOG TABLE =====
  await database.exec(`
    CREATE TABLE IF NOT EXISTS audit_log (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      action TEXT NOT NULL,
      details TEXT,
      ip_address TEXT,
      user_agent TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);

  console.log('✅ Database schema initialized');
  await seedDatabase();
  return database;
}

export const initializeDatabase = initDatabase;

export async function seedDatabase() {
  const database = await getDb();
  const existingUsers = await database.get('SELECT COUNT(*) as count FROM users');
  if (existingUsers.count > 0) {
    console.log('📊 Database already seeded');
    return;
  }

  console.log('🌱 Seeding 36 students + 3 teachers...');

  const firstNames = [
    'Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Pranav', 'Dhruv', 'Krishna',
    'Shaurya', 'Ayaan', 'Aryan', 'Kabir', 'Reyansh', 'Aadvik', 'Anay', 'Ishaan', 'Anvay',
    'Ananya', 'Diya', 'Myra', 'Aaradhya', 'Anika', 'Aisha', 'Kavya', 'Ishita', 'Riya',
    'Sara', 'Anvi', 'Sia', 'Amaira', 'Advika', 'Saanvi', 'Aadhya', 'Nandini', 'Vanya'
  ];
  
  const lastNames = [
    'Sharma', 'Patel', 'Reddy', 'Singh', 'Kumar', 'Nair', 'Menon', 'Rao', 'Iyer',
    'Joshi', 'Desai', 'Mehta', 'Agarwal', 'Malhotra', 'Gupta', 'Jain', 'Srivastava'
  ];

  const classes = ['10A', '10B', '9A', '9B'];
  const sections = ['A', 'B'];
  const genders = ['male', 'female'];
  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
  
  const students = [];
  for (let i = 1; i <= 36; i++) {
    const rollNo = `CT${String(i).padStart(2, '0')}`;
    const classIndex = Math.floor((i - 1) / 9);
    const class_ = classes[classIndex];
    const section = sections[classIndex % 2];
    
    const firstName = firstNames[i - 1] || `Student${i}`;
    const lastName = lastNames[i % lastNames.length];
    const name = `${firstName} ${lastName}`;
    const email = `${rollNo.toLowerCase()}@school.edu`;
    
    const year = 2008 + Math.floor(Math.random() * 4);
    const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const dob = `${year}-${month}-${day}`;
    
    const gender = genders[i % 2];
    const bloodGroup = bloodGroups[i % bloodGroups.length];
    const phone = `+91 ${Math.floor(Math.random() * 9000000000 + 1000000000)}`;
    
    students.push({
      id: `user_${rollNo}`,
      email,
      name,
      role: 'student',
      class: class_,
      rollNo,
      section,
      dob,
      gender,
      bloodGroup,
      phone,
      admissionDate: '2024-06-01'
    });
  }

  const teachers = [
    {
      id: 'user_teacher_math',
      email: 'priya.nair@school.edu',
      name: 'Ms. Priya Nair',
      role: 'teacher',
      class: '10A',
      subject: 'Mathematics',
      code: 'MATH101'
    },
    {
      id: 'user_teacher_science',
      email: 'rajesh.kumar@school.edu',
      name: 'Mr. Rajesh Kumar',
      role: 'teacher',
      class: '10B',
      subject: 'Science',
      code: 'SCI101'
    },
    {
      id: 'user_teacher_english',
      email: 'sarah.joseph@school.edu',
      name: 'Ms. Sarah Joseph',
      role: 'teacher',
      class: '9A',
      subject: 'English',
      code: 'ENG101'
    }
  ];

  const principal = {
    id: 'user_principal',
    email: 'harpreet.singh@school.edu',
    name: 'Dr. Harpreet Singh',
    role: 'principal'
  };

  const admin = {
    id: 'user_admin',
    email: 'admin@school.edu',
    name: 'School Admin',
    role: 'admin'
  };

  console.log('📝 Creating users...');
  
  for (const teacher of teachers) {
    const passwordHash = await bcrypt.hash(teacher.id, 10);
    await database.run(`
      INSERT OR IGNORE INTO users (id, email, password_hash, name, role, class, is_first_login)
      VALUES (?, ?, ?, ?, ?, ?, 0)
    `, [teacher.id, teacher.email, passwordHash, teacher.name, teacher.role, teacher.class]);
  }

  const principalHash = await bcrypt.hash('principal123', 10);
  await database.run(`
    INSERT OR IGNORE INTO users (id, email, password_hash, name, role, is_first_login)
    VALUES (?, ?, ?, ?, ?, 0)
  `, [principal.id, principal.email, principalHash, principal.name, principal.role]);

  const adminHash = await bcrypt.hash('admin123', 10);
  await database.run(`
    INSERT OR IGNORE INTO users (id, email, password_hash, name, role, is_first_login)
    VALUES (?, ?, ?, ?, ?, 0)
  `, [admin.id, admin.email, adminHash, admin.name, admin.role]);

  for (const student of students) {
    const passwordHash = await bcrypt.hash(student.rollNo, 10);
    await database.run(`
      INSERT OR IGNORE INTO users (id, email, password_hash, name, role, class, is_first_login)
      VALUES (?, ?, ?, ?, ?, ?, 1)
    `, [student.id, student.email, passwordHash, student.name, student.role, student.class]);

    const studentId = `stu_${student.rollNo}`;
    await database.run(`
      INSERT OR IGNORE INTO students (
        id, user_id, roll_number, class, section, date_of_birth,
        gender, blood_group, phone, admission_date
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      studentId, student.id, student.rollNo, student.class, student.section,
      student.dob, student.gender, student.bloodGroup, student.phone,
      student.admissionDate
    ]);
  }

  console.log(`✅ ${students.length} students created`);
  console.log(`✅ ${teachers.length} teachers created`);
  console.log('✅ Principal and Admin created');

  const subjects = [
    { name: 'Mathematics', code: 'MATH101', class: '10A', teacher_id: 'user_teacher_math' },
    { name: 'Science', code: 'SCI101', class: '10A', teacher_id: 'user_teacher_math' },
    { name: 'English', code: 'ENG101', class: '10A', teacher_id: 'user_teacher_english' },
    { name: 'Social Studies', code: 'SOC101', class: '10A' },
    { name: 'Computer Science', code: 'CS101', class: '10A' },
    { name: 'Mathematics', code: 'MATH201', class: '10B', teacher_id: 'user_teacher_science' },
    { name: 'Science', code: 'SCI201', class: '10B', teacher_id: 'user_teacher_science' },
    { name: 'English', code: 'ENG201', class: '10B', teacher_id: 'user_teacher_english' },
    { name: 'Social Studies', code: 'SOC201', class: '10B' },
    { name: 'Computer Science', code: 'CS201', class: '10B' }
  ];

  for (const subject of subjects) {
    await database.run(`
      INSERT OR IGNORE INTO subjects (id, name, code, class, teacher_id)
      VALUES (?, ?, ?, ?, ?)
    `, [uuidv4(), subject.name, subject.code, subject.class, subject.teacher_id || null]);
  }

  console.log('📊 Generating attendance records...');
  const statuses = ['present', 'present', 'present', 'present', 'absent', 'late', 'half-day'];
  const today = new Date();
  let attendanceCount = 0;

  for (const student of students) {
    const studentId = `stu_${student.rollNo}`;
    
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      if (date.getDay() === 0 || date.getDay() === 6) continue;
      
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const teacherId = teachers[Math.floor(Math.random() * teachers.length)].id;
      
      await database.run(`
        INSERT OR IGNORE INTO attendance (id, student_id, date, status, marked_by)
        VALUES (?, ?, ?, ?, ?)
      `, [`att_${studentId}_${dateStr}`, studentId, dateStr, status, teacherId]);
      attendanceCount++;
    }
  }

  console.log(`✅ ${attendanceCount} attendance records created`);

  console.log('📝 Generating grades...');
  const examTypes = ['quarterly', 'half-yearly', 'annual', 'unit-test'];
  const subjectNames = ['Mathematics', 'Science', 'English', 'Social Studies', 'Computer Science'];
  const gradeValues = ['A+', 'A', 'B+', 'B', 'C'];
  let gradeCount = 0;

  for (const student of students) {
    const studentId = `stu_${student.rollNo}`;
    
    for (const subject of subjectNames) {
      const examType = examTypes[Math.floor(Math.random() * examTypes.length)];
      const marks = Math.floor(Math.random() * 30) + 70;
      const gradeIndex = marks >= 90 ? 0 : marks >= 80 ? 1 : marks >= 70 ? 2 : 3;
      const grade = gradeValues[gradeIndex] || 'C';
      
      await database.run(`
        INSERT OR IGNORE INTO grades (
          id, student_id, subject, exam_type, marks_obtained, max_marks, grade, academic_year
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        `grade_${studentId}_${subject}_${examType}`,
        studentId,
        subject,
        examType,
        marks,
        100,
        grade,
        '2024-25'
      ]);
      gradeCount++;
    }
  }

  console.log(`✅ ${gradeCount} grade records created`);
  console.log('🎉 Database seeding complete!');
}

/* ──────────────────────────────────────
   Helpers
   ────────────────────────────────────── */
export async function findUserByUsername(username) {
  const database = await getDb();
  const u = await database.get('SELECT * FROM users WHERE email = ? OR name = ?', [username, username]);
  if (!u) return null;
  return { ...u, display_name: u.name };
}

export async function findUserById(id) {
  const database = await getDb();
  const u = await database.get('SELECT * FROM users WHERE id = ?', [id]);
  if (!u) return null;
  return { ...u, display_name: u.name };
}

export async function getAllUsers() {
  const database = await getDb();
  const users = await database.all('SELECT * FROM users');
  return users.map(u => ({ ...u, display_name: u.name }));
}

export async function createSession(userId, language = 'en') {
  const database = await getDb();
  const id = uuidv4();
  await database.run(
    'INSERT INTO sessions (id, user_id, language) VALUES (?, ?, ?)',
    [id, userId, language]
  );
  return { id, user_id: userId, language };
}

export async function addMessage(sessionId, userId, role, content, language = 'en', metadata = {}) {
  const database = await getDb();
  const id = uuidv4();
  await database.run(
    'INSERT INTO messages (id, session_id, user_id, role, content, language) VALUES (?, ?, ?, ?, ?, ?)',
    [id, sessionId, userId, role, content, language]
  );
  await database.run('UPDATE sessions SET last_active = CURRENT_TIMESTAMP WHERE id = ?', [sessionId]);
  return { id, session_id: sessionId, role, content, language };
}

export async function getRecentMessages(sessionId, limit = 10) {
  const database = await getDb();
  const messages = await database.all('SELECT * FROM messages WHERE session_id = ? ORDER BY created_at DESC LIMIT ?', [sessionId, limit]);
  return messages.reverse();
}

export async function getSessionMessages(sessionId, limit = 50) {
  const database = await getDb();
  return database.all('SELECT * FROM messages WHERE session_id = ? ORDER BY created_at ASC LIMIT ?', [sessionId, limit]);
}

export async function createEscalation(sessionId, userId, reason, priority = 'normal') {
  const database = await getDb();
  const id = uuidv4();
  await database.run(
    'INSERT INTO escalations (id, user_id, type, reason, status, priority) VALUES (?, ?, ?, ?, ?, ?)',
    [id, userId, priority, reason, 'pending', priority]
  );
  return { id, user_id: userId, reason, status: 'pending' };
}

export async function getEscalationsByUser(userId) {
  const database = await getDb();
  return database.all('SELECT * FROM escalations WHERE user_id = ?', [userId]);
}

export async function getPendingEscalations() {
  const database = await getDb();
  return database.all("SELECT * FROM escalations WHERE status = 'pending'");
}

export async function updateEscalationStatus(id, status, notes) {
  const database = await getDb();
  await database.run('UPDATE escalations SET status = ? WHERE id = ?', [status, id]);
  return database.get('SELECT * FROM escalations WHERE id = ?', [id]);
}

export default { getDb, initDatabase, initializeDatabase, seedDatabase };
