import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ChatBotToggle } from "@/components/ChatBotToggle";
import { useAuth } from "@/contexts/AuthContext";
import { Eye, EyeOff } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      setError("Please enter both email and password");
      return;
    }
    
    try {
      setError("");
      setLoading(true);
      
      // For testing purposes, accept any of these credentials:
      // admin@example.com (admin)
      // moez.rouis@issatso.u-sousse.tn (department head)
      // ahmed@example.com (teacher)
      // student@example.com (student)
      const user = await login(email, password);
      
      if (user) {
        if (user.role === 'department_head') {
          navigate('/department_head/teachers');
        } else if (user.role === 'admin') {
          navigate('/admin/departments');
        } else {
          navigate('/teacher/Calendar');
        }
      } else {
        setError("Failed to login. Please check your credentials.");
      }
    } catch (err) {
      setError("Failed to login. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="w-full max-w-[1000px] flex rounded-2xl overflow-hidden shadow-2xl bg-white">
        <div className="hidden lg:block lg:w-1/2 bg-primary-gradient p-12 text-white relative overflow-hidden">
          <h2 className="text-3xl font-bold mb-4">Welcome back!</h2>
          <p className="mb-8 opacity-90">
            Login to access your personal space and manage your final year projects.
          </p>
          
          <ul className="space-y-4">
            <li className="flex items-center gap-2">
              <div className="h-6 w-6 rounded-full bg-white/20 flex items-center justify-center text-xs">✓</div>
              <span>Access your ongoing projects</span>
            </li>
            <li className="flex items-center gap-2">
              <div className="h-6 w-6 rounded-full bg-white/20 flex items-center justify-center text-xs">✓</div>
              <span>Check your calendar</span>
            </li>
            <li className="flex items-center gap-2">
              <div className="h-6 w-6 rounded-full bg-white/20 flex items-center justify-center text-xs">✓</div>
              <span>Communicate with your jury</span>
            </li>
            <li className="flex items-center gap-2">
              <div className="h-6 w-6 rounded-full bg-white/20 flex items-center justify-center text-xs">✓</div>
              <span>Track your progress</span>
            </li>
          </ul>
          
          <div className="absolute inset-0 z-0 opacity-30">
            <div className="absolute top-[-100px] right-[-100px] h-[300px] w-[300px] rounded-full bg-white/10" />
            <div className="absolute bottom-[-50px] left-[-50px] h-[200px] w-[200px] rounded-full bg-white/10" />
            <div className="absolute bottom-[100px] right-[50px] h-[100px] w-[100px] rounded-full bg-white/10" />
          </div>
        </div>
        
        <div className="w-full lg:w-1/2 p-8">
          <div className="text-center mb-8">
            <div className="h-14 w-14 rounded-xl bg-primary-gradient text-white text-2xl font-bold flex items-center justify-center mx-auto mb-4">
              P
            </div>
            <h2 className="text-2xl font-bold">Login</h2>
            <p className="text-slate-500">Enter your credentials to access your account</p>
          </div>
          
          {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="remember"
                  className="h-4 w-4 rounded border-gray-300 text-primary"
                />
                <Label htmlFor="remember" className="text-sm">Remember me</Label>
              </div>
              
              <a href="#" className="text-sm text-primary hover:underline">
                Forgot password?
              </a>
            </div>
            
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </Button>
            
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-white px-2 text-gray-500">or continue with</span>
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-3">
              <Button variant="outline" type="button" className="h-12">
                <svg className="h-5 w-5 text-red-500" viewBox="0 0 24 24">
                  <path d="M12.545 10.239v3.818h5.556c-.23 1.41-1.682 4.14-5.556 4.14-3.346 0-6.078-2.764-6.078-6.174s2.732-6.174 6.078-6.174c1.886 0 3.15.813 3.88 1.516l2.664-2.561C17.634 3.182 15.32 2.4 12.545 2.4 7.538 2.4 3.6 6.338 3.6 11.023s3.938 8.623 8.945 8.623c5.157 0 8.575-3.616 8.575-8.717 0-.587-.07-1.035-.155-1.494h-8.42z" />
                </svg>
              </Button>
              <Button variant="outline" type="button" className="h-12">
                <svg className="h-5 w-5 text-blue-500" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </Button>
              <Button variant="outline" type="button" className="h-12">
                <svg className="h-5 w-5" viewBox="0 0 24 24">
                  <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
                </svg>
              </Button>
            </div>
          </form>
        </div>
      </div>
      
      <ChatBotToggle />
    </div>
  );
}
