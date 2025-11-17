import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";

// Admin imports
import { default as AdminCalendar } from "./pages/admin/Calendar";
import { default as AdminDashboard } from "./pages/admin/Dashboard";
import { default as AdminDepartmentPlanning } from "./pages/admin/DepartmentPlanning";
import { default as AdminDepartments } from "./pages/admin/Departments";
import { default as AdminPlanningSelection } from "./pages/admin/PlanningSelection";
import { default as AdminProjects } from "./pages/admin/Projects";
import { default as AdminSchedule } from "./pages/admin/Schedule";
import { default as AdminSettings } from "./pages/admin/Settings";
import { default as AdminStatistics } from "./pages/admin/Statistics";
import { default as AdminTeacherAvailability } from "./pages/admin/TeacherAvailability";
import { default as AdminTeachers } from "./pages/admin/Teachers";

// Department Head imports
import { default as DepartmentHeadCalendar } from "./pages/department_head/Calendar";
import { default as DepartmentHeadDepartmentPlanning } from "./pages/department_head/DepartmentPlanning";
import { default as DepartmentHeadPlanningSelection } from "./pages/department_head/PlanningSelection";
import { default as DepartmentHeadProjects } from "./pages/department_head/Projects";
import { default as DepartmentHeadSchedule } from "./pages/department_head/Schedule";
import { default as DepartmentHeadSettings } from "./pages/department_head/Settings";
import { default as DepartmentHeadTeacherAvailability } from "./pages/department_head/TeacherAvailability";
import { default as DepartmentHeadTeachers } from "./pages/department_head/Teachers";

// Teacher imports
import { default as TeacherCalendar } from "./pages/teacher/teacherCalendar";
import { default as TeacherAvailabilityManager } from "./pages/teacher/teacherAvailabilityManager";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Navigate to="/login" />} />
            <Route path="/login" element={<Login />} />
            
            {/* Admin routes */}
            <Route path="/admin/dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/departments" element={<ProtectedRoute><AdminDepartments /></ProtectedRoute>} />
            <Route path="/admin/projects" element={<ProtectedRoute><AdminProjects /></ProtectedRoute>} />
            <Route path="/admin/teachers" element={<ProtectedRoute><AdminTeachers /></ProtectedRoute>} />
            <Route path="/admin/planning/:type" element={<ProtectedRoute><AdminPlanningSelection /></ProtectedRoute>} />
            <Route path="/admin/planning/:type/:departmentId" element={<ProtectedRoute><AdminDepartmentPlanning /></ProtectedRoute>} />
            <Route path="/admin/schedule" element={<ProtectedRoute><AdminSchedule /></ProtectedRoute>} />
            <Route path="/admin/statistics" element={<ProtectedRoute><AdminStatistics /></ProtectedRoute>} />
            <Route path="/admin/settings" element={<ProtectedRoute><AdminSettings /></ProtectedRoute>} />
            <Route path="/admin/teacher-availability" element={<ProtectedRoute><AdminTeacherAvailability /></ProtectedRoute>} />
            <Route path="/admin/calendar" element={<ProtectedRoute><AdminCalendar /></ProtectedRoute>} />

            {/* Department Head routes */}
            <Route path="/department_head/projects" element={<ProtectedRoute><DepartmentHeadProjects /></ProtectedRoute>} />
            <Route path="/department_head/planning/:type" element={<ProtectedRoute><DepartmentHeadPlanningSelection /></ProtectedRoute>} />
            <Route path="/department_head/planning/:type/:departmentId" element={<ProtectedRoute><DepartmentHeadDepartmentPlanning /></ProtectedRoute>} />
            <Route path="/department_head/schedule" element={<ProtectedRoute><DepartmentHeadSchedule /></ProtectedRoute>} />
            <Route path="/department_head/settings" element={<ProtectedRoute><DepartmentHeadSettings /></ProtectedRoute>} />
            <Route path="/department_head/teacher-availability" element={<ProtectedRoute><DepartmentHeadTeacherAvailability /></ProtectedRoute>} />
            <Route path="/department_head/calendar" element={<ProtectedRoute><DepartmentHeadCalendar /></ProtectedRoute>} />
            <Route path="/department_head/teachers" element={<ProtectedRoute><DepartmentHeadTeachers /></ProtectedRoute>} />

            {/* Teacher routes */}
            <Route path="/teacher/calendar" element={<ProtectedRoute><TeacherCalendar /></ProtectedRoute>} />
            <Route path="/teacher/availability" element={<ProtectedRoute><TeacherAvailabilityManager /></ProtectedRoute>} />

            {/* 404 Catch all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
