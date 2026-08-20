'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

export default function GradesPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [grades, setGrades] = useState([]);
  const [summary, setSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (!token || !userData) {
      router.push('/login');
      return;
    }
    
    const parsedUser = JSON.parse(userData);
    setUser(parsedUser);
    fetchGrades(token, parsedUser.id);
  }, [router]);

  const fetchGrades = async (token, userId) => {
    setIsLoading(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
      const response = await axios.get(
        `${apiUrl}/api/students/${userId}/details`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setGrades(response.data.data.grades || []);
        const gradeData = response.data.data.grades || [];
        const subjects = [...new Set(gradeData.map(g => g.subject))];
        const examTypes = [...new Set(gradeData.map(g => g.exam_type))];
        
        setSummary({
          subjects: subjects.length,
          exams: examTypes.length,
          total: gradeData.length
        });
      }
    } catch (error) {
      console.error('Error fetching grades:', error);
      const mockGrades = [
        { subject: 'Mathematics', exam_type: 'quarterly', marks_obtained: 85, grade: 'A' },
        { subject: 'Science', exam_type: 'quarterly', marks_obtained: 78, grade: 'B+' },
        { subject: 'English', exam_type: 'quarterly', marks_obtained: 92, grade: 'A+' },
        { subject: 'Mathematics', exam_type: 'half-yearly', marks_obtained: 88, grade: 'A' },
        { subject: 'Science', exam_type: 'half-yearly', marks_obtained: 82, grade: 'A-' },
      ];
      setGrades(mockGrades);
      setSummary({
        subjects: 5,
        exams: 2,
        total: mockGrades.length
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getGradeColor = (grade) => {
    const gradeMap = {
      'A+': 'bg-green-100 text-green-800',
      'A': 'bg-blue-100 text-blue-800',
      'A-': 'bg-blue-50 text-blue-700',
      'B+': 'bg-yellow-100 text-yellow-800',
      'B': 'bg-yellow-50 text-yellow-700',
      'B-': 'bg-orange-100 text-orange-800',
      'C': 'bg-red-100 text-red-800',
      'D': 'bg-red-200 text-red-900',
      'F': 'bg-gray-200 text-gray-900'
    };
    return gradeMap[grade] || 'bg-gray-100 text-gray-800';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Grades</h1>
            <p className="text-sm text-gray-500">
              {user?.name || 'Student'} • {user?.class || 'Class'}
            </p>
          </div>
          <button
            onClick={() => router.push('/dashboard')}
            className="px-4 py-2 text-gray-600 hover:text-gray-900 font-medium text-sm"
          >
            ← Back to Dashboard
          </button>
        </div>

        {/* Summary Cards */}
        {summary && (
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <p className="text-sm text-gray-500">Subjects</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{summary.subjects}</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <p className="text-sm text-gray-500">Exam Types</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{summary.exams}</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <p className="text-sm text-gray-500">Total Records</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{summary.total}</p>
            </div>
          </div>
        )}

        {/* Grades Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Subject
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Exam Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Marks
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Grade
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Academic Year
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {grades.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                      No grade records found
                    </td>
                  </tr>
                ) : (
                  grades.map((record, index) => (
                    <tr key={index} className="hover:bg-gray-50/80 transition">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                        {record.subject}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {record.exam_type?.replace('-', ' ').toUpperCase() || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {record.marks_obtained}/{record.max_marks || 100}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${getGradeColor(record.grade)}`}>
                          {record.grade || 'N/A'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {record.academic_year || '2024-25'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
