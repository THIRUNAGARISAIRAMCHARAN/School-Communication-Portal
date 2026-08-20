'use client';
import { useState } from 'react';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const DEMO_USERS = [
  { username: 'rahul',     role: 'student',   label: 'Rahul Sharma',      desc: 'Student — Class 10A', icon: '🎓' },
  { username: 'priya_s',   role: 'student',   label: 'Priya Patel',       desc: 'Student — Class 10A', icon: '🎓' },
  { username: 'arjun',     role: 'student',   label: 'Arjun Reddy',       desc: 'Student — Class 9B',  icon: '🎓' },
  { username: 'mr_sharma', role: 'parent',    label: 'Mr. Vikram Sharma', desc: "Rahul's Parent",      icon: '👨‍👦' },
  { username: 'ms_priya',  role: 'teacher',   label: 'Ms. Priya Nair',    desc: 'Mathematics Teacher', icon: '📚' },
  { username: 'dr_singh',  role: 'principal', label: 'Dr. Harpreet Singh',desc: 'School Principal',    icon: '🏫' },
];

export default function RoleSelector({ onLogin }) {
  const [loading, setLoading] = useState(null);
  const [error, setError] = useState('');

  const handleLogin = async (user) => {
    setLoading(user.username);
    setError('');
    try {
      const res = await axios.post(`${API_URL}/api/auth/login`, {
        username: user.username,
      });
      if (res.data.success) {
        onLogin?.(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to login. Is the backend running?');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 mb-4 shadow-lg shadow-indigo-500/25">
            <span className="text-3xl">🏫</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold mb-2">
            <span className="text-gradient">XYZ AI</span>
          </h1>
          <p className="text-surface-400 text-sm sm:text-base">
            Intelligent School Assistant — Select your role to begin
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm text-center animate-fade-in">
            {error}
          </div>
        )}

        {/* User cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {DEMO_USERS.map((user) => (
            <button
              key={user.username}
              id={`login-${user.username}`}
              onClick={() => handleLogin(user)}
              disabled={!!loading}
              className="glass-card-hover p-4 text-left flex items-center gap-4 disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                {user.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-surface-100 truncate">
                  {user.label}
                </div>
                <div className="text-xs text-surface-400 mt-0.5">{user.desc}</div>
                <span className={`badge badge-${user.role} mt-1.5`}>
                  {user.role}
                </span>
              </div>
              {loading === user.username && (
                <div className="w-5 h-5 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
              )}
            </button>
          ))}
        </div>

        {/* Footer */}
        <p className="text-center text-surface-500 text-xs mt-8">
          Demo mode — no password required • Supports 11 languages • Voice & 3D Avatar
        </p>
      </div>
    </div>
  );
}
