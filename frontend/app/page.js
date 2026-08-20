'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      if (user.role === 'student') router.push('/dashboard/student');
      else if (user.role === 'teacher') router.push('/dashboard/teacher');
      else if (user.role === 'admin') router.push('/dashboard/admin');
      else router.push('/login');
    }
  }, [router]);

  const handleRoleSelect = (role) => {
    router.push(`/login?role=${role}`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-12">
          <div className="w-24 h-24 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
            <span className="text-4xl font-bold text-white">🏫</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-800">School Communication Portal</h1>
          <p className="text-gray-500 mt-2 text-lg">Connect with your school community</p>
          <p className="text-sm text-gray-400 mt-1">Get help with attendance, grades, and more</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Student Card */}
          <div
            onClick={() => handleRoleSelect('student')}
            className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 p-8 cursor-pointer transform hover:-translate-y-2 border-2 border-transparent hover:border-blue-500"
          >
            <div className="text-center">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">🎓</span>
              </div>
              <h2 className="text-xl font-bold text-gray-800">Student</h2>
              <p className="text-gray-500 mt-2 text-sm">View attendance, grades, and get help</p>
              <div className="mt-4 inline-block px-4 py-2 bg-blue-500 text-white rounded-lg text-sm font-medium">
                Sign in
              </div>
            </div>
          </div>

          {/* Teacher Card */}
          <div
            onClick={() => handleRoleSelect('teacher')}
            className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 p-8 cursor-pointer transform hover:-translate-y-2 border-2 border-transparent hover:border-green-500"
          >
            <div className="text-center">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">👨🏫</span>
              </div>
              <h2 className="text-xl font-bold text-gray-800">Teacher</h2>
              <p className="text-gray-500 mt-2 text-sm">Manage students, mark attendance, and more</p>
              <div className="mt-4 inline-block px-4 py-2 bg-green-500 text-white rounded-lg text-sm font-medium">
                Sign in
              </div>
            </div>
          </div>

          {/* Admin Card */}
          <div
            onClick={() => handleRoleSelect('admin')}
            className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 p-8 cursor-pointer transform hover:-translate-y-2 border-2 border-transparent hover:border-purple-500"
          >
            <div className="text-center">
              <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">🛡️</span>
              </div>
              <h2 className="text-xl font-bold text-gray-800">Admin</h2>
              <p className="text-gray-500 mt-2 text-sm">Manage school operations and communications</p>
              <div className="mt-4 inline-block px-4 py-2 bg-purple-500 text-white rounded-lg text-sm font-medium">
                Sign in
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 text-center text-sm text-gray-400">
          <p>Secure school communication portal</p>
          <p className="mt-1">Students • Teachers • Admin</p>
        </div>
      </div>
    </div>
  );
}
