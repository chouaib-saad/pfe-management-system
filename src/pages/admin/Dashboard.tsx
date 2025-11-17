import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MainLayout } from '@/components/MainLayout';
import { PageHeader } from '@/components/PageHeader';
import { DashboardCard } from '@/components/DashboardCard';
import { useAuth } from '@/contexts/AuthContext';
import { Calendar, FileSpreadsheet, GraduationCap, Users, Building } from 'lucide-react';
import { ChatBotToggle } from '@/components/ChatBotToggle';
import { getDepartments, getProjects, getTeachers } from '@/utils/localStorage';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate(); const getPathPrefix = () => {
    if (user?.role === 'admin') return '/admin';
    if (user?.role === 'department_head') return '/department_head';
    return '';
  };

  
  const departments = getDepartments();
  const projects = getProjects();
  const teachers = getTeachers();
  
  // Filter based on user role and department
  const filteredDepartments = user?.role === 'department_head' && user.departmentId 
    ? departments.filter(dept => dept.id === user.departmentId)
    : departments;
    
  const filteredProjects = user?.role === 'department_head' && user.departmentId
    ? projects.filter(proj => proj.departmentId === user.departmentId)
    : projects;

  const ingDepartments = departments.filter(dept => dept.type === 'ING');
  const masterDepartments = departments.filter(dept => dept.type === 'MASTER');
  const licenceDepartments = departments.filter(dept => dept.type === 'LICENCE');
  
  const scheduledProjects = projects.filter(proj => proj.date && proj.room);
  const pendingProjects = projects.filter(proj => !proj.date || !proj.room);
  
  return (
    <MainLayout>
      <PageHeader
        title={`Welcome, ${user?.name || 'User'}`}
        description={`Manage PFE presentations and schedules`}
      />
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <DashboardCard
          title="Planning ING"
          icon={<GraduationCap size={20} />}
          onClick={() => navigate(`${getPathPrefix()}/planning/ING`)}
        >
          <div className="text-3xl font-bold mb-2">{ingDepartments.length}</div>
          <div className="text-muted-foreground">Departments</div>
        </DashboardCard>
        
        <DashboardCard
          title="Planning MASTER"
          icon={<GraduationCap size={20} />}
          onClick={() => navigate(`${getPathPrefix()}/planning/MASTER`)}
        >
          <div className="text-3xl font-bold mb-2">{masterDepartments.length}</div>
          <div className="text-muted-foreground">Departments</div>
        </DashboardCard>
        
        <DashboardCard
          title="Planning LICENCE"
          icon={<GraduationCap size={20} />}
          onClick={() => navigate(`${getPathPrefix()}/planning/LICENCE`)}
        >
          <div className="text-3xl font-bold mb-2">{licenceDepartments.length}</div>
          <div className="text-muted-foreground">Departments</div>
        </DashboardCard>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <DashboardCard
          title="Projects"
          icon={<FileSpreadsheet size={20} />}
          onClick={() => navigate(`${getPathPrefix()}/projects`)}
        >
          <div className="text-3xl font-bold mb-2">{filteredProjects.length}</div>
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Scheduled: {scheduledProjects.length}</span>
            <span>Pending: {pendingProjects.length}</span>
          </div>
        </DashboardCard>
        
        <DashboardCard
          title="Departments"
          icon={<Building size={20} />}
          onClick={() => navigate(`${getPathPrefix()}/departments`)}
        >
          <div className="text-3xl font-bold mb-2">{filteredDepartments.length}</div>
          <div className="text-muted-foreground">Total departments</div>
        </DashboardCard>
        
        <DashboardCard
          title="Teachers"
          icon={<Users size={20} />}
          onClick={() => navigate(`${getPathPrefix()}/teachers`)}
        >
          <div className="text-3xl font-bold mb-2">{teachers.length}</div>
          <div className="text-muted-foreground">Registered teachers</div>
        </DashboardCard>
        
        <DashboardCard
          title="Schedule"
          icon={<Calendar size={20} />}
          onClick={() => navigate(`${getPathPrefix()}/schedule`)}
        >
          <div className="text-3xl font-bold mb-2">{scheduledProjects.length}</div>
          <div className="text-muted-foreground">Scheduled presentations</div>
        </DashboardCard>
      </div>
      
      <ChatBotToggle />
    </MainLayout>
  );
}
