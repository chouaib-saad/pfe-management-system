import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MainLayout } from '@/components/MainLayout';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Project, Project as ProjectType, Department, Teacher } from '@/types';
import { getProjects, getDepartments, getTeachers, updateProject } from '@/utils/localStorage';
import { exportExcel } from '@/utils/excelUtils';
import { DownloadCloud, Search, Filter, Calendar, Users, FileText, Settings, Edit, CalendarX } from 'lucide-react';
import { ChatBotToggle } from '@/components/ChatBotToggle';
import { useToast } from '@/components/ui/use-toast';
import { Form, FormField, FormItem, FormLabel, FormControl } from '@/components/ui/form';
import { useForm } from 'react-hook-form';

// --- DefenseScheduler Implementation ---

class Professor {
  name: string;
  availableSessions: [string, number][];
  supervisedProjects: number;
  roleCounts: { supervisor: number; president: number; rapporteur: number };
  assignedRoles: number;

  constructor(name: string, availableSessions: [string, number][], supervisedProjects: number) {
    this.name = name;
    this.availableSessions = availableSessions;
    this.supervisedProjects = supervisedProjects;
    this.roleCounts = { supervisor: 0, president: 0, rapporteur: 0 };
    this.assignedRoles = 0;
  }

  canTakeRole(role?: 'supervisor' | 'president' | 'rapporteur'): boolean {
    // Each professor must participate in 3x their supervised projects
    if (this.assignedRoles >= this.supervisedProjects * 3) return false;
    if (role && this.roleCounts[role] >= this.supervisedProjects * (role === 'supervisor' ? 1 : 2)) return false;
    return true;
  }

  assignRole(role: 'supervisor' | 'president' | 'rapporteur') {
    this.roleCounts[role]++;
    this.assignedRoles++;
  }
}

class LocalProject {
  id: number;
  studentName: string;
  studentEmail: string;
  title: string;
  supervisor: string;
  constructor(id: number, studentName: string, studentEmail: string, title: string, supervisor: string) {
    this.id = id;
    this.studentName = studentName;
    this.studentEmail = studentEmail;
    this.title = title;
    this.supervisor = supervisor;
  }
}

type DefenseAssignment = {
  date: string;
  sessionNumber: number;
  president: string;
  rapporteur: string;
  supervisor: string;
  project: Project;
};

class DefenseScheduler {
  private assignments: DefenseAssignment[] = [];
  public professors: Professor[];
  public projects: Project[];

  constructor(professors: Professor[], projects: Project[]) {
    this.professors = professors;
    this.projects = projects;
  }

  public schedule(): DefenseAssignment[] {
    const allSessions = this.getAllSessions();
    allSessions.sort(this.compareSessions).forEach(([date, sessionNumber]) => {
      this.processSession(date, sessionNumber);
    });
    return this.assignments;
  }

  private getAllSessions(): [string, number][] {
    const sessionSet = new Set<string>();
    this.professors.forEach(prof => {
      prof.availableSessions.forEach(([date, session]) => {
        sessionSet.add(`${date}::${session}`);
      });
    });
    return Array.from(sessionSet).map(s => {
      const [date, session] = s.split('::');
      return [date, Number(session)] as [string, number];
    });
  }

  private compareSessions(a: [string, number], b: [string, number]) {
    if (a[0] < b[0]) return -1;
    if (a[0] > b[0]) return 1;
    return a[1] - b[1];
  }

  private processSession(date: string, sessionNumber: number): void {
    // Set of all professors assigned to any project in this session (any role)
    const assignedThisSession = new Set<string>();
    const availableProfessors = this.professors.filter(prof =>
      prof.availableSessions.some(([d, s]) => d === date && s === sessionNumber) &&
      prof.canTakeRole()
    );
    while (true) {
      const projectIndex = this.projects.findIndex(project => {
        const supervisor = this.professors.find(p => p.name === project.supervisorId);
        return supervisor &&
          !assignedThisSession.has(supervisor.name) &&
          supervisor.canTakeRole('supervisor') &&
          supervisor.availableSessions.some(([d, s]) => d === date && s === sessionNumber);
      });
      if (projectIndex === -1) break;
      const project = this.projects[projectIndex];
      const supervisor = this.professors.find(p => p.name === project.supervisorId)!;
      // Find president
      const president = availableProfessors.find(p =>
        p.name !== supervisor.name &&
        !assignedThisSession.has(p.name) &&
        p.canTakeRole('president') &&
        p.availableSessions.some(([d, s]) => d === date && s === sessionNumber)
      );
      // Find rapporteur
      const rapporteur = availableProfessors.find(p =>
        p.name !== supervisor.name &&
        p.name !== president?.name &&
        !assignedThisSession.has(p.name) &&
        p.canTakeRole('rapporteur') &&
        p.availableSessions.some(([d, s]) => d === date && s === sessionNumber)
      );
      if (!president || !rapporteur) {
        break; // No more valid assignments for this session
      }
      supervisor.assignRole('supervisor');
      president.assignRole('president');
      rapporteur.assignRole('rapporteur');
      assignedThisSession.add(supervisor.name);
      assignedThisSession.add(president.name);
      assignedThisSession.add(rapporteur.name);
      this.assignments.push({
        date,
        sessionNumber,
        president: president.name,
        rapporteur: rapporteur.name,
        supervisor: supervisor.name,
        project: this.projects.splice(projectIndex, 1)[0]
      });
    }
  }
}

