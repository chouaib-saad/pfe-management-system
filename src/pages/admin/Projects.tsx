import React, { useState, useEffect, useRef } from "react";
import { MainLayout } from "@/components/MainLayout";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { 
  FileSpreadsheet, 
  Plus, 
  Filter, 
  Download, 
  Upload, 
  Calendar, 
  Edit,
  Trash2,
  MoreHorizontal,
  Search
} from "lucide-react";
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  getProjects, 
  getDepartments, 
  getTeachers, 
  addProject, 
  updateProject, 
  deleteProject
} from "@/utils/localStorage";
import { useNavigate, useLocation } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Project, Department, Teacher } from "@/types";
import { v4 as uuidv4 } from "uuid";
import { useToast } from "@/hooks/use-toast";
import { exportExcel, importExcel } from "@/utils/excelUtils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const navigate = useNavigate();
  const location = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [importFormOpen, setImportFormOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");
  const [activeTab, setActiveTab] = useState("by-department");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    id: "",
    studentName: "",
    studentEmail: "",
    title: "",
    supervisorId: "",
    supervisorName: "",
    departmentId: ""
  });

  useEffect(() => {
    // Load data
    setProjects(getProjects());
    setDepartments(getDepartments());
    setTeachers(getTeachers());

    // Check if we're coming from teachers page with a filter
    if (location.state?.teacherId) {
      setActiveTab("by-teacher");
      // Set filter by teacher ID
      const teacherId = location.state.teacherId;
      const teacher = getTeachers().find(t => t.id === teacherId);
      if (teacher) {
        toast({
          title: "Teacher Filter Applied",
          description: `Showing projects for ${teacher.name}`
        });
      }
    }
  }, [location.state]);

  const departmentMap = departments.reduce((acc, dept) => {
    acc[dept.id] = dept;
    return acc;
  }, {} as Record<string, Department>);

  const teacherMap = teachers.reduce((acc, teacher) => {
    acc[teacher.id] = teacher;
    return acc;
  }, {} as Record<string, Teacher>);

  const handleOpenForm = (project?: Project) => {
    if (project) {
      setFormData({
        id: project.id,
        studentName: project.studentName,
        studentEmail: project.studentEmail,
        title: project.title,
        supervisorId: project.supervisorId,
        supervisorName: project.supervisorName,
        departmentId: project.departmentId
      });
      setCurrentProject(project);
    } else {
      setFormData({
        id: uuidv4(),
        studentName: "",
        studentEmail: "",
        title: "",
        supervisorId: "",
        supervisorName: "",
        departmentId: departments.length > 0 ? departments[0].id : ""
      });
      setCurrentProject(null);
    }
    setFormOpen(true);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    if (name === "supervisorId") {
      const teacher = teacherMap[value];
      setFormData(prev => ({ 
        ...prev, 
        [name]: value,
        supervisorName: teacher ? teacher.name : ""
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = () => {
    try {
      // Form validation
      if (!formData.studentName || !formData.title || !formData.supervisorId || !formData.departmentId) {
        toast({
          title: "Validation Error",
          description: "Please fill all required fields",
          variant: "destructive"
        });
        return;
      }

      const projectData: Project = {
        id: formData.id,
        studentName: formData.studentName,
        studentEmail: formData.studentEmail,
        title: formData.title,
        supervisorId: formData.supervisorId,
        supervisorName: formData.supervisorName,
        departmentId: formData.departmentId
      };

      // Update or create project
      if (currentProject) {
        updateProject(projectData);
        toast({
          title: "Project Updated",
          description: `Project has been updated successfully`
        });
      } else {
        addProject(projectData);
        toast({
          title: "Project Added",
          description: `Project has been added successfully`
        });

        // Update teacher's supervised projects count
        const supervisorId = projectData.supervisorId;
        if (supervisorId) {
          const teacher = teachers.find(t => t.id === supervisorId);
          if (teacher) {
            teacher.supervisedProjects += 1;
            // Update teacher in storage
            // updateTeacher(teacher); // Uncomment if needed
          }
        }
      }

      // Refresh projects list
      setProjects(getProjects());
      setFormOpen(false);
    } catch (error) {
      console.error("Error saving project:", error);
      toast({
        title: "Error",
        description: "An error occurred while saving the project information",
        variant: "destructive"
      });
    }
  };

  const handleDelete = (project: Project) => {
    setCurrentProject(project);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = () => {
    try {
      if (currentProject) {
        deleteProject(currentProject.id);
        setProjects(getProjects());
        toast({
          title: "Project Deleted",
          description: `The project has been deleted successfully`
        });
      }
      setDeleteConfirmOpen(false);
    } catch (error) {
      console.error("Error deleting project:", error);
      toast({
        title: "Error",
        description: "An error occurred while deleting the project",
        variant: "destructive"
      });
    }
  };

  const handleExport = () => {
    try {
      exportExcel(filteredProjects);
      toast({
        title: "Projects Exported",
        description: "All projects have been exported to Excel successfully"
      });
    } catch (error) {
      console.error("Export error:", error);
      toast({
        title: "Export Error",
        description: "An error occurred while exporting projects",
        variant: "destructive"
      });
    }
  };

  const handleImportClick = () => {
    setImportFormOpen(true);
  };

  const handleFileSelection = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    try {
      const importedProjects = await importExcel(file);
      
      // Validate and process imported projects
      if (importedProjects.length === 0) {
        toast({
          title: "Import Error",
          description: "No valid projects found in the file",
          variant: "destructive"
        });
        return;
      }
      
      // Match teacher names with IDs
      const processedProjects = importedProjects.map(project => {
        const matchedTeacher = teachers.find(t => 
          t.name.toLowerCase() === project.supervisorName?.toLowerCase());
        
        if (matchedTeacher) {
          project.supervisorId = matchedTeacher.id;
          project.departmentId = matchedTeacher.departmentId;
        } else {
          project.supervisorId = "";
        }
        
        if (!project.id) {
          project.id = uuidv4();
        }
        
        return project;
      });
      
      // Add the projects
      processedProjects.forEach(project => {
        if (project.supervisorId && project.departmentId) {
          addProject(project);
        }
      });
      
      // Update state
      setProjects(getProjects());
      setImportFormOpen(false);
      
      toast({
        title: "Import Successful",
        description: `${processedProjects.length} projects have been imported`
      });
    } catch (error) {
      console.error("Import error:", error);
      toast({
        title: "Import Error",
        description: "An error occurred while importing projects",
        variant: "destructive"
      });
    }
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Apply filters
  const filteredProjects = projects.filter(project => {
    // Apply search filter
    const matchesSearch = 
      project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.studentEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.supervisorName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (departmentMap[project.departmentId]?.name || "").toLowerCase().includes(searchTerm.toLowerCase());

    // Apply department filter
    const matchesDepartment = departmentFilter === 'all' || project.departmentId === departmentFilter;
    
    // Apply status filter
    const isScheduled = project.date && project.room;
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'scheduled' && isScheduled) || 
                         (statusFilter === 'pending' && !isScheduled);
                         
    // Apply type filter (based on department type)
    const departmentType = departmentMap[project.departmentId]?.type || "";
    const matchesType = typeFilter === 'all' || departmentType === typeFilter;
    
    // Apply teacher filter if coming from teachers page
    let matchesTeacher = true;
    if (location.state?.teacherId) {
      const teacherId = location.state.teacherId;
      matchesTeacher = project.supervisorId === teacherId || 
                      project.juryPresidentId === teacherId || 
                      project.rapporteurId === teacherId;
    }
    
    return matchesSearch && matchesDepartment && matchesStatus && matchesType && matchesTeacher;
  });

  const scheduledProjects = filteredProjects.filter(proj => proj.date && proj.room);
  const pendingProjects = filteredProjects.filter(proj => !proj.date || !proj.room);

  // Group projects by department
  const groupedProjects = filteredProjects.reduce((acc, project) => {
    const deptId = project.departmentId || "unassigned";
    const status = project.date && project.room ? "scheduled" : "pending";
    
    if (!acc[deptId]) {
      acc[deptId] = { scheduled: [], pending: [] };
    }
    
    acc[deptId][status].push(project);
    return acc;
  }, {} as Record<string, { scheduled: Project[], pending: Project[] }>);

  // Group by teacher
  const groupedByTeacher = filteredProjects.reduce((acc, project) => {
    const teacherId = project.supervisorId || "unassigned";
    
    if (!acc[teacherId]) {
      acc[teacherId] = [];
    }
    
    acc[teacherId].push(project);
    return acc;
  }, {} as Record<string, Project[]>);

  return (
    <MainLayout>
      <PageHeader
        title="PFE Management"
        description="Manage all projects and presentations"
        actions={
          <>
            <Button variant="outline" size="sm" onClick={handleImportClick}>
              <Upload className="mr-2 h-4 w-4" /> Import
            </Button>
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="mr-2 h-4 w-4" /> Export
            </Button>
            <Button size="sm" onClick={() => handleOpenForm()}>
              <Plus className="mr-2 h-4 w-4" /> Add Project
            </Button>
          </>
        }
      />

      <div className="mb-6">
        <div className="flex flex-wrap gap-4 mb-4">
          <div className="relative flex-grow max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search projects..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Department" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Departments</SelectItem>
              {departments.map((dept) => (
                <SelectItem key={dept.id} value={dept.id}>
                  {dept.name} ({dept.type})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="ING">ING</SelectItem>
              <SelectItem value="MASTER">MASTER</SelectItem>
              <SelectItem value="LICENCE">LICENCE</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="scheduled">Scheduled</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="outline" className="px-3 py-1">
            <FileSpreadsheet className="h-4 w-4 mr-2" />
            Total: {filteredProjects.length}
          </Badge>
          <Badge variant="outline" className="px-3 py-1 border-green-500 text-green-600">
            <Calendar className="h-4 w-4 mr-2" />
            Scheduled: {scheduledProjects.length}
          </Badge>
          <Badge variant="outline" className="px-3 py-1 border-orange-500 text-orange-600">
            <Calendar className="h-4 w-4 mr-2" />
            Pending: {pendingProjects.length}
          </Badge>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="by-department">By Department</TabsTrigger>
          <TabsTrigger value="all">All Projects</TabsTrigger>
          {location.state?.teacherId && (
            <TabsTrigger value="by-teacher">By Teacher</TabsTrigger>
          )}
        </TabsList>
        
        <TabsContent value="by-department">
          <div className="space-y-8">
            {Object.keys(groupedProjects).map((deptId) => {
              const deptName = deptId === "unassigned" 
                ? "Unassigned" 
                : departmentMap[deptId]?.name || "Unknown Department";
              const deptType = departmentMap[deptId]?.type || "";  
              const deptProjects = groupedProjects[deptId];
                
              return (
                <div key={deptId} className="mt-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-semibold">{deptName}</h3>
                    <div className="flex items-center gap-2">
                      {deptType && (
                        <Badge variant="outline">
                          {deptType}
                        </Badge>
                      )}
                      <Badge variant="outline">
                        {deptProjects.scheduled.length + deptProjects.pending.length} Projects
                      </Badge>
                    </div>
                  </div>
                  
                  {deptProjects.scheduled.length > 0 && (
                    <>
                      <h4 className="text-sm font-medium text-muted-foreground mb-2">
                        Scheduled Projects
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                        {deptProjects.scheduled.map((project) => (
                          <ProjectCard 
                            key={project.id} 
                            project={project} 
                            navigate={navigate}
                            onEdit={() => handleOpenForm(project)}
                            onDelete={() => handleDelete(project)}
                          />
                        ))}
                      </div>
                    </>
                  )}
                  
                  {deptProjects.pending.length > 0 && (
                    <>
                      <h4 className="text-sm font-medium text-muted-foreground mb-2">
                        Pending Projects
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {deptProjects.pending.map((project) => (
                          <ProjectCard 
                            key={project.id} 
                            project={project} 
                            navigate={navigate}
                            onEdit={() => handleOpenForm(project)}
                            onDelete={() => handleDelete(project)}
                          />
                        ))}
                      </div>
                    </>
                  )}
                  
                  <Separator className="my-6" />
                </div>
              );
            })}

            {Object.keys(groupedProjects).length === 0 && (
              <div className="text-center py-10">
                <h3 className="mt-2 text-lg font-semibold">No projects found</h3>
                <p className="text-muted-foreground">
                  Try changing your search criteria or add a new project.
                </p>
              </div>
            )}
          </div>
        </TabsContent>
        
        <TabsContent value="all">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProjects.map((project) => (
              <ProjectCard 
                key={project.id} 
                project={project} 
                navigate={navigate}
                onEdit={() => handleOpenForm(project)}
                onDelete={() => handleDelete(project)}
              />
            ))}
            
            {filteredProjects.length === 0 && (
              <div className="col-span-3 text-center py-10">
                <h3 className="mt-2 text-lg font-semibold">No projects found</h3>
                <p className="text-muted-foreground">
                  Try changing your search criteria or add a new project.
                </p>
              </div>
            )}
          </div>
        </TabsContent>

        {location.state?.teacherId && (
          <TabsContent value="by-teacher">
            <div className="space-y-8">
              {Object.keys(groupedByTeacher).map((teacherId) => {
                if (teacherId !== location.state.teacherId) return null;
                
                const teacher = teacherMap[teacherId] || { name: "Unknown Teacher" };
                const teacherProjects = groupedByTeacher[teacherId];
                const scheduledTeacherProjects = teacherProjects.filter(p => p.date && p.room);
                const pendingTeacherProjects = teacherProjects.filter(p => !p.date || !p.room);
                
                return (
                  <div key={teacherId} className="mt-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-lg font-semibold">{teacher.name}</h3>
                      <Badge variant="outline">
                        {teacherProjects.length} Projects
                      </Badge>
                    </div>
                    
                    {scheduledTeacherProjects.length > 0 && (
                      <>
                        <h4 className="text-sm font-medium text-muted-foreground mb-2">
                          Scheduled Projects
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                          {scheduledTeacherProjects.map((project) => (
                            <ProjectCard 
                              key={project.id} 
                              project={project} 
                              navigate={navigate}
                              onEdit={() => handleOpenForm(project)}
                              onDelete={() => handleDelete(project)}
                            />
                          ))}
                        </div>
                      </>
                    )}
                    
                    {pendingTeacherProjects.length > 0 && (
                      <>
                        <h4 className="text-sm font-medium text-muted-foreground mb-2">
                          Pending Projects
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {pendingTeacherProjects.map((project) => (
                            <ProjectCard 
                              key={project.id} 
                              project={project} 
                              navigate={navigate}
                              onEdit={() => handleOpenForm(project)}
                              onDelete={() => handleDelete(project)}
                            />
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </TabsContent>
        )}
      </Tabs>

      {/* Project Form Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{currentProject ? "Edit Project" : "Add New Project"}</DialogTitle>
            <DialogDescription>
              {currentProject 
                ? "Update the project information below" 
                : "Fill in the details to add a new project"}
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="title" className="text-right">
                Project Title*
              </Label>
              <Input
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="col-span-3"
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="studentName" className="text-right">
                Student Name*
              </Label>
              <Input
                id="studentName"
                name="studentName"
                value={formData.studentName}
                onChange={handleChange}
                className="col-span-3"
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="studentEmail" className="text-right">
                Student Email
              </Label>
              <Input
                id="studentEmail"
                name="studentEmail"
                type="email"
                value={formData.studentEmail}
                onChange={handleChange}
                className="col-span-3"
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="departmentId" className="text-right">
                Department*
              </Label>
              <div className="col-span-3">
                <Select 
                  value={formData.departmentId} 
                  onValueChange={(value) => handleSelectChange("departmentId", value)}
                >
                  <SelectTrigger id="departmentId">
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((dept) => (
                      <SelectItem key={dept.id} value={dept.id}>
                        {dept.name} ({dept.type})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="supervisorId" className="text-right">
                Supervisor*
              </Label>
              <div className="col-span-3">
                <Select 
                  value={formData.supervisorId} 
                  onValueChange={(value) => handleSelectChange("supervisorId", value)}
                >
                  <SelectTrigger id="supervisorId">
                    <SelectValue placeholder="Select supervisor" />
                  </SelectTrigger>
                  <SelectContent>
                    {teachers
                      .filter(t => !formData.departmentId || t.departmentId === formData.departmentId)
                      .map((teacher) => (
                        <SelectItem key={teacher.id} value={teacher.id}>
                          {teacher.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" onClick={handleSubmit}>
              {currentProject ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Import Dialog */}
      <Dialog open={importFormOpen} onOpenChange={setImportFormOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Import Projects</DialogTitle>
            <DialogDescription>
              Upload an Excel file with project data. The file should contain columns for student name, email, project title, and supervisor name.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-1 items-center gap-4">
              <Label htmlFor="fileUpload">Select Excel File</Label>
              <Input
                ref={fileInputRef}
                id="fileUpload"
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileSelection}
                className="cursor-pointer"
              />
            </div>
            <p className="text-sm text-muted-foreground">
              Expected columns: Nom étudiant, email, titre pfe, encadrant
            </p>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setImportFormOpen(false)}>
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this project? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirmOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}

// Project Card Component
function ProjectCard({ project, navigate, onEdit, onDelete }: { 
  project: Project; 
  navigate: any;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const hasSchedule = project.date && project.room;
  
  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <CardTitle className="text-base font-medium line-clamp-2">
            {project.title}
          </CardTitle>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal size={16} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onEdit}>
                <Edit className="mr-2 h-4 w-4" /> Edit
              </DropdownMenuItem>
              <DropdownMenuItem 
                className="text-destructive"
                onClick={onDelete}
              >
                <Trash2 className="mr-2 h-4 w-4" /> Delete
              </DropdownMenuItem>
              {hasSchedule && (
                <DropdownMenuItem onClick={() => navigate(`/schedule`)}>
                  <Calendar className="mr-2 h-4 w-4" /> View Schedule
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <CardDescription className="line-clamp-1">
          {project.studentName}
        </CardDescription>
        {project.studentEmail && (
          <p className="text-xs text-muted-foreground mt-1">{project.studentEmail}</p>
        )}
      </CardHeader>
      <CardContent className="pb-2 text-sm">
        <div className="grid gap-1">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Supervisor:</span>
            <span className="font-medium">{project.supervisorName}</span>
          </div>
          {hasSchedule && (
            <>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Date:</span>
                <span className="font-medium">{project.date}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Room:</span>
                <span className="font-medium">{project.room}</span>
              </div>
            </>
          )}
        </div>
      </CardContent>
      <CardFooter className="pt-3">
        <Button 
          variant="outline" 
          size="sm" 
          className="w-full" 
          onClick={() => navigate(hasSchedule ? '/schedule' : `/planning/ING/${project.departmentId}`)}
        >
          {hasSchedule ? "View Schedule" : "Schedule Project"}
        </Button>
      </CardFooter>
    </Card>
  );
}
