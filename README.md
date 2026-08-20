# 🏫 School Communication Portal

<div align="center">

[![Version](https://img.shields.io/badge/version-2.0.0-blue.svg)](https://github.com/THIRUNAGARISAIRAMCHARAN/School-Communication-Portal)
[![Node](https://img.shields.io/badge/node-18.x-green.svg)](https://nodejs.org/)
[![Next.js](https://img.shields.io/badge/Next.js-14.x-black.svg)](https://nextjs.org/)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](http://makeapullrequest.com)

**A comprehensive school management platform with real-time communication, AI-powered assistance, and multi-language voice support.**

[🚀 Live Demo](https://your-demo-url.com) · [📖 Documentation](#) · [🐛 Report Bug](#) · [✨ Request Feature](#)

</div>

---

## 📋 Table of Contents

- [About The Project](#-about-the-project)
- [Key Features](#-key-features)
- [Architecture](#-architecture)
- [Technology Stack](#-technology-stack)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Environment Variables](#-environment-variables)
- [Running the Application](#-running-the-application)
- [User Credentials](#-user-credentials)
- [API Documentation](#-api-documentation)
- [Database Schema](#-database-schema)
- [Project Structure](#-project-structure)
- [Security Features](#-security-features)
- [Deployment](#-deployment)
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)
- [License](#-license)
- [Acknowledgments](#-acknowledgments)

---

## 📖 About The Project

The **School Communication Portal** is a modern, full-stack school management platform designed to streamline communication between students, teachers, and administration. It combines real-time messaging, AI-powered assistance, and comprehensive student data management in a single, intuitive interface.

### 🎯 Key Goals

- **Simplify Communication**: Enable seamless real-time messaging between all school stakeholders
- **Automate Routine Tasks**: AI-powered school helper for attendance, grades, and analytics
- **Multi-Language Support**: Voice and text support in 11 Indian languages
- **Secure & Scalable**: Enterprise-grade security with role-based access control
- **Production Ready**: Docker support, comprehensive logging, and monitoring

---

## ✨ Key Features

### 👥 User Management
- **36 Students** with unique roll numbers (CT01-CT36)
- **3 Teachers** (Mathematics, Science, English)
- **Principal** with full analytics access
- **Admin** with system-wide management

### 💬 Communication
- **Real-time Messaging**: Socket.IO powered instant messaging
- **Role-Based Communication**:
  - Students → Admin only
  - Teachers → Students & Admin
  - Admin → Everyone (Students, Teachers, Principal)
- **Online/Offline Status**: Real-time presence detection
- **Message History**: Persistent storage with timestamps

### 🤖 School Helper (AI-Powered)
- **Attendance Queries**: "What is my attendance?"
- **Grade Management**: "Show my grades"
- **Mark Attendance**: "Mark Rahul absent today"
- **School Analytics**: "What is the overall attendance?"
- **Natural Language Processing**: Powered by OpenAI GPT-4
- **Multi-Language**: 11 Indian languages supported

### 🎤 Voice Recognition
- **Speech-to-Text**: Real-time voice input in 11 languages
- **Text-to-Speech**: Natural voice output for responses
- **Language Support**: English, Hindi, Tamil, Telugu, Marathi, Bengali, Gujarati, Punjabi, Kannada, Malayalam, Urdu
- **Visual Feedback**: Real-time transcript preview, pulse animation

### 📊 Data Management
- **Attendance Tracking**: 30 days of attendance history per student
- **Grade Management**: 5 subjects × 4 exam types
- **Student Profiles**: Complete student information with roll numbers
- **School Analytics**: Real-time attendance and performance metrics

### 🎨 User Interface
- **Modern Glassmorphism Design**: Clean, professional UI
- **Role-Based Dashboards**: Personalized views for each user type
- **Responsive Design**: Works on desktop, tablet, and mobile
- **3D Avatar**: Interactive assistant with expressions

### 🔒 Security
- **JWT Authentication**: Secure token-based authentication
- **bcrypt Password Hashing**: Industry-standard password protection
- **Rate Limiting**: Prevents brute force attacks
- **Audit Logging**: Complete action tracking
- **Role-Based Access Control**: Strict permission enforcement

---

## 🏗️ Architecture

```text
┌─────────────────────────────────────────────────────────────┐
│                 School Communication Portal                 │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌───────────────────────┐     ┌───────────────────────────┐  │
│  │   Frontend (Next.js)  │     │     Backend (Node.js)     │  │
│  ├───────────────────────┤     ├───────────────────────────┤  │
│  │ • React Components    │     │ • Express.js API          │  │
│  │ • Tailwind CSS        │     │ • Socket.IO Server        │  │
│  │ • Three.js (Avatar)   │     │ • OpenAI Integration      │  │
│  │ • Web Speech API      │     │ • SQLite Database         │  │
│  │ • Socket.IO Client    │     │ • JWT Auth                │  │
│  └───────────────────────┘     └───────────────────────────┘  │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐  │
│  │                       Services                        │  │
│  ├───────────────────────────────────────────────────────┤  │
│  │  School Helper   │   Direct Messaging   │ Voice/Avatar│  │
│  └───────────────────────────────────────────────────────┘  │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐  │
│  │                   Database (SQLite)                   │  │
│  ├───────────────────────────────────────────────────────┤  │
│  │  Users  │  Students  │  Attendance  │  Grades │Messages│  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Technology Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| **Next.js 14** | React framework with App Router |
| **React 18** | UI components |
| **Tailwind CSS** | Styling and responsive design |
| **Three.js** | 3D avatar rendering |
| **Socket.IO Client** | Real-time communication |
| **Axios** | HTTP client for API calls |

### Backend
| Technology | Purpose |
|------------|---------|
| **Node.js 18** | JavaScript runtime |
| **Express.js** | Web framework |
| **Socket.IO** | WebSocket server |
| **SQLite3** | Lightweight database |
| **OpenAI GPT-4** | AI-powered school helper |
| **JWT** | Authentication |
| **bcrypt** | Password hashing |

### Development & Deployment
| Technology | Purpose |
|------------|---------|
| **Docker** | Containerization |
| **Git** | Version control |
| **Nodemon** | Development auto-reload |
| **Concurrently** | Run multiple services |

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18.x or higher)
- **npm** (v9.x or higher)
- **Git** (for cloning)
- **Docker** (optional, for containerized deployment)
- **Browser** (Chrome recommended for voice features)

---

## 🔧 Installation

### 1. Clone the Repository

```bash
git clone https://github.com/THIRUNAGARISAIRAMCHARAN/School-Communication-Portal.git
cd school-communication-portal
```

### 2. Install Dependencies

```bash
# Install all dependencies (backend + frontend)
npm run install:all
```

Or manually:

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 3. Configure Environment Variables

#### Backend (`backend/.env`)

```env
# OpenAI API Key (Required for AI features)
OPENAI_API_KEY=sk-proj-your-actual-key-here

# Server Configuration
NODE_ENV=development
PORT=5001
FRONTEND_URL=http://localhost:3000

# Security
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Database
DATABASE_URL=./data/school.db
```

#### Frontend (`frontend/.env.local`)

```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:5001
NEXT_PUBLIC_WS_URL=ws://localhost:5001

# Feature Flags
NEXT_PUBLIC_AVATAR_MODE=mock
```

---

## 🚀 Running the Application

### Development Mode

```bash
# From the root directory
npm run dev
```

This starts:
- **Backend**: http://localhost:5001
- **Frontend**: http://localhost:3000

### Production Mode

```bash
# Build frontend
cd frontend
npm run build

# Start in production
npm run start
```

### Individual Services

```bash
# Backend only
cd backend
npm run dev

# Frontend only
cd frontend
npm run dev
```

### Docker Deployment

```bash
# Build and start all services
docker-compose up -d --build

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

---

## 👤 User Credentials

### Students (Password = Roll Number)
| Roll No | Email | Password |
|---|---|---|
| CT01 | `ct01@school.edu` | `CT01` |
| CT02 | `ct02@school.edu` | `CT02` |
| CT03 | `ct03@school.edu` | `CT03` |
| ... | ... | ... |
| CT36 | `ct36@school.edu` | `CT36` |

### Teachers
| Subject | Email | Password |
|---|---|---|
| Mathematics | `priya.nair@school.edu` | `user_teacher_math` |
| Science | `rajesh.kumar@school.edu` | `user_teacher_science` |
| English | `sarah.joseph@school.edu` | `user_teacher_english` |

### Leadership
| Role | Email | Password |
|---|---|---|
| Principal | `harpreet.singh@school.edu` | `principal123` |
| Admin | `admin@school.edu` | `admin123` |

> **Note**: First-time student logins will be prompted to change their password from their roll number to a new secure password.

---

## 📡 API Documentation

### Authentication Endpoints
| Endpoint | Method | Description |
|---|---|---|
| `/api/auth/login` | `POST` | Login with email/password |
| `/api/auth/verify` | `GET` | Verify JWT token |
| `/api/auth/logout` | `POST` | Logout user |
| `/api/auth/change-password` | `POST` | Change user password |

### Student Management
| Endpoint | Method | Description |
|---|---|---|
| `/api/students` | `GET` | List all students (Teacher/Admin) |
| `/api/students` | `POST` | Add new student (Teacher/Admin) |
| `/api/students/:id` | `PUT` | Update student |
| `/api/students/:id` | `DELETE` | Soft delete student |
| `/api/students/:id/details` | `GET` | Get student details with attendance & grades |

### Health Check
| Endpoint | Method | Description |
|---|---|---|
| `/api/health` | `GET` | Service health status |

### WebSocket Events
| Event | Direction | Description |
|---|---|---|
| `register` | Client → Server | Register user connection |
| `direct-message` | Client → Server | Send direct message |
| `new-message` | Server → Client | Receive new message |
| `chat-message` | Client → Server | School Helper query |
| `chat-response` | Server → Client | School Helper response |
| `user-online` | Server → Client | User came online |
| `user-offline` | Server → Client | User went offline |

---

## 🗄️ Database Schema

```sql
-- Users
CREATE TABLE users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT CHECK(role IN ('student', 'parent', 'teacher', 'principal', 'admin')),
    class TEXT,
    parent_id TEXT,
    is_first_login BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT 1,
    FOREIGN KEY (parent_id) REFERENCES users(id)
);

-- Students
CREATE TABLE students (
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

-- Attendance
CREATE TABLE attendance (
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

-- Grades
CREATE TABLE grades (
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

-- Messages
CREATE TABLE messages (
    id TEXT PRIMARY KEY,
    sender_id TEXT NOT NULL,
    recipient_id TEXT NOT NULL,
    message TEXT NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    read BOOLEAN DEFAULT 0,
    FOREIGN KEY (sender_id) REFERENCES users(id),
    FOREIGN KEY (recipient_id) REFERENCES users(id)
);

-- Sessions
CREATE TABLE sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    token TEXT UNIQUE NOT NULL,
    expires_at DATETIME NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Audit Log
CREATE TABLE audit_log (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    action TEXT NOT NULL,
    details TEXT,
    ip_address TEXT,
    user_agent TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);
```

---

## 📁 Project Structure

```text
school-communication-portal/
├── backend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── routes/
│   │   │   │   ├── auth.js
│   │   │   │   ├── chat.js
│   │   │   │   ├── students.js
│   │   │   │   └── escalation.js
│   │   │   └── middleware/
│   │   │       ├── auth.js
│   │   │       └── security.js
│   │   ├── services/
│   │   │   ├── authService.js
│   │   │   ├── llmService.js
│   │   │   └── toolService.js
│   │   ├── agents/
│   │   │   ├── baseAgent.js
│   │   │   └── systemPrompts.js
│   │   ├── tools/
│   │   │   ├── mockApis.js
│   │   │   └── escalation.js
│   │   ├── db/
│   │   │   └── database.js
│   │   ├── socket/
│   │   │   └── index.js
│   │   ├── config/
│   │   │   └── index.js
│   │   └── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── app/
│   │   ├── page.js
│   │   ├── layout.js
│   │   ├── login/
│   │   │   └── page.jsx
│   │   ├── dashboard/
│   │   │   ├── student/
│   │   │   │   └── page.jsx
│   │   │   ├── teacher/
│   │   │   │   └── page.jsx
│   │   │   ├── admin/
│   │   │   │   └── page.jsx
│   │   │   ├── chat/
│   │   │   │   ├── page.jsx
│   │   │   │   └── [recipient]/
│   │   │   │       └── page.jsx
│   │   │   ├── attendance/
│   │   │   │   └── page.jsx
│   │   │   └── grades/
│   │   │       └── page.jsx
│   │   ├── components/
│   │   │   ├── Voice/
│   │   │   │   └── VoiceInput.jsx
│   │   │   ├── Avatar/
│   │   │   │   └── Avatar3D.jsx
│   │   │   └── common/
│   │   ├── hooks/
│   │   │   ├── useWebSocket.js
│   │   │   ├── useVoice.js
│   │   │   └── useAvatar.js
│   │   └── styles/
│   │       └── globals.css
│   ├── package.json
│   └── .env.local.example
│
├── docker-compose.yml
├── Dockerfile.backend
├── Dockerfile.frontend
├── package.json
└── README.md
```

---

## 🔒 Security Features

### Implemented Security Measures
| Feature | Implementation |
|---|---|
| **Authentication** | JWT with 24-hour expiry |
| **Password Storage** | bcrypt hashing (10 rounds) |
| **Session Management** | Database-stored sessions |
| **Rate Limiting** | 100 requests per 15 minutes per IP |
| **HTTP Security Headers** | Helmet middleware |
| **SQL Injection Prevention** | Parameterized queries |
| **XSS Protection** | Input sanitization |
| **CORS Configuration** | Restricted origins |
| **Audit Logging** | All actions tracked |
| **Role-Based Access** | Strict permission checks |

### Communication Rules
| User | Can Communicate With |
|---|---|
| **Student** | Admin only |
| **Teacher** | Students, Admin |
| **Admin** | Students, Teachers, Principal |

---

## 🚀 Deployment

### Option 1: Render + Vercel (Free)
1. **Backend → Render**:
   - Go to [render.com](https://render.com)
   - Connect GitHub repository
   - Create new Web Service
   - Set build command: `npm install`
   - Set start command: `npm start`
   - Add environment variables
2. **Frontend → Vercel**:
   - Go to [vercel.com](https://vercel.com)
   - Import GitHub repository
   - Framework: Next.js
   - Add environment variables
   - Deploy

### Option 2: Railway (All-in-One)
- Go to [railway.app](https://railway.app)
- Deploy from GitHub repository
- Railway auto-detects configuration
- Add environment variables & Deploy

### Option 3: Docker Deployment
```bash
# Build and deploy
docker-compose up -d --build

# Check logs
docker-compose logs -f
```

---

## 🔧 Troubleshooting

### Voice Not Working
1. Use **Chrome** or **Edge** browser.
2. Allow microphone access when prompted.
3. Check system microphone volume and privacy settings.
4. Try with English language first.
5. Check browser developer tools console for errors.

### Login Failed
1. Verify email and password formatting.
2. **Students**: Default password is their Roll Number (e.g., `CT01`).
3. **Teachers**: Use provided teacher passwords (`user_teacher_math`, etc.).
4. Check database seeding status (`/api/auth/debug/users`).

### Database Errors
1. Delete `xyz_ai.db` in project root and restart the backend server.
2. Database auto-re-seeds on restart.

### WebSocket Disconnect
1. Ensure backend server is running on port 5001.
2. Verify `NEXT_PUBLIC_WS_URL` in `frontend/.env.local`.

---

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **OpenAI** for GPT-4 API
- **Next.js team** for the React framework
- **Socket.IO** for real-time communication
- **Tailwind CSS** for modern styling

---

<div align="center"> Made with ❤️ by the School Communication Portal Team </div>
