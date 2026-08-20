'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (!token || !userData) {
      router.push('/login');
      return;
    }
    
    setUser(JSON.parse(userData));
  }, [router]);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-500">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Welcome, {user.name}!</h1>
            <p className="text-gray-500 mt-1">Role: {user.role.charAt(0).toUpperCase() + user.role.slice(1)}</p>
          </div>
          <button
            onClick={() => {
              localStorage.removeItem('token');
              localStorage.removeItem('user');
              router.push('/login');
            }}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
          >
            Logout
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <DashboardCard
            title="Chat with XYZ AI"
            description="Ask questions about attendance, grades, and more"
            icon="💬"
            link="/dashboard/chat"
            color="bg-blue-500"
          />
          
          {user.role === 'student' && (
            <>
              <DashboardCard
                title="My Attendance"
                description="View your attendance records"
                icon="📊"
                link="/dashboard/attendance"
                color="bg-green-500"
              />
              <DashboardCard
                title="My Grades"
                description="View your academic performance"
                icon="📝"
                link="/dashboard/grades"
                color="bg-purple-500"
              />
            </>
          )}

          {(user.role === 'teacher' || user.role === 'principal' || user.role === 'admin') && (
            <>
              <DashboardCard
                title="Manage Students"
                description="Add, update, or view students"
                icon="👨🎓"
                link="/dashboard/students"
                color="bg-orange-500"
              />
              <DashboardCard
                title="Mark Attendance"
                description="Mark attendance for your class"
                icon="✅"
                link="/dashboard/mark-attendance"
                color="bg-teal-500"
              />
            </>
          )}

          {user.role === 'principal' && (
            <DashboardCard
              title="School Analytics"
              description="View overall school performance"
              icon="📈"
              link="/dashboard/analytics"
              color="bg-red-500"
            />
          )}

          {user.role === 'parent' && (
            <>
              <DashboardCard
                title="Child's Attendance"
                description="View your child's attendance"
                icon="👶"
                link="/dashboard/child-attendance"
                color="bg-indigo-500"
              />
              <DashboardCard
                title="Child's Progress"
                description="View your child's grades"
                icon="📚"
                link="/dashboard/child-progress"
                color="bg-pink-500"
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function DashboardCard({ title, description, icon, link, color }) {
  return (
    <Link href={link}>
      <div className="bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 p-6 cursor-pointer transform hover:-translate-y-1 border border-gray-100">
        <div className={`w-12 h-12 ${color} rounded-lg flex items-center justify-center text-2xl mb-4 text-white`}>
          {icon}
        </div>
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        <p className="text-sm text-gray-500 mt-1">{description}</p>
      </div>
    </Link>
  );
}
