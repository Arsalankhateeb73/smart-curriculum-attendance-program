import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { loginUser, registerUser, isFirebaseConfigured } from "@/lib/firebase";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

// Define the form schemas
const loginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address" }),
  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters" }),
});

const registerSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters" }),
  email: z.string().email({ message: "Please enter a valid email address" }),
  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters" }),
  role: z.enum(["student", "teacher", "admin"], {
    required_error: "Please select a role",
  }),
});

type LoginFormValues = z.infer<typeof loginSchema>;
type RegisterFormValues = z.infer<typeof registerSchema>;

interface AuthFormProps {
  onAuthSuccess?: (user: any, role: string) => void;
  type?: 'login' | 'register';
}

const AuthForm: React.FC<AuthFormProps> = ({ onAuthSuccess = () => {}, type = "login" }) => {
  const [activeTab, setActiveTab] = useState<string>(type);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  // Login form
  const {
    register: loginRegister,
    handleSubmit: handleLoginSubmit,
    formState: { errors: loginErrors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  // Register form
  const {
    register: registerRegister,
    handleSubmit: handleRegisterSubmit,
    formState: { errors: registerErrors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onLogin = async (data: LoginFormValues) => {
    try {
      setLoading(true);
      setError(null);

      if (!isFirebaseConfigured) {
        throw new Error(
          "Firebase is not configured. Please check your Firebase configuration.",
        );
      }

      const { user, profile } = await loginUser(data.email, data.password);
      
      // Show success message before redirecting
      setSuccess(`Welcome ${profile.name}! Redirecting to your dashboard...`);
      
      // Call the success callback with user and role after a short delay
      setTimeout(() => {
        onAuthSuccess(user, profile.role);
      }, 1500);
    } catch (err: any) {
      let errorMessage = err.message || "An error occurred during login";
      
      // Handle specific Firebase authentication errors
      if (errorMessage.includes("invalid-credential")) {
        errorMessage = "Invalid email or password. Please check your credentials.";
      } else if (errorMessage.includes("invalid-email")) {
        errorMessage = "Please enter a valid email address.";
      } else if (errorMessage.includes("user-not-found")) {
        errorMessage = "No account found with this email address.";
      } else if (errorMessage.includes("wrong-password")) {
        errorMessage = "Incorrect password. Please try again.";
      } else if (errorMessage.includes("too-many-requests")) {
        errorMessage = "Too many failed login attempts. Please try again later.";
      } else if (errorMessage.includes("network-request-failed")) {
        errorMessage = "Network error. Please check your internet connection.";
      } else if (errorMessage.includes("configuration-not-found")) {
        errorMessage = "Firebase configuration error. Please contact support.";
      }
      
      console.error("Login error details:", err);
      setError(errorMessage);
      setSuccess(null); // Clear any previous success messages
    } finally {
      setLoading(false);
    }
  };

  const onRegister = async (data: RegisterFormValues) => {
    try {
      setLoading(true);
      setError(null);

      if (!isFirebaseConfigured) {
        throw new Error(
          "Firebase is not configured. Please check your Firebase configuration.",
        );
      }

      // Register the user with Firebase
      const { user, profile } = await registerUser(
        data.email,
        data.password,
        data.name,
        data.role
      );

      // Switch to login tab after successful registration
      setActiveTab("login");
      
      // Show success message
      setSuccess("Registration successful! Please sign in with your credentials.");
      setError(null); // Clear any previous errors
    } catch (err: any) {
      let errorMessage = err.message || "An error occurred during registration";
      
      // Handle specific Firebase registration errors
      if (errorMessage.includes("email-already-in-use")) {
        errorMessage = "An account with this email already exists. Please login instead.";
      } else if (errorMessage.includes("invalid-email")) {
        errorMessage = "Please enter a valid email address.";
      } else if (errorMessage.includes("weak-password")) {
        errorMessage = "Password is too weak. Please use a stronger password (at least 6 characters).";
      } else if (errorMessage.includes("operation-not-allowed")) {
        errorMessage = "Email/password authentication is not enabled. Please contact support.";
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Show configuration warning if Firebase is not configured
  if (!isFirebaseConfigured) {
    return (
      <div className="mx-auto bg-background w-[549px] h-[716px]">
        <Card>
          <CardHeader>
            <CardTitle>Configuration Required</CardTitle>
            <CardDescription>Firebase configuration is missing</CardDescription>
          </CardHeader>
          <CardContent>
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Please configure your Firebase project settings.
                <br />
                Check your Firebase configuration in the code.
              </AlertDescription>
            </Alert>
            <div className="mt-4">
              <Button
                onClick={() =>
                  onAuthSuccess({ email: "demo@example.com" }, "student")
                }
                className="w-full"
              >
                Continue with Demo Mode
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto bg-background">
      {activeTab === "login" ? (
        <Card>
          <CardHeader>
            <CardTitle>Login</CardTitle>
            <CardDescription>
              Enter your credentials to access your account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLoginSubmit(onLogin)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  {...loginRegister("email")}
                />
                {loginErrors.email && (
                  <p className="text-sm text-destructive">
                    {loginErrors.email.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  {...loginRegister("password")}
                />
                {loginErrors.password && (
                  <p className="text-sm text-destructive">
                    {loginErrors.password.message}
                  </p>
                )}
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              
              {success && (
                <Alert className="border-green-200 bg-green-50">
                  <AlertCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">{success}</AlertDescription>
                </Alert>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Logging in..." : "Login"}
              </Button>
            </form>
            <div className="mt-4 text-center">
              <p className="text-sm text-muted-foreground">
                Don't have an account?{" "}
                <Button
                  variant="link"
                  className="p-0"
                  onClick={() => setActiveTab("register")}
                >
                  Register here
                </Button>
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Create an account</CardTitle>
            <CardDescription>
              Enter your information to create an account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleRegisterSubmit(onRegister)}
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  placeholder="John Doe"
                  {...registerRegister("name")}
                />
                {registerErrors.name && (
                  <p className="text-sm text-destructive">
                    {registerErrors.name.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your-email@domain.com"
                  {...registerRegister("email")}
                />
                {registerErrors.email && (
                  <p className="text-sm text-destructive">
                    {registerErrors.email.message}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  Use a valid email address (Gmail, Outlook, etc.)
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  {...registerRegister("password")}
                />
                {registerErrors.password && (
                  <p className="text-sm text-destructive">
                    {registerErrors.password.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <select
                  id="role"
                  {...registerRegister("role")}
                  className="w-full px-3 py-2 border border-input bg-background rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="">Select your role</option>
                  <option value="student">Student</option>
                  <option value="teacher">Teacher</option>
                  <option value="admin">Admin</option>
                </select>
                {registerErrors.role && (
                  <p className="text-sm text-destructive">
                    {registerErrors.role.message}
                  </p>
                )}
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Creating account..." : "Register"}
              </Button>
            </form>
            <div className="mt-4 text-center">
              <p className="text-sm text-muted-foreground">
                Already have an account?{" "}
                <Button
                  variant="link"
                  className="p-0"
                  onClick={() => setActiveTab("login")}
                >
                  Login here
                </Button>
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AuthForm;
