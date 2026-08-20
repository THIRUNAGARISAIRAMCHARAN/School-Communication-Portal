// Mock database
const mockDB = {
  students: {
    'rahul': { name: 'Rahul', class: '10A', attendance: 91.2, parent: 'parent123' },
    'priya': { name: 'Priya', class: '10A', attendance: 95.8, parent: 'parent456' },
    'arjun': { name: 'Arjun', class: '9B', attendance: 78.5, parent: 'parent789' }
  },
  attendance: [
    { student: 'rahul', date: '2026-08-15', status: 'present' },
    { student: 'rahul', date: '2026-08-14', status: 'present' },
    { student: 'rahul', date: '2026-08-13', status: 'absent' }
  ]
};

// Main function that handles all mock API calls
export async function callMockAPI(args) {
  const { action, studentName, studentId, date, status } = args;

  try {
    switch (action) {
      case 'get_attendance': {
        const studentKey = studentName?.toLowerCase() || studentId;
        const student = mockDB.students[studentKey];
        
        if (!student) {
          return { error: 'Student not found' };
        }

        const recentAttendance = mockDB.attendance
          .filter(a => a.student === studentKey)
          .slice(-5);

        return {
          student: student.name,
          attendance: student.attendance + '%',
          recent: recentAttendance
        };
      }

      case 'mark_attendance': {
        if (!studentName || !status) {
          return { error: 'Missing student name or status' };
        }

        const studentKey = studentName.toLowerCase();
        if (!mockDB.students[studentKey]) {
          return { error: 'Student not found' };
        }

        // Update attendance (mock)
        const newRecord = {
          student: studentKey,
          date: date || new Date().toISOString().split('T')[0],
          status
        };

        mockDB.attendance.push(newRecord);

        // Recalculate attendance (mock calculation)
        const total = mockDB.attendance.filter(a => a.student === studentKey).length;
        const present = mockDB.attendance.filter(a => a.student === studentKey && a.status === 'present').length;
        const newPercentage = total > 0 ? ((present / total) * 100).toFixed(1) : '0';

        return {
          success: true,
          message: `Attendance marked as ${status} for ${studentName}`,
          newAttendance: newPercentage + '%'
        };
      }

      case 'get_school_analytics': {
        const totalStudents = Object.keys(mockDB.students).length;
        const totalPresent = mockDB.attendance.filter(a => a.status === 'present').length;
        const totalRecords = mockDB.attendance.length;
        const overallAttendance = totalRecords > 0 ? ((totalPresent / totalRecords) * 100).toFixed(1) : '0';

        return {
          totalStudents,
          overallAttendance: overallAttendance + '%',
          todayAttendance: mockDB.attendance.filter(a => a.date === new Date().toISOString().split('T')[0]).length,
          classWise: {
            '10A': { 
              total: 2, 
              present: mockDB.attendance.filter(a => a.status === 'present' && a.student !== 'arjun').length 
            },
            '9B': { 
              total: 1, 
              present: mockDB.attendance.filter(a => a.status === 'present' && a.student === 'arjun').length 
            }
          }
        };
      }

      default:
        return { error: 'Unknown action' };
    }
  } catch (error) {
    console.error('Mock API error:', error);
    return { error: 'API service unavailable' };
  }
}

// Helper functions for individual actions
export async function getAttendance(studentName) {
  return callMockAPI({ action: 'get_attendance', studentName });
}

export async function markAttendance(studentName, status) {
  return callMockAPI({ action: 'mark_attendance', studentName, status });
}

export async function getSchoolAnalytics() {
  return callMockAPI({ action: 'get_school_analytics' });
}

export async function getChildAttendance(parentId) {
  const child = Object.entries(mockDB.students).find(([key, val]) => val.parent === parentId);
  if (!child) {
    return { error: 'No child found for this parent' };
  }
  return callMockAPI({ action: 'get_attendance', studentName: child[0] });
}

export default {
  callMockAPI,
  getAttendance,
  markAttendance,
  getSchoolAnalytics,
  getChildAttendance
};
