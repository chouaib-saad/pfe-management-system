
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
import { Project, Department, Teacher } from '@/types';
import { getProjects, getDepartments, getTeachers, updateProject } from '@/utils/localStorage';
import { exportExcel } from '@/utils/excelUtils';
import { DownloadCloud, Search, Filter, Calendar, Users, FileText, Settings, Edit, CalendarX } from 'lucide-react';
import { ChatBotToggle } from '@/components/ChatBotToggle';
import { useToast } from '@/components/ui/use-toast';
import { Form, FormField, FormItem, FormLabel, FormControl } from '@/components/ui/form';
import { useForm } from 'react-hook-form';

export default function Schedule() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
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

  const handleEditProject = (project: Project) => {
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
        supervisorName: project.supervisorName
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
            name="supervisorName"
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
              onClick={() => navigate('/planning/ING')}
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
          <TabsList className="grid grid-cols-4 mb-6">
            <TabsTrigger value="schedule" className="flex items-center gap-2">
              <Calendar size={16} />
              Schedule
            </TabsTrigger>
            <TabsTrigger value="projects" className="flex items-center gap-2">
              <FileText size={16} />
              PFE Projects
            </TabsTrigger>
            <TabsTrigger value="teachers" className="flex items-center gap-2">
              <Users size={16} />
              Teachers
            </TabsTrigger>
            <TabsTrigger value="departments" className="flex items-center gap-2">
              <Settings size={16} />
              Departments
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
                  <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Filter by Department" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Departments</SelectItem>
                      {departments.map(dept => (
                        <SelectItem key={dept.id} value={dept.id}>
                          {dept.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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