export default function Schedule() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [projects, setProjects] = useState<ProjectType[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('schedule');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [projectDialogOpen, setProjectDialogOpen] = useState(false);
  
  useEffect(() => {
    // Get all scheduled projects
    const allProjects = getProjects();
    setProjects(allProjects);
    
    // Get all departments
    const allDepartments = getDepartments();
    setDepartments(allDepartments);

    // Get all teachers
    const allTeachers = getTeachers();
    setTeachers(allTeachers);
  }, []);
  
  // Get unique dates from projects
  const uniqueDates = [...new Set(projects.filter(p => p.date).map(p => p.date))].sort();
  
  const filteredProjects = projects.filter(project => {
    const matchesSearch = 
      project.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.title.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesDepartment = departmentFilter === 'all' || project.departmentId === departmentFilter;
    const matchesDate = dateFilter === 'all' || project.date === dateFilter;
    
    return matchesSearch && matchesDepartment && matchesDate;
  });

  const scheduledProjects = filteredProjects.filter(p => p.date && p.room);
  const unscheduledProjects = filteredProjects.filter(p => !p.date || !p.room);
  
  const handleExport = () => {
    exportExcel(filteredProjects);
    toast({
      title: "Schedule Exported",
      description: "The schedule has been exported to Excel successfully.",
    });
  };

  const handleEditProject = (project: ProjectType) => {
    setSelectedProject(project);
    setProjectDialogOpen(true);
  };

  const handleSaveProject = (data: any) => {
    if (selectedProject) {
      const updatedProject = { ...selectedProject, ...data };
      updateProject(updatedProject);
      
      // Update projects state
      const updatedProjects = projects.map(p => 
        p.id === updatedProject.id ? updatedProject : p
      );
      setProjects(updatedProjects);
      
      toast({
        title: "Project Updated",
        description: "The project details have been updated successfully.",
      });
      
      setProjectDialogOpen(false);
    }
  };

  const handleCancelSchedule = (projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    if (project) {
      const updatedProject = {
        ...project,
        date: undefined,
        time: undefined,
        room: undefined,
        juryPresidentId: undefined,
        juryPresidentName: undefined,
        rapporteurId: undefined,
        rapporteurName: undefined
      };
      
      updateProject(updatedProject);
      
      // Update projects state
      const updatedProjects = projects.map(p => 
        p.id === updatedProject.id ? updatedProject : p
      );
      setProjects(updatedProjects);
      
      toast({
        title: "Schedule Cancelled",
        description: "The project schedule has been cancelled.",
      });
    }
  };

  const ProjectEditForm = ({ project }: { project: Project }) => {
    const form = useForm({
      defaultValues: {
        title: project.title,
        studentName: project.studentName,
        studentEmail: project.studentEmail,
        supervisor: project.supervisorId
      }
    });
    
    return (
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSaveProject)} className="space-y-4">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Project Title</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="studentName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Student Name</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="studentEmail"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Student Email</FormLabel>
                <FormControl>
                  <Input {...field} type="email" />
                </FormControl>
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="supervisor"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Supervisor</FormLabel>
                <FormControl>
                  <Select 
                    value={field.value} 
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select supervisor" />
                    </SelectTrigger>
                    <SelectContent>
                      {teachers.map(teacher => (
                        <SelectItem key={teacher.id} value={teacher.name}>
                          {teacher.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormControl>
              </FormItem>
            )}
          />
          
          <DialogFooter>
            <Button type="submit">Save Changes</Button>
          </DialogFooter>
        </form>
      </Form>
    );
  };
  
  return (
    <MainLayout>
      <PageHeader
        title="PFE Management System"
        description="Manage and overview all presentation schedules across departments"
        actions={
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              className="gap-2"
              onClick={() => navigate('/department_head/planning/ING')}
            >
              <Calendar size={18} />
              Plan Presentations
            </Button>
            <Button className="gap-2" onClick={handleExport}>
              <DownloadCloud size={18} />
              Export to Excel
            </Button>
          </div>
        }
      />
      
      <div className="mb-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="flex items-center gap-2">
            <TabsTrigger value="schedule" className="flex items-center gap-2">
              <Calendar size={16} />
              Schedule
            </TabsTrigger>
            <TabsTrigger value="projects" className="flex items-center gap-2">
              <FileText size={16} />
              PFE Projects
            </TabsTrigger>
           
          </TabsList>
          
          <TabsContent value="schedule">
            <div className="bg-white shadow-sm border rounded-xl p-6 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search projects or students..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9"
                  />
                </div>
                
                
                
                <div className="flex items-center gap-2">
                  <Filter size={18} className="text-muted-foreground" />
                  <Select value={dateFilter} onValueChange={setDateFilter}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Filter by Date" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Dates</SelectItem>
                      {uniqueDates.map((date, i) => (
                        <SelectItem key={i} value={date || ''}>
                          {date}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="mb-6 flex items-center justify-between">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <Calendar size={20} className="text-primary" />
                  Scheduled Presentations ({scheduledProjects.length})
                </h3>
              </div>
              
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Project</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Time</TableHead>
                      <TableHead>Room</TableHead>
                      <TableHead>Jury</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {scheduledProjects.length > 0 ? (
                      scheduledProjects.map(project => (
                        <TableRow key={project.id}>
                          <TableCell>
                            <div className="font-medium">{project.studentName}</div>
                            <div className="text-xs text-muted-foreground">{project.studentEmail}</div>
                          </TableCell>
                          <TableCell className="max-w-[200px]">
                            <div className="truncate" title={project.title}>
                              {project.title}
                            </div>
                          </TableCell>
                          <TableCell>
                            {departments.find(d => d.id === project.departmentId)?.name || '-'}
                          </TableCell>
                          <TableCell>
                            {project.date}
                          </TableCell>
                          <TableCell>
                            {project.time}
                          </TableCell>
                          <TableCell>
                            {project.room}
                          </TableCell>
                          <TableCell>
                            <div className="text-xs space-y-1">
                              <div><span className="font-medium">Supervisor:</span> {project.supervisorName}</div>
                              <div><span className="font-medium">President:</span> {project.juryPresidentName}</div>
                              <div><span className="font-medium">Rapporteur:</span> {project.rapporteurName}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button 
                                variant="ghost" 
                                size="icon"
                                onClick={() => handleEditProject(project)}
                              >
                                <Edit size={16} />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon"
                                onClick={() => handleCancelSchedule(project.id)}
                              >
                                <CalendarX size={16} />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                          No scheduled projects found matching your filters.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="projects">
            <div className="bg-white shadow-sm border rounded-xl p-6 mb-6">
              <div className="mb-6 flex items-center justify-between">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <FileText size={20} className="text-primary" />
                  All PFE Projects ({projects.length})
                </h3>
                <Button 
                  variant="outline" 
                  className="gap-2" 
                  onClick={() => navigate('/planning/ING')}
                >
                  <Calendar size={16} />
                  Plan New Projects
                </Button>
              </div>
              
              <div className="grid grid-cols-1 gap-6">
                {departments.map(dept => {
                  const deptProjects = projects.filter(p => p.departmentId === dept.id);
                  if (deptProjects.length === 0) return null;
                  
                  return (
                    <Card key={dept.id} className="shadow-sm">
                      <CardHeader className="pb-2">
                        <div className="flex justify-between items-center">
                          <CardTitle>{dept.name}</CardTitle>
                          <Badge>{deptProjects.length} Projects</Badge>
                        </div>
                        <CardDescription>
                          Director: {dept.directorName} ({dept.directorEmail})
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="pb-2">
                        <div className="border rounded-lg overflow-hidden">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Student</TableHead>
                                <TableHead>Project Title</TableHead>
                                <TableHead>Supervisor</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Actions</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {deptProjects.map(project => (
                                <TableRow key={project.id}>
                                  <TableCell>
                                    <div className="font-medium">{project.studentName}</div>
                                    <div className="text-xs text-muted-foreground">{project.studentEmail}</div>
                                  </TableCell>
                                  <TableCell className="max-w-[300px]">
                                    <div className="truncate" title={project.title}>
                                      {project.title}
                                    </div>
                                  </TableCell>
                                  <TableCell>{project.supervisorName}</TableCell>
                                  <TableCell>
                                    {project.date && project.room ? (
                                      <Badge className="bg-green-100 text-green-800 hover:bg-green-200 border-green-200">
                                        Scheduled
                                      </Badge>
                                    ) : (
                                      <Badge variant="outline" className="bg-yellow-50 text-yellow-800 hover:bg-yellow-100 border-yellow-200">
                                        Not Scheduled
                                      </Badge>
                                    )}
                                  </TableCell>
                                  <TableCell>
                                    <Button 
                                      variant="ghost" 
                                      size="sm"
                                      className="h-8 gap-1"
                                      onClick={() => handleEditProject(project)}
                                    >
                                      <Edit size={14} />
                                      Edit
                                    </Button>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      </CardContent>
                      <CardFooter>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-full"
                          onClick={() => navigate(`/planning/ING/${dept.id}`)}
                        >
                          Manage Department
                        </Button>
                      </CardFooter>
                    </Card>
                  );
                })}
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="teachers">
            <div className="bg-white shadow-sm border rounded-xl p-6 mb-6">
              <div className="mb-6 flex items-center justify-between">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <Users size={20} className="text-primary" />
                  Teachers and Jury Members ({teachers.length})
                </h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {departments.map(dept => {
                  const deptTeachers = teachers.filter(t => t.departmentId === dept.id);
                  if (deptTeachers.length === 0) return null;
                  
                  return (
                    <Card key={dept.id} className="shadow-sm">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base">{dept.name} Department</CardTitle>
                        <CardDescription className="text-xs">
                          {deptTeachers.length} teachers
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="max-h-64 overflow-y-auto">
                        <div className="space-y-2">
                          {deptTeachers.map(teacher => {
                            const supervisedCount = projects.filter(
                              p => p.supervisorId === teacher.id
                            ).length;
                            
                            const juryCount = projects.filter(
                              p => p.juryPresidentId === teacher.id || p.rapporteurId === teacher.id
                            ).length;
                            
                            const totalParticipations = supervisedCount + juryCount;
                            
                            return (
                              <div key={teacher.id} className="flex justify-between items-center p-2 border rounded-md bg-muted/30">
                                <div className="flex-1">
                                  <div className="font-medium text-sm">{teacher.name}</div>
                                  <div className="text-xs text-muted-foreground">{teacher.email}</div>
                                </div>
                                <div className="flex gap-2">
                                  <Badge variant="outline" className="text-xs">
                                    Supervised: {supervisedCount}
                                  </Badge>
                                  <Badge variant="outline" className="text-xs">
                                    Jury: {juryCount}
                                  </Badge>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="departments">
            <div className="bg-white shadow-sm border rounded-xl p-6 mb-6">
              <div className="mb-6 flex items-center justify-between">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <Settings size={20} className="text-primary" />
                  Department Management ({departments.length})
                </h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {departments.map(dept => {
                  const deptProjects = projects.filter(p => p.departmentId === dept.id);
                  const deptTeachers = teachers.filter(t => t.departmentId === dept.id);
                  const scheduledProjects = deptProjects.filter(p => p.date && p.room);
                  
                  return (
                    <Card key={dept.id} className="shadow-sm">
                      <CardHeader className="pb-3">
                        <div className="flex justify-between items-center">
                          <div>
                            <CardTitle className="text-lg">{dept.name}</CardTitle>
                            <CardDescription>Type: {dept.type}</CardDescription>
                          </div>
                          <Badge variant="outline" className={`
                            ${dept.type === 'ING' ? 'bg-blue-50 text-blue-700 border-blue-200' : 
                              dept.type === 'MASTER' ? 'bg-purple-50 text-purple-700 border-purple-200' : 
                              'bg-green-50 text-green-700 border-green-200'}
                          `}>
                            {dept.type}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="pb-2">
                        <div className="text-sm space-y-2">
                          <div><span className="font-medium">Director:</span> {dept.directorName}</div>
                          <div><span className="font-medium">Email:</span> {dept.directorEmail}</div>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-2 mt-4">
                          <div className="p-3 bg-muted/30 rounded-md text-center">
                            <div className="text-lg font-bold">{deptProjects.length}</div>
                            <div className="text-xs text-muted-foreground">Projects</div>
                          </div>
                          <div className="p-3 bg-muted/30 rounded-md text-center">
                            <div className="text-lg font-bold">{deptTeachers.length}</div>
                            <div className="text-xs text-muted-foreground">Teachers</div>
                          </div>
                          <div className="p-3 bg-muted/30 rounded-md text-center">
                            <div className="text-lg font-bold">
                              {scheduledProjects.length}/{deptProjects.length}
                            </div>
                            <div className="text-xs text-muted-foreground">Scheduled</div>
                          </div>
                        </div>
                      </CardContent>
                      <CardFooter>
                        <Button 
                          className="w-full" 
                          variant="outline"
                          onClick={() => navigate(`/planning/${dept.type}/${dept.id}`)}
                        >
                          Manage Planning
                        </Button>
                      </CardFooter>
                    </Card>
                  );
                })}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
      
      <Dialog open={projectDialogOpen} onOpenChange={setProjectDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Project</DialogTitle>
            <DialogDescription>
              Update the project details below
            </DialogDescription>
          </DialogHeader>
          
          {selectedProject && <ProjectEditForm project={selectedProject} />}
        </DialogContent>
      </Dialog>
      
      <ChatBotToggle />
    </MainLayout>
  );
}
