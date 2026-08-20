'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import axios from 'axios';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const role = searchParams.get('role') || 'student';
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      if (user.role === 'student') router.push('/dashboard/student');
      else if (user.role === 'teacher') router.push('/dashboard/teacher');
      else if (user.role === 'admin') router.push('/dashboard/admin');
      else router.push('/login');
    }
    
    const roleEmails = {
      student: 'ct01@school.edu',
      teacher: 'priya.nair@school.edu',
      admin: 'admin@school.edu'
    };
    setEmail(roleEmails[role] || '');
  }, [router, role]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
      console.log(`🔐 Attempting login: ${email}`);
      
      const response = await axios.post(`${apiUrl}/api/auth/login`, {
        email: email.trim(),
        password: password.trim()
      });

      console.log('✅ Login successful');
      
      if (response.data.success) {
        const { token, user } = response.data.data;
        
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        if (user.isFirstLogin) {
          router.push('/change-password');
        } else {
          if (user.role === 'student') router.push('/dashboard/student');
          else if (user.role === 'teacher') router.push('/dashboard/teacher');
          else if (user.role === 'admin') router.push('/dashboard/admin');
          else router.push('/dashboard');
        }
      }
    } catch (err) {
      console.error('❌ Login error:', err.response?.data || err.message);
      
      if (err.response?.status === 401) {
        const emailPrefix = email.split('@')[0].toUpperCase();
        setError(
          `Login failed. If this is your first time, try using your roll number (${emailPrefix}) as the password.`
        );
      } else {
        setError(err.response?.data?.error || 'Login failed. Please check your credentials.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const getRoleIcon = () => {
    const icons = {
      student: '🎓',
      teacher: '👨🏫',
      admin: '🛡️'
    };
    return icons[role] || '👤';
  };

  const getRoleName = () => {
    const names = {
      student: 'Student',
      teacher: 'Teacher',
      admin: 'Admin'
    };
    return names[role] || 'User';
  };

  const icon = getRoleIcon();
  const roleName = getRoleName();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
      <div className="w-full max-w-md">
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-white/20">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <span className="text-3xl">{icon}</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-800">{roleName} Login</h1>
            <p className="text-gray-500 mt-1">Sign in to your account</p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-4">
            <p className="text-xs text-blue-700">
              🔑 <span className="font-semibold">Students:</span> Password = Your Roll Number (e.g., <span className="font-mono">CT01</span>)
              <br />
              <span className="font-semibold">Teachers & Admin:</span> Use assigned password
              <br />
              <span className="text-blue-500 text-[10px]">First time? Your password is your roll number</span>
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-white/50"
                  placeholder="Enter your email"
                  required
                  autoComplete="email"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-white/50"
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                />
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-xl text-sm">
                  ❌ {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Signing in...
                  </span>
                ) : (
                  `Sign in as ${roleName}`
                )}
              </button>

              <button
                type="button"
                onClick={() => router.push('/')}
                className="w-full text-sm text-gray-500 hover:text-gray-700 mt-2 block text-center"
              >
                ← Back to role selection
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
