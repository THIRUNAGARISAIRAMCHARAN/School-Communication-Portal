'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminDashboard() {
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
    if (parsedUser.role !== 'admin') {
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
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Welcome, {user?.name || 'Admin'}!</h1>
            <p className="text-gray-500 mt-1">🛡️ Admin Dashboard</p>
            <p className="text-sm text-gray-400">Full system access • Manage all communications</p>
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
            <p className="text-sm text-gray-500 mt-1">Ask about attendance, grades, and analytics</p>
            <div className="mt-3 inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
              Ask Now →
            </div>
          </div>

          {/* Admin can talk to Students */}
          <CommunicationCard
            title="Talk to Students"
            description="Connect with all students (CT01-CT36)"
            icon="🎓"
            recipients="36 Students"
            onClick={() => router.push('/dashboard/chat/students')}
            color="bg-blue-500"
          />

          {/* Admin can talk to Teachers */}
          <CommunicationCard
            title="Talk to Teachers"
            description="Connect with all teachers"
            icon="👨🏫"
            recipients="3 Teachers"
            onClick={() => router.push('/dashboard/chat/teachers')}
            color="bg-green-500"
          />

          {/* Admin can talk to Principal */}
          <CommunicationCard
            title="Talk to Principal"
            description="Connect with school principal"
            icon="👔"
            recipients="Principal"
            onClick={() => router.push('/dashboard/chat/principal')}
            color="bg-purple-500"
          />
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <h4 className="text-sm text-gray-500">Total Students</h4>
            <p className="text-3xl font-bold text-blue-600 mt-1">36</p>
            <p className="text-xs text-gray-400 mt-1">Across 4 classes</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <h4 className="text-sm text-gray-500">Total Teachers</h4>
            <p className="text-3xl font-bold text-green-600 mt-1">3</p>
            <p className="text-xs text-gray-400 mt-1">Mathematics, Science, English</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <h4 className="text-sm text-gray-500">Active Users</h4>
            <p className="text-3xl font-bold text-purple-600 mt-1">40</p>
            <p className="text-xs text-gray-400 mt-1">36 Students + 3 Teachers + 1 Principal</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function CommunicationCard({ title, description, icon, recipients, onClick, color }) {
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
        → {recipients}
      </div>
    </div>
  );
}
