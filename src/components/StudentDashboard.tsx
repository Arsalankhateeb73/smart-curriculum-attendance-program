import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Calendar, Clock, BookOpen, Wifi, Camera, CheckCircle, XCircle, TrendingUp } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import AttendanceSystem from './AttendanceSystem';

interface StudentDashboardProps {
  user?: any;
  onLogout?: () => void;
}

interface AttendanceRecord {
  id: string;
  date: string;
  status: 'present' | 'absent' | 'late';
  subject: string;
  method?: 'wifi' | 'bluetooth' | 'face_recognition' | 'manual';
}

interface Subject {
  id: string;
  name: string;
  code: string;
  teacher: string;
  schedule: string;
  totalClasses: number;
  attendedClasses: number;
}

const StudentDashboard: React.FC<StudentDashboardProps> = ({ 
  user = { email: 'student@example.com', name: 'John Doe' }, 
  onLogout = () => {} 
}) => {
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(false);
  const [markingAttendance, setMarkingAttendance] = useState(false);
  const [attendanceMethod, setAttendanceMethod] = useState<'wifi' | 'face_recognition' | null>(null);

  // Mock data for demonstration
  useEffect(() => {
    const mockSubjects: Subject[] = [
      {
        id: '1',
        name: 'Mathematics',
        code: 'MATH101',
        teacher: 'Dr. Smith',
        schedule: 'Mon, Wed, Fri - 9:00 AM',
        totalClasses: 45,
        attendedClasses: 38
      },
      {
        id: '2',
        name: 'Physics',
        code: 'PHY101',
        teacher: 'Prof. Johnson',
        schedule: 'Tue, Thu - 11:00 AM',
        totalClasses: 30,
        attendedClasses: 25
      },
      {
        id: '3',
        name: 'Computer Science',
        code: 'CS101',
        teacher: 'Dr. Wilson',
        schedule: 'Mon, Wed - 2:00 PM',
        totalClasses: 40,
        attendedClasses: 35
      }
    ];

    const mockAttendance: AttendanceRecord[] = [
      { id: '1', date: '2024-01-15', status: 'present', subject: 'Mathematics', method: 'wifi' },
      { id: '2', date: '2024-01-15', status: 'present', subject: 'Physics', method: 'face_recognition' },
      { id: '3', date: '2024-01-14', status: 'late', subject: 'Computer Science', method: 'wifi' },
      { id: '4', date: '2024-01-14', status: 'present', subject: 'Mathematics', method: 'face_recognition' },
      { id: '5', date: '2024-01-13', status: 'absent', subject: 'Physics' },
    ];

    setSubjects(mockSubjects);
    setAttendanceRecords(mockAttendance);
  }, []);

  const calculateOverallAttendance = () => {
    const totalClasses = subjects.reduce((sum, subject) => sum + subject.totalClasses, 0);
    const attendedClasses = subjects.reduce((sum, subject) => sum + subject.attendedClasses, 0);
    return totalClasses > 0 ? Math.round((attendedClasses / totalClasses) * 100) : 0;
  };

  const markAttendanceWithWifi = async () => {
    setMarkingAttendance(true);
    setAttendanceMethod('wifi');
    
    // Simulate WiFi proximity check
    setTimeout(() => {
      const newRecord: AttendanceRecord = {
        id: Date.now().toString(),
        date: new Date().toISOString().split('T')[0],
        status: 'present',
        subject: 'Current Class',
        method: 'wifi'
      };
      setAttendanceRecords(prev => [newRecord, ...prev]);
      setMarkingAttendance(false);
      setAttendanceMethod(null);
    }, 2000);
  };

  const markAttendanceWithFace = async () => {
    setMarkingAttendance(true);
    setAttendanceMethod('face_recognition');
    
    // Simulate face recognition
    setTimeout(() => {
      const newRecord: AttendanceRecord = {
        id: Date.now().toString(),
        date: new Date().toISOString().split('T')[0],
        status: 'present',
        subject: 'Current Class',
        method: 'face_recognition'
      };
      setAttendanceRecords(prev => [newRecord, ...prev]);
      setMarkingAttendance(false);
      setAttendanceMethod(null);
    }, 3000);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'present':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'late':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'absent':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      present: 'bg-green-100 text-green-800',
      late: 'bg-yellow-100 text-yellow-800',
      absent: 'bg-red-100 text-red-800'
    };
    return (
      <Badge className={variants[status as keyof typeof variants]}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Student Dashboard</h1>
            <p className="text-gray-600">Welcome back, {user.name || 'Student'}</p>
          </div>
          <Button onClick={onLogout} variant="outline">
            Logout
          </Button>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Overall Attendance</p>
                  <p className="text-2xl font-bold text-green-600">{calculateOverallAttendance()}%</p>
                </div>
                <TrendingUp className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Subjects</p>
                  <p className="text-2xl font-bold text-blue-600">{subjects.length}</p>
                </div>
                <BookOpen className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Classes Today</p>
                  <p className="text-2xl font-bold text-purple-600">3</p>
                </div>
                <Calendar className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Present Today</p>
                  <p className="text-2xl font-bold text-green-600">2/3</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Mark Attendance Section */}
        <AttendanceSystem userRole="student" userName={user.name || 'Student'} />

        <Tabs defaultValue="subjects" className="space-y-4">
          <TabsList>
            <TabsTrigger value="subjects">My Subjects</TabsTrigger>
            <TabsTrigger value="attendance">Attendance History</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="subjects">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {subjects.map((subject) => {
                const attendancePercentage = Math.round((subject.attendedClasses / subject.totalClasses) * 100);
                return (
                  <Card key={subject.id}>
                    <CardHeader>
                      <CardTitle className="text-lg">{subject.name}</CardTitle>
                      <CardDescription>{subject.code} • {subject.teacher}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span>Attendance</span>
                          <span className="font-medium">{subject.attendedClasses}/{subject.totalClasses}</span>
                        </div>
                        <Progress value={attendancePercentage} className="h-2" />
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">{subject.schedule}</span>
                          <Badge variant={attendancePercentage >= 75 ? 'default' : 'destructive'}>
                            {attendancePercentage}%
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="attendance">
            <Card>
              <CardHeader>
                <CardTitle>Recent Attendance</CardTitle>
                <CardDescription>Your attendance history for the past week</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {attendanceRecords.map((record) => (
                    <div key={record.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        {getStatusIcon(record.status)}
                        <div>
                          <p className="font-medium">{record.subject}</p>
                          <p className="text-sm text-gray-600">{record.date}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {record.method && (
                          <Badge variant="outline" className="text-xs">
                            {record.method === 'wifi' ? 'WiFi' : 
                             record.method === 'face_recognition' ? 'Face ID' : 
                             record.method}
                          </Badge>
                        )}
                        {getStatusBadge(record.status)}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Attendance Trends</CardTitle>
                  <CardDescription>Your attendance pattern over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span>This Week</span>
                      <div className="flex items-center gap-2">
                        <Progress value={85} className="w-20 h-2" />
                        <span className="text-sm font-medium">85%</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>This Month</span>
                      <div className="flex items-center gap-2">
                        <Progress value={78} className="w-20 h-2" />
                        <span className="text-sm font-medium">78%</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>This Semester</span>
                      <div className="flex items-center gap-2">
                        <Progress value={82} className="w-20 h-2" />
                        <span className="text-sm font-medium">82%</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Attendance Methods</CardTitle>
                  <CardDescription>How you usually mark attendance</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <Wifi className="h-4 w-4" />
                        <span>WiFi Proximity</span>
                      </div>
                      <span className="text-sm font-medium">65%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <Camera className="h-4 w-4" />
                        <span>Face Recognition</span>
                      </div>
                      <span className="text-sm font-medium">30%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4" />
                        <span>Manual</span>
                      </div>
                      <span className="text-sm font-medium">5%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default StudentDashboard;