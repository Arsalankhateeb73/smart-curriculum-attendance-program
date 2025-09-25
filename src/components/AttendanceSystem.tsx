import React, { useState, useRef, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Calendar } from "@/components/ui/calendar";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Wifi,
  Bluetooth,
  Camera,
  Calendar as CalendarIcon,
  CheckCircle,
  XCircle,
  BarChart3,
  Users,
  Settings,
  AlertCircle,
  Clock,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface AttendanceSystemProps {
  userRole?: "student" | "teacher" | "admin";
  userName?: string;
  studentId?: string;
  studentRollNo?: string;
  onLogout?: () => void;
}

interface AttendanceRecord {
  date: string;
  status: 'present' | 'absent' | 'late';
  method: 'wifi' | 'bluetooth' | 'face_recognition' | 'manual';
  subject?: string;
  time?: string;
}

const AttendanceSystem = ({
  userRole = "student",
  userName = "John Doe",
  studentId = "STU001",
  studentRollNo = "R001",
  onLogout = () => {},
}: AttendanceSystemProps) => {
  // Debug logging
  useEffect(() => {
    console.log('AttendanceSystem received props:', {
      userRole,
      userName,
      studentId,
      studentRollNo,
      onLogout: typeof onLogout
    });
  }, [userRole, userName, studentId, studentRollNo, onLogout]);

  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [attendanceMethod, setAttendanceMethod] = useState<string>("wifi");
  const [isProcessing, setIsProcessing] = useState(false);
  const [attendanceMarked, setAttendanceMarked] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [faceDetected, setFaceDetected] = useState(false);
  const [verificationResult, setVerificationResult] = useState<any>(null);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const backendUrl = "http://localhost:5000";

  // Mock data
  const attendanceData = {
    total: 90,
    present: 85,
    absent: 5,
    percentage: 94,
    history: [
      { date: "2024-01-15", status: "present" as const, method: "face_recognition" as const, subject: "Mathematics" },
      { date: "2024-01-14", status: "present" as const, method: "wifi" as const, subject: "Physics" },
      { date: "2024-01-13", status: "late" as const, method: "face_recognition" as const, subject: "Chemistry" },
    ],
  };

  const studentsList = [
    { id: 1, name: "Alice Johnson", email: "alice@example.com", attendance: "present" as const, method: "wifi" as const },
    { id: 2, name: "Bob Smith", email: "bob@example.com", attendance: "present" as const, method: "face_recognition" as const },
    { id: 3, name: "Charlie Brown", email: "charlie@example.com", attendance: "absent" as const, method: null },
  ];

  // Camera functions
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 640, height: 480 },
        audio: false 
      });
      setCameraStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      setError("Could not access camera. Please ensure camera permissions are granted.");
      console.error("Camera error:", err);
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    }
  };

  const capturePhoto = (): string => {
    if (!videoRef.current || !canvasRef.current) return "";
    
    const canvas = canvasRef.current;
    const video = videoRef.current;
    const context = canvas.getContext('2d');
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    context?.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    return canvas.toDataURL('image/jpeg', 0.8);
  };

  // Face registration function
  const registerFace = async () => {
    setError("");
    setSuccess("");
    
    if (!videoRef.current) {
      setError("Camera not available");
      return;
    }

    setIsProcessing(true);
    
    try {
      const imageData = capturePhoto();
      if (!imageData) {
        setError("Failed to capture photo");
        setIsProcessing(false);
        return;
      }

      const response = await fetch(`${backendUrl}/api/register-face`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          student_id: studentId,
          student_name: userName,
          image: imageData,
        }),
      });

      const result = await response.json();

      if (response.ok && result.status === 'success') {
        setSuccess("Face registered successfully! You can now mark attendance using face recognition.");
      } else {
        setError(result.error || "Face registration failed");
      }
    } catch (err) {
      setError("Connection to face recognition server failed. Please ensure the backend is running.");
      console.error("Registration error:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  // Face verification function
  const verifyFace = async () => {
    setError("");
    setSuccess("");
    
    if (!videoRef.current) {
      setError("Camera not available");
      return;
    }

    setIsProcessing(true);
    
    try {
      const imageData = capturePhoto();
      if (!imageData) {
        setError("Failed to capture photo");
        setIsProcessing(false);
        return;
      }

      const response = await fetch(`${backendUrl}/api/verify-face`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image: imageData,
        }),
      });

      const result = await response.json();

      if (response.ok && result.status === 'success') {
        setVerificationResult(result);
        setSuccess(`Face recognized as ${result.name} with ${result.confidence}% confidence`);
        
        // Automatically mark attendance after successful verification
        await markAttendance(result.student_id, result.name, 'face_recognition');
      } else if (result.status === 'not_found') {
        setError("Face not recognized. Please register your face first or try again.");
      } else {
        setError(result.error || "Face verification failed");
      }
    } catch (err) {
      setError("Connection to face recognition server failed. Please ensure the backend is running.");
      console.error("Verification error:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  // Mark attendance function
  const markAttendance = async (studentId: string, studentName: string, method: string) => {
    try {
      const response = await fetch(`${backendUrl}/api/mark-attendance`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          student_id: studentId,
          student_name: studentName,
          method: method,
          subject: 'General Class', // You can make this dynamic
        }),
      });

      const result = await response.json();

      if (response.ok && result.status === 'success') {
        setAttendanceMarked(true);
        setSuccess(prev => prev + ` Attendance marked successfully!`);
      } else if (result.status === 'already_marked') {
        setSuccess(`Attendance already marked today at ${result.record.time}`);
        setAttendanceMarked(true);
      } else {
        setError(result.error || "Failed to mark attendance");
      }
    } catch (err) {
      setError("Failed to mark attendance. Please try again.");
      console.error("Attendance error:", err);
    }
  };

  // Handle attendance marking based on method
  const handleMarkAttendance = async () => {
    setError("");
    setSuccess("");

    switch (attendanceMethod) {
      case 'wifi':
        await markWifiAttendance();
        break;
      case 'bluetooth':
        await markBluetoothAttendance();
        break;
      case 'face':
        if (!verificationResult) {
          await verifyFace();
        } else {
          setError("Face already verified. Please refresh to verify again.");
        }
        break;
      default:
        setError("Please select an attendance method");
    }
  };

  // WiFi attendance (now calls backend API)
  const markWifiAttendance = async () => {
    setIsProcessing(true);
    try {
      await markAttendance(studentId, userName, 'wifi');
    } catch (err) {
      setError("Failed to mark WiFi attendance. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Bluetooth attendance (now calls backend API)
  const markBluetoothAttendance = async () => {
    setIsProcessing(true);
    try {
      await markAttendance(studentId, userName, 'bluetooth');
    } catch (err) {
      setError("Failed to mark Bluetooth attendance. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Start camera when face tab is selected
  useEffect(() => {
    if (attendanceMethod === 'face' && userRole === 'student') {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [attendanceMethod, userRole]);

  const renderStudentDashboard = () => (
    <div className="space-y-6">
      {/* Registration Section */}
      <Card>
        <CardHeader>
          <CardTitle>Face Registration</CardTitle>
          <CardDescription>
            Register your face for attendance marking. This is a one-time process.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium mb-2">Student Information:</p>
                <p className="text-sm text-muted-foreground">Name: {userName}</p>
                <p className="text-sm text-muted-foreground">ID: {studentId}</p>
                <p className="text-sm text-muted-foreground">Roll No: {studentRollNo}</p>
              </div>
              <Button 
                onClick={registerFace}
                disabled={isProcessing}
                className="w-full md:w-auto"
              >
                <Camera className="mr-2 h-4 w-4" />
                {isProcessing ? "Registering..." : "Register My Face"}
              </Button>
            </div>
            
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            
            {success && (
              <Alert className="bg-green-50 border-green-200">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">{success}</AlertDescription>
              </Alert>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Mark Attendance Section */}
      <Card>
        <CardHeader>
          <CardTitle>Mark Your Attendance</CardTitle>
          <CardDescription>
            Select a method to mark your attendance for today
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="wifi" value={attendanceMethod} onValueChange={setAttendanceMethod}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="wifi">
                <Wifi className="mr-2 h-4 w-4" /> WiFi
              </TabsTrigger>
              <TabsTrigger value="bluetooth">
                <Bluetooth className="mr-2 h-4 w-4" /> Bluetooth
              </TabsTrigger>
              <TabsTrigger value="face">
                <Camera className="mr-2 h-4 w-4" /> Face Recognition
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="wifi" className="space-y-4 pt-4">
              <div className="rounded-md bg-muted p-4">
                <p>Verify your presence by connecting to the classroom WiFi network.</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Your device will be verified against the classroom network.
                </p>
              </div>
            </TabsContent>
            
            <TabsContent value="bluetooth" className="space-y-4 pt-4">
              <div className="rounded-md bg-muted p-4">
                <p>Mark attendance via Bluetooth proximity to classroom beacon.</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Make sure your Bluetooth is enabled and within range.
                </p>
              </div>
            </TabsContent>
            
            <TabsContent value="face" className="space-y-4 pt-4">
              <div className="rounded-md bg-muted p-4">
                <p>Use facial recognition to verify your identity.</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Position your face in front of the camera for verification.
                </p>
              </div>
              
              {attendanceMethod === 'face' && (
                <div className="space-y-4">
                  <div className="aspect-video bg-black rounded-md flex items-center justify-center relative overflow-hidden">
                    <video
                      ref={videoRef}
                      autoPlay
                      muted
                      className="w-full h-full object-cover"
                      style={{ transform: 'scaleX(-1)' }} // Mirror effect for better UX
                    />
                    <canvas ref={canvasRef} className="hidden" />
                    
                    {!cameraStream && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-100">
                        <Camera className="h-12 w-12 text-gray-400 mb-2" />
                        <span className="text-gray-500">Camera loading...</span>
                      </div>
                    )}
                    
                    {verificationResult && (
                      <div className="absolute bottom-4 left-4 right-4 bg-green-600 text-white p-2 rounded-md">
                        <p className="text-sm font-medium">✓ Verified: {verificationResult.name}</p>
                        <p className="text-xs">Confidence: {verificationResult.confidence}%</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex gap-2">
                    <Button 
                      onClick={verifyFace}
                      disabled={isProcessing || !cameraStream}
                      className="flex-1"
                    >
                      {isProcessing ? (
                        "Verifying Face..."
                      ) : (
                        <>
                          <Camera className="mr-2 h-4 w-4" />
                          Verify Face
                        </>
                      )}
                    </Button>
                    
                    <Button 
                      onClick={startCamera}
                      disabled={isProcessing || !!cameraStream}
                      variant="outline"
                      className="px-3"
                    >
                      <Camera className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>
          
          {error && (
            <Alert variant="destructive" className="mt-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          
          {success && (
            <Alert className="mt-4 bg-green-50 border-green-200">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">{success}</AlertDescription>
            </Alert>
          )}
        </CardContent>
        <CardFooter>
          <Button
            onClick={handleMarkAttendance}
            disabled={isProcessing || attendanceMarked}
            className="w-full"
          >
            {isProcessing
              ? "Processing..."
              : attendanceMarked
                ? "Attendance Marked"
                : "Mark Attendance"}
          </Button>
        </CardFooter>
      </Card>

      {/* Attendance Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Your Attendance Overview</CardTitle>
          <CardDescription>
            Current semester attendance statistics
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center">
            <span>Overall Attendance</span>
            <span className="font-medium">{attendanceData.percentage}%</span>
          </div>
          <Progress value={attendanceData.percentage} className="h-2" />

          <div className="grid grid-cols-3 gap-4 mt-6">
            <div className="flex flex-col items-center p-3 bg-muted rounded-md">
              <span className="text-2xl font-bold">{attendanceData.total}</span>
              <span className="text-sm text-muted-foreground">Total Classes</span>
            </div>
            <div className="flex flex-col items-center p-3 bg-green-100 rounded-md">
              <span className="text-2xl font-bold text-green-600">{attendanceData.present}</span>
              <span className="text-sm text-green-600">Present</span>
            </div>
            <div className="flex flex-col items-center p-3 bg-red-100 rounded-md">
              <span className="text-2xl font-bold text-red-600">{attendanceData.absent}</span>
              <span className="text-sm text-red-600">Absent</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Attendance History */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Attendance History</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Method</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {attendanceData.history.map((record, index) => (
                <TableRow key={index}>
                  <TableCell>{record.date}</TableCell>
                  <TableCell>{record.subject}</TableCell>
                  <TableCell>
                    {record.status === "present" ? (
                      <Badge className="bg-green-100 text-green-800 border-green-200">
                        <CheckCircle className="mr-1 h-3 w-3" /> Present
                      </Badge>
                    ) : (
                      <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                        <Clock className="mr-1 h-3 w-3" /> Late
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">
                      {record.method === 'face_recognition' ? 'Face ID' : 
                       record.method === 'wifi' ? 'WiFi' : record.method}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );

  const renderTeacherDashboard = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Today's Attendance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {Math.round(
                (studentsList.filter((s) => s.attendance === "present").length /
                  studentsList.length) *
                  100,
              )}
              %
            </div>
            <p className="text-xs text-muted-foreground">
              {studentsList.filter((s) => s.attendance === "present").length} of{" "}
              {studentsList.length} students present
            </p>
            <Progress
              value={
                (studentsList.filter((s) => s.attendance === "present").length /
                  studentsList.length) *
                100
              }
              className="h-2 mt-2"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Select Date</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <CalendarIcon className="h-4 w-4 opacity-50" />
              <span className="text-sm">
                {selectedDate
                  ? selectedDate.toLocaleDateString()
                  : "Pick a date"}
              </span>
            </div>
          </CardContent>
          <CardFooter>
            <Button variant="outline" className="w-full">
              View Attendance
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              className="h-20 flex flex-col items-center justify-center"
            >
              <Users className="h-5 w-5 mb-1" />
              <span className="text-xs">Manage Students</span>
            </Button>
            <Button
              variant="outline"
              className="h-20 flex flex-col items-center justify-center"
            >
              <BarChart3 className="h-5 w-5 mb-1" />
              <span className="text-xs">Reports</span>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Student Attendance</CardTitle>
            <CardDescription>
              Manage and view student attendance records
            </CardDescription>
          </div>
          <Select defaultValue="all">
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Students</SelectItem>
              <SelectItem value="present">Present</SelectItem>
              <SelectItem value="absent">Absent</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {studentsList.map((student) => (
                <TableRow key={student.id}>
                  <TableCell className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage
                        src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${student.name}`}
                      />
                      <AvatarFallback>
                        {student.name.substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span>{student.name}</span>
                  </TableCell>
                  <TableCell>{student.email}</TableCell>
                  <TableCell>
                    {student.attendance === "present" ? (
                      <Badge className="bg-green-100 text-green-800 border-green-200">
                        <CheckCircle className="mr-1 h-3 w-3" /> Present
                      </Badge>
                    ) : (
                      <Badge className="bg-red-100 text-red-800 border-red-200">
                        <XCircle className="mr-1 h-3 w-3" /> Absent
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">
                      {student.method === 'face_recognition' ? 'Face ID' : 
                       student.method === 'wifi' ? 'WiFi' : student.method || 'Manual'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm">
                      Edit
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Attendance Calendar</CardTitle>
          <CardDescription>View and manage attendance by date</CardDescription>
        </CardHeader>
        <CardContent>
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={setSelectedDate}
            className="rounded-md border mx-auto"
          />
        </CardContent>
      </Card>
    </div>
  );

  const renderAdminDashboard = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">System administration and user management</p>
        </div>
        <Button onClick={onLogout} variant="outline" size="sm">
          Logout
        </Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Overall Attendance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">87%</div>
            <p className="text-xs text-muted-foreground">
              System-wide attendance rate
            </p>
            <Progress value={87} className="h-2 mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Total Students</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">1,245</div>
            <p className="text-xs text-muted-foreground">
              Registered in the system
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Total Teachers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">78</div>
            <p className="text-xs text-muted-foreground">
              Active faculty members
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle>System Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center">
              <div className="h-3 w-3 rounded-full bg-green-500 mr-2"></div>
              <div className="text-sm">All Systems Operational</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Attendance Analytics</CardTitle>
            <CardDescription>System-wide attendance trends</CardDescription>
          </CardHeader>
          <CardContent className="h-80 flex items-center justify-center bg-muted/20 rounded-md">
            <div className="text-center text-muted-foreground">
              <BarChart3 className="h-10 w-10 mx-auto mb-2" />
              <p>Attendance analytics chart will appear here</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System Configuration</CardTitle>
            <CardDescription>Manage attendance system settings</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">WiFi Attendance</h4>
                  <p className="text-sm text-muted-foreground">Enable WiFi-based attendance</p>
                </div>
                <Switch checked={true} />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Face Recognition</h4>
                  <p className="text-sm text-muted-foreground">Enable facial recognition</p>
                </div>
                <Switch checked={true} />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Bluetooth</h4>
                  <p className="text-sm text-muted-foreground">Enable Bluetooth proximity</p>
                </div>
                <Switch checked={false} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  return (
    <div className="bg-background p-6 rounded-lg">
      {userRole !== "admin" && (
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Attendance System</h1>
          <p className="text-muted-foreground">Welcome, {userName}</p>
        </div>
      )}

      {userRole === "student" && renderStudentDashboard()}
      {userRole === "teacher" && renderTeacherDashboard()}
      {userRole === "admin" && renderAdminDashboard()}
    </div>
  );
};

export default AttendanceSystem;
