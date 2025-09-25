import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Users, 
  BookOpen, 
  Calendar, 
  TrendingUp, 
  Plus, 
  Edit, 
  Download,
  CheckCircle,
  XCircle,
  Clock,
  BarChart3
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface TeacherDashboardProps {
  user?: any;
  onLogout?: () => void;
}

interface Class {
  id: string;
  name: string;
  code: string;
  schedule: string;
  totalStudents: number;
  averageAttendance: number;
}

interface Student {
  id: string;
  name: string;
  email: string;
  rollNumber: string;
  totalClasses: number;
  attendedClasses: number;
  attendancePercentage: number;
  lastAttendance: string;
  status: 'present' | 'absent' | 'late';
}

interface CurriculumItem {
  id: string;
  title: string;
  description: string;
  type: 'lecture' | 'assignment' | 'exam' | 'project';
  dueDate?: string;
  status: 'upcoming' | 'active' | 'completed';
}

const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ 
  user = { email: 'teacher@example.com', name: 'Dr. Smith' }, 
  onLogout = () => {} 
}) => {
  const [classes, setClasses] = useState<Class[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [curriculum, setCurriculum] = useState<CurriculumItem[]>([]);
  const [selectedClass, setSelectedClass] = useState<string>('');
  const [isAddingCurriculum, setIsAddingCurriculum] = useState(false);
  const [newCurriculumItem, setNewCurriculumItem] = useState({
    title: '',
    description: '',
    type: 'lecture' as const,
    dueDate: ''
  });

  useEffect(() => {
    const mockClasses: Class[] = [
      {
        id: '1',
        name: 'Mathematics 101',
        code: 'MATH101',
        schedule: 'Mon, Wed, Fri - 9:00 AM',
        totalStudents: 45,
        averageAttendance: 85
      },
      {
        id: '2',
        name: 'Advanced Calculus',
        code: 'MATH201',
        schedule: 'Tue, Thu - 11:00 AM',
        totalStudents: 32,
        averageAttendance: 78
      }
    ];

    const mockStudents: Student[] = [
      {
        id: '1',
        name: 'John Doe',
        email: 'john@example.com',
        rollNumber: 'CS001',
        totalClasses: 45,
        attendedClasses: 38,
        attendancePercentage: 84,
        lastAttendance: '2024-01-15',
        status: 'present'
      },
      {
        id: '2',
        name: 'Jane Smith',
        email: 'jane@example.com',
        rollNumber: 'CS002',
        totalClasses: 45,
        attendedClasses: 42,
        attendancePercentage: 93,
        lastAttendance: '2024-01-15',
        status: 'present'
      }
    ];

    const mockCurriculum: CurriculumItem[] = [
      {
        id: '1',
        title: 'Introduction to Limits',
        description: 'Basic concepts of limits and continuity',
        type: 'lecture',
        status: 'completed'
      },
      {
        id: '2',
        title: 'Derivatives Assignment',
        description: 'Practice problems on differentiation',
        type: 'assignment',
        dueDate: '2024-01-20',
        status: 'active'
      }
    ];

    setClasses(mockClasses);
    setStudents(mockStudents);
    setCurriculum(mockCurriculum);
    setSelectedClass(mockClasses[0]?.id || '');
  }, []);

  const handleAddCurriculumItem = () => {
    if (newCurriculumItem.title && newCurriculumItem.description) {
      const newItem: CurriculumItem = {
        id: Date.now().toString(),
        ...newCurriculumItem,
        status: 'upcoming'
      };
      setCurriculum(prev => [...prev, newItem]);
      setNewCurriculumItem({
        title: '',
        description: '',
        type: 'lecture',
        dueDate: ''
      });
      setIsAddingCurriculum(false);
    }
  };

  const markAttendance = (studentId: string, status: 'present' | 'absent' | 'late') => {
    setStudents(prev => prev.map(student => 
      student.id === studentId 
        ? { ...student, status, lastAttendance: new Date().toISOString().split('T')[0] }
        : student
    ));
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

  const selectedClassData = classes.find(c => c.id === selectedClass);

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Teacher Dashboard</h1>
            <p className="text-gray-600">Welcome back, {user.name || 'Teacher'}</p>
          </div>
          <Button onClick={onLogout} variant="outline">
            Logout
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Classes</p>
                  <p className="text-2xl font-bold text-blue-600">{classes.length}</p>
                </div>
                <BookOpen className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Students</p>
                  <p className="text-2xl font-bold text-green-600">
                    {classes.reduce((sum, cls) => sum + cls.totalStudents, 0)}
                  </p>
                </div>
                <Users className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Avg Attendance</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {classes.length > 0 ? Math.round(classes.reduce((sum, cls) => sum + cls.averageAttendance, 0) / classes.length) : 0}%
                  </p>
                </div>
                <TrendingUp className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Classes Today</p>
                  <p className="text-2xl font-bold text-orange-600">3</p>
                </div>
                <Calendar className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Select Class</CardTitle>
            <CardDescription>Choose a class to view detailed information</CardDescription>
          </CardHeader>
          <CardContent>
            <Select value={selectedClass} onValueChange={setSelectedClass}>
              <SelectTrigger className="w-full md:w-64">
                <SelectValue placeholder="Select a class" />
              </SelectTrigger>
              <SelectContent>
                {classes.map((cls) => (
                  <SelectItem key={cls.id} value={cls.id}>
                    {cls.name} ({cls.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <Tabs defaultValue="students" className="space-y-4">
          <TabsList>
            <TabsTrigger value="students">Student Attendance</TabsTrigger>
            <TabsTrigger value="curriculum">Curriculum Management</TabsTrigger>
            <TabsTrigger value="analytics">Class Analytics</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>

          <TabsContent value="students">
            <Card>
              <CardHeader>
                <CardTitle>Student Attendance - {selectedClassData?.name}</CardTitle>
                <CardDescription>
                  Manage attendance for {selectedClassData?.totalStudents} students
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Roll Number</TableHead>
                      <TableHead>Attendance %</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {students.map((student) => (
                      <TableRow key={student.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{student.name}</p>
                            <p className="text-sm text-gray-600">{student.email}</p>
                          </div>
                        </TableCell>
                        <TableCell>{student.rollNumber}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Progress value={student.attendancePercentage} className="w-16 h-2" />
                            <span className="text-sm font-medium">{student.attendancePercentage}%</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {getStatusIcon(student.status)}
                            {getStatusBadge(student.status)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => markAttendance(student.id, 'present')}
                              className="text-green-600 hover:text-green-700"
                            >
                              P
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => markAttendance(student.id, 'late')}
                              className="text-yellow-600 hover:text-yellow-700"
                            >
                              L
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => markAttendance(student.id, 'absent')}
                              className="text-red-600 hover:text-red-700"
                            >
                              A
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="curriculum">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Curriculum Items</h3>
                <Dialog open={isAddingCurriculum} onOpenChange={setIsAddingCurriculum}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Item
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add Curriculum Item</DialogTitle>
                      <DialogDescription>
                        Create a new curriculum item for your class
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="title">Title</Label>
                        <Input
                          id="title"
                          value={newCurriculumItem.title}
                          onChange={(e) => setNewCurriculumItem(prev => ({ ...prev, title: e.target.value }))}
                          placeholder="Enter title"
                        />
                      </div>
                      <div>
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                          id="description"
                          value={newCurriculumItem.description}
                          onChange={(e) => setNewCurriculumItem(prev => ({ ...prev, description: e.target.value }))}
                          placeholder="Enter description"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" onClick={() => setIsAddingCurriculum(false)}>
                          Cancel
                        </Button>
                        <Button onClick={handleAddCurriculumItem}>
                          Add Item
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {curriculum.map((item) => (
                  <Card key={item.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{item.title}</CardTitle>
                        <Badge variant={
                          item.status === 'completed' ? 'default' :
                          item.status === 'active' ? 'secondary' : 'outline'
                        }>
                          {item.status}
                        </Badge>
                      </div>
                      <CardDescription>{item.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Type:</span>
                          <span className="capitalize font-medium">{item.type}</span>
                        </div>
                        {item.dueDate && (
                          <div className="flex justify-between text-sm">
                            <span>Due Date:</span>
                            <span className="font-medium">{item.dueDate}</span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="analytics">
            <Card>
              <CardHeader>
                <CardTitle>Class Performance</CardTitle>
                <CardDescription>Attendance trends across your classes</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {classes.map((cls) => (
                    <div key={cls.id} className="flex justify-between items-center">
                      <div>
                        <p className="font-medium">{cls.name}</p>
                        <p className="text-sm text-gray-600">{cls.totalStudents} students</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Progress value={cls.averageAttendance} className="w-20 h-2" />
                        <span className="text-sm font-medium">{cls.averageAttendance}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reports">
            <Card>
              <CardHeader>
                <CardTitle>Generate Reports</CardTitle>
                <CardDescription>Download attendance and performance reports</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <Button className="flex items-center gap-2 h-20 flex-col">
                    <Download className="h-6 w-6" />
                    <span>Daily Attendance</span>
                  </Button>
                  <Button variant="outline" className="flex items-center gap-2 h-20 flex-col">
                    <Download className="h-6 w-6" />
                    <span>Weekly Summary</span>
                  </Button>
                  <Button variant="outline" className="flex items-center gap-2 h-20 flex-col">
                    <Download className="h-6 w-6" />
                    <span>Monthly Report</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default TeacherDashboard;