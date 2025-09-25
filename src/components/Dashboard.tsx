import React, { useState, useEffect } from 'react';
import StudentDashboard from './StudentDashboard';
import TeacherDashboard from './TeacherDashboard';
import AttendanceSystem from './AttendanceSystem';
import { logoutUser } from '@/lib/firebase';

interface DashboardProps {
  user?: any;
  role?: 'student' | 'teacher' | 'admin';
  onLogout?: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  user = { email: 'demo@example.com', name: 'Demo User' }, 
  role = 'student',
  onLogout = () => window.location.reload()
}) => {
  const [currentUser, setCurrentUser] = useState(user);
  const [userRole, setUserRole] = useState(role);

  // Debug logging
  useEffect(() => {
    console.log('Dashboard received user:', user);
    console.log('Dashboard received role:', role);
    console.log('Current user data:', currentUser);
  }, [user, role, currentUser]);

  const handleLogout = async () => {
    try {
      await logoutUser();
      onLogout();
    } catch (error) {
      console.error('Logout error:', error);
      // Still redirect even if logout fails
      onLogout();
    }
  };

  // Render appropriate dashboard based on role
  switch (userRole) {
    case 'teacher':
      return <TeacherDashboard user={currentUser} onLogout={handleLogout} />;
    case 'admin':
      // Admin gets the AttendanceSystem with admin dashboard
      return <AttendanceSystem 
        userRole="admin" 
        userName={currentUser?.name || currentUser?.displayName || currentUser?.email || 'Admin'} 
        onLogout={handleLogout} 
      />;
    case 'student':
    default:
      return <StudentDashboard user={currentUser} onLogout={handleLogout} />;
  }
};

export default Dashboard;