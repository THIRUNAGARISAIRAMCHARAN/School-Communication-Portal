'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function StudentDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (!token || !userData) {
      router.push('/login');
      return;
    }
    
    const parsedUser = JSON.parse(userData);
    if (parsedUser.role !== 'student') {
      router.push('/dashboard');
      return;
    }
    
    setUser(parsedUser);
    setIsLoading(false);
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Welcome, {user?.name || 'Student'}!</h1>
            <p className="text-gray-500 mt-1">🎓 Student Dashboard</p>
            <p className="text-sm text-gray-400">Class: {user?.class || '10A'}</p>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
          >
            Logout
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Automated Get Help */}
          <div
            onClick={() => router.push('/dashboard/chat')}
            className="bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 p-6 cursor-pointer transform hover:-translate-y-1 border-2 border-transparent hover:border-blue-300"
          >
            <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center text-2xl mb-4 text-white">
              💬
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Get Help</h3>
            <p className="text-sm text-gray-500 mt-1">Ask about attendance, grades, and more</p>
            <div className="mt-3 inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
              Ask Now →
            </div>
          </div>

          {/* Contact Admin */}
          <CommunicationCard
            title="Contact Admin"
            description="Talk to school administration for any help"
            icon="🛡️"
            recipient="Admin"
            onClick={() => router.push('/dashboard/chat/admin')}
            color="bg-purple-500"
          />

          <InfoCard
            title="My Attendance"
            description="View your attendance records"
            icon="📊"
            onClick={() => router.push('/dashboard/attendance')}
            color="bg-green-500"
          />

          <InfoCard
            title="My Grades"
            description="View your academic performance"
            icon="📝"
            onClick={() => router.push('/dashboard/grades')}
            color="bg-indigo-500"
          />
        </div>

        <div className="mt-8 bg-white rounded-xl shadow-sm p-6">
          <h3 className="font-semibold text-gray-700 mb-2">📋 Your Information</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Name</p>
              <p className="font-medium">{user?.name}</p>
            </div>
            <div>
              <p className="text-gray-500">Class</p>
              <p className="font-medium">{user?.class || '10A'}</p>
            </div>
            <div>
              <p className="text-gray-500">Email</p>
              <p className="font-medium">{user?.email}</p>
            </div>
            <div>
              <p className="text-gray-500">Role</p>
              <p className="font-medium capitalize">{user?.role}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CommunicationCard({ title, description, icon, recipient, onClick, color }) {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 p-6 cursor-pointer transform hover:-translate-y-1 border-2 border-transparent hover:border-purple-300"
    >
      <div className={`w-12 h-12 ${color} rounded-lg flex items-center justify-center text-2xl mb-4 text-white`}>
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
      <p className="text-sm text-gray-500 mt-1">{description}</p>
      <div className="mt-3 inline-block px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
        → Talk to {recipient}
      </div>
    </div>
  );
}

function InfoCard({ title, description, icon, onClick, color }) {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 p-6 cursor-pointer transform hover:-translate-y-1"
    >
      <div className={`w-12 h-12 ${color} rounded-lg flex items-center justify-center text-2xl mb-4 text-white`}>
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
      <p className="text-sm text-gray-500 mt-1">{description}</p>
      <div className="mt-3 inline-block px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">
        View →
      </div>
    </div>
  );
}
