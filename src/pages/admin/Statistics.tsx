
import { useState, useEffect } from 'react';
import { MainLayout } from '@/components/MainLayout';
import { PageHeader } from '@/components/PageHeader';
import { DashboardCard } from '@/components/DashboardCard';
import { getProjects, getDepartments, getTeachers } from '@/utils/localStorage';
import { Project, Department, Teacher } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { PieChart as PieChartIcon, BarChart as BarChartIcon, Users, GraduationCap, Building } from 'lucide-react';
import { ChatBotToggle } from '@/components/ChatBotToggle';

export default function Statistics() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  
  useEffect(() => {
    const allProjects = getProjects();
    const allDepartments = getDepartments();
    const allTeachers = getTeachers();
    
    setProjects(allProjects);
    setDepartments(allDepartments);
    setTeachers(allTeachers);
  }, []);
  
  // Calculate statistics
  const scheduledProjects = projects.filter(p => p.date && p.room);
  const pendingProjects = projects.filter(p => !p.date || !p.room);
  const scheduledPercentage = projects.length > 0 
    ? Math.round((scheduledProjects.length / projects.length) * 100)
    : 0;
    
  // Projects by department data
  const projectsByDepartment = departments.map(dept => {
    const count = projects.filter(p => p.departmentId === dept.id).length;
    return {
      name: dept.name,
      count
    };
  }).sort((a, b) => b.count - a.count);
  
  // Projects by type data
  const ingProjects = projects.filter(p => {
    const dept = departments.find(d => d.id === p.departmentId);
    return dept?.type === 'ING';
  }).length;
  
  const masterProjects = projects.filter(p => {
    const dept = departments.find(d => d.id === p.departmentId);
    return dept?.type === 'MASTER';
  }).length;
  
  const licenceProjects = projects.filter(p => {
    const dept = departments.find(d => d.id === p.departmentId);
    return dept?.type === 'LICENCE';
  }).length;
  
  const projectsByType = [
    { name: 'ING', value: ingProjects },
    { name: 'MASTER', value: masterProjects },
    { name: 'LICENCE', value: licenceProjects }
  ];
  
  // Teachers with most projects
  const teachersWithProjects = teachers.map(teacher => {
    const supervisedProjects = projects.filter(p => p.supervisorId === teacher.id).length;
    const juryParticipations = projects.filter(p => 
      p.juryPresidentId === teacher.id || p.rapporteurId === teacher.id
    ).length;
    
    return {
      name: teacher.name,
      supervised: supervisedProjects,
      participations: juryParticipations
    };
  }).sort((a, b) => b.supervised - a.supervised).slice(0, 5);
  
  // Colors for the pie chart
  const COLORS = ['#8884d8', '#82ca9d', '#ffc658'];
  
  return (
    <MainLayout>
      <PageHeader
        title="Statistics"
        description="Overview of projects, departments and schedules"
      />
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <DashboardCard
          title="Total Projects"
          icon={<GraduationCap size={20} />}
          className="border-primary/20"
        >
          <div className="text-3xl font-bold">{projects.length}</div>
          <div className="flex justify-between text-sm text-muted-foreground mt-2">
            <span>Scheduled: {scheduledProjects.length}</span>
            <span>Pending: {pendingProjects.length}</span>
          </div>
          <div className="w-full bg-muted h-2 rounded-full mt-2">
            <div 
              className="bg-primary h-2 rounded-full" 
              style={{ width: `${scheduledPercentage}%` }}
            ></div>
          </div>
          <div className="text-right text-sm text-muted-foreground mt-1">
            {scheduledPercentage}% complete
          </div>
        </DashboardCard>
        
        <DashboardCard
          title="Departments"
          icon={<Building size={20} />}
          className="border-primary/20"
        >
          <div className="text-3xl font-bold">{departments.length}</div>
          <div className="grid grid-cols-3 gap-2 mt-2">
            <div className="bg-primary/10 rounded-lg p-2 text-center">
              <div className="text-lg font-medium">
                {departments.filter(d => d.type === 'ING').length}
              </div>
              <div className="text-xs text-muted-foreground">ING</div>
            </div>
            <div className="bg-primary/10 rounded-lg p-2 text-center">
              <div className="text-lg font-medium">
                {departments.filter(d => d.type === 'MASTER').length}
              </div>
              <div className="text-xs text-muted-foreground">MASTER</div>
            </div>
            <div className="bg-primary/10 rounded-lg p-2 text-center">
              <div className="text-lg font-medium">
                {departments.filter(d => d.type === 'LICENCE').length}
              </div>
              <div className="text-xs text-muted-foreground">LICENCE</div>
            </div>
          </div>
        </DashboardCard>
        
        <DashboardCard
          title="Teachers"
          icon={<Users size={20} />}
          className="border-primary/20"
        >
          <div className="text-3xl font-bold">{teachers.length}</div>
          <div className="text-sm text-muted-foreground mt-1">
            Average of {projects.length > 0 && teachers.length > 0 
              ? (projects.length / teachers.length).toFixed(1) 
              : 0
            } projects per teacher
          </div>
          <div className="text-sm text-muted-foreground">
            {projects.filter(p => p.supervisorId).length} projects with assigned supervisors
          </div>
        </DashboardCard>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card className="overflow-hidden">
          <div className="p-4 border-b">
            <div className="flex items-center gap-2 text-lg font-medium">
              <BarChartIcon size={18} className="text-primary" />
              Projects by Department
            </div>
          </div>
          <CardContent className="pt-6 px-2">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={projectsByDepartment}
                margin={{ top: 5, right: 30, left: 20, bottom: 60 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  angle={-45} 
                  textAnchor="end" 
                  tick={{ fontSize: 12 }}
                  height={60}
                />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#8884d8" name="Projects" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        
        <Card className="overflow-hidden">
          <div className="p-4 border-b">
            <div className="flex items-center gap-2 text-lg font-medium">
              <PieChartIcon size={18} className="text-primary" />
              Projects by Type
            </div>
          </div>
          <CardContent className="pt-6">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={projectsByType}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {projectsByType.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
      
      <Card className="overflow-hidden">
        <div className="p-4 border-b">
          <div className="flex items-center gap-2 text-lg font-medium">
            <Users size={18} className="text-primary" />
            Teachers with Most Projects
          </div>
        </div>
        <CardContent className="pt-6 px-2">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={teachersWithProjects}
              margin={{ top: 5, right: 30, left: 20, bottom: 60 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="name" 
                angle={-45} 
                textAnchor="end" 
                tick={{ fontSize: 12 }}
                height={60}
              />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="supervised" fill="#8884d8" name="Supervised Projects" />
              <Bar dataKey="participations" fill="#82ca9d" name="Jury Participations" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      
      <ChatBotToggle />
    </MainLayout>
  );
}
