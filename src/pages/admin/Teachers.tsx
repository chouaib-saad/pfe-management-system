import React, { useState, useEffect } from "react";
import { MainLayout } from "@/components/MainLayout";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Search, Filter, Edit, Trash2, Eye, UserCheck, UserRound, UserRoundCheck } from "lucide-react";
import { getTeachers, getProjects, getDepartments, addTeacher, updateTeacher, deleteTeacher } from "@/utils/localStorage";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Teacher, DepartmentType, Department, TeacherPFERole } from "@/types";
import { v4 as uuidv4 } from "uuid";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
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
import { Checkbox } from "@/components/ui/checkbox";

export default function Teachers() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [currentTeacher, setCurrentTeacher] = useState<Teacher | null>(null);
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const navigate = useNavigate();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    id: "",
    name: "",
    email: "",
    departmentId: "",
    supervisedProjects: 0,
    roles: [] as TeacherPFERole[]
  });

  useEffect(() => {
    // Load data
    setTeachers([
      ...getTeachers(),
      // Add more teachers for department 1
      { id: '10', name: 'Professor Sami', email: 'sami@example.com', departmentId: '1', supervisedProjects: 1 },
      { id: '11', name: 'Professor Lina', email: 'lina@example.com', departmentId: '1', supervisedProjects: 2 },
      { id: '12', name: 'Professor Walid', email: 'walid@example.com', departmentId: '1', supervisedProjects: 1 },
      { id: '13', name: 'Professor Amira', email: 'amira@example.com', departmentId: '1', supervisedProjects: 1 },
      { id: '14', name: 'Professor Nizar', email: 'nizar@example.com', departmentId: '1', supervisedProjects: 2 },
    ]);
    setProjects(getProjects());
    setDepartments(getDepartments());
  }, []);

  // Create a department map for easier lookup
  const departmentMap = departments.reduce((acc, dept) => {
    acc[dept.id] = dept;
    return acc;
  }, {} as Record<string, Department>);

  // Count project involvements for each teacher
  const teacherStats = teachers.map(teacher => {
    const asPresident = projects.filter(p => p.juryPresidentId === teacher.id).length;
    const asReviewer = projects.filter(p => p.rapporteurId === teacher.id).length;
    const asSupervisor = projects.filter(p => p.supervisorId === teacher.id).length;
    const departmentName = departmentMap[teacher.departmentId]?.name || "Unknown Department";
    
    return {
      ...teacher,
      departmentName,
      presidentCount: asPresident,
      reviewerCount: asReviewer,
      supervisorCount: asSupervisor,
      totalCount: asPresident + asReviewer + asSupervisor
    };
  });

  const handleOpenForm = (teacher?: Teacher) => {
    if (teacher) {
      setFormData({
        id: teacher.id,
        name: teacher.name,
        email: teacher.email,
        departmentId: teacher.departmentId,
        supervisedProjects: teacher.supervisedProjects,
        roles: teacher.roles || []
      });
      setCurrentTeacher(teacher);
    } else {
      setFormData({
        id: uuidv4(),
        name: "",
        email: "",
        departmentId: departments.length > 0 ? departments[0].id : "",
        supervisedProjects: 0,
        roles: []
      });
      setCurrentTeacher(null);
    }
    setFormOpen(true);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleRoleToggle = (role: TeacherPFERole) => {
    setFormData(prev => {
      const currentRoles = [...prev.roles];
      if (currentRoles.includes(role)) {
        return { ...prev, roles: currentRoles.filter(r => r !== role) };
      } else {
        return { ...prev, roles: [...currentRoles, role] };
      }
    });
  };

  const handleSubmit = () => {
    try {
      // Form validation
      if (!formData.name || !formData.email || !formData.departmentId) {
        toast({
          title: "Validation Error",
          description: "Please fill all required fields",
          variant: "destructive"
        });
        return;
      }

      const teacherData: Teacher = {
        id: formData.id,
        name: formData.name,
        email: formData.email,
        departmentId: formData.departmentId,
        supervisedProjects: formData.supervisedProjects,
        roles: formData.roles
      };

      // Update or create teacher
      if (currentTeacher) {
        updateTeacher(teacherData);
        toast({
          title: "Teacher Updated",
          description: `${teacherData.name} has been updated successfully`
        });
      } else {
        addTeacher(teacherData);
        toast({
          title: "Teacher Added",
          description: `${teacherData.name} has been added successfully`
        });
      }

      // Refresh teachers list
      setTeachers(getTeachers());
      setFormOpen(false);
    } catch (error) {
      console.error("Error saving teacher:", error);
      toast({
        title: "Error",
        description: "An error occurred while saving the teacher information",
        variant: "destructive"
      });
    }
  };

  const handleDelete = (teacher: Teacher) => {
    setCurrentTeacher(teacher);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = () => {
    try {
      if (currentTeacher) {
        // Check if teacher is involved in projects
        const teacherProjects = projects.filter(
          p => p.supervisorId === currentTeacher.id || 
               p.juryPresidentId === currentTeacher.id || 
               p.rapporteurId === currentTeacher.id
        );
        
        if (teacherProjects.length > 0) {
          toast({
            title: "Cannot Delete",
            description: `This teacher is involved in ${teacherProjects.length} projects. Please reassign them first.`,
            variant: "destructive"
          });
        } else {
          deleteTeacher(currentTeacher.id);
          setTeachers(getTeachers());
          toast({
            title: "Teacher Deleted",
            description: `${currentTeacher.name} has been deleted successfully`
          });
        }
      }
      setDeleteConfirmOpen(false);
    } catch (error) {
      console.error("Error deleting teacher:", error);
      toast({
        title: "Error",
        description: "An error occurred while deleting the teacher",
        variant: "destructive"
      });
    }
  };

  // Apply filters
  const filteredTeachers = teacherStats.filter(teacher => {
    const matchesSearch = 
      teacher.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      teacher.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      teacher.departmentName.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesDepartment = departmentFilter === 'all' || teacher.departmentId === departmentFilter;
    
    let matchesRole = true;
    if (roleFilter === 'supervisor') {
      matchesRole = teacher.supervisorCount > 0 || (teacher.roles?.includes('supervisor') ?? false);
    } else if (roleFilter === 'president') {
      matchesRole = teacher.presidentCount > 0 || (teacher.roles?.includes('jury_president') ?? false);
    } else if (roleFilter === 'rapporteur') {
      matchesRole = teacher.reviewerCount > 0 || (teacher.roles?.includes('reporter') ?? false);
    }
    
    return matchesSearch && matchesDepartment && matchesRole;
  });

  return (
    <MainLayout>
      <PageHeader
        title="Teachers"
        description="Manage all teachers and jury members"
        actions={
          <Button size="sm" onClick={() => handleOpenForm()}>
            <Plus className="mr-2 h-4 w-4" /> Add Teacher
          </Button>
        }
      />

      <div className="mb-6 flex flex-wrap gap-4">
        <div className="relative flex-grow max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search teachers..."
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
                {dept.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Roles</SelectItem>
            <SelectItem value="supervisor">Supervisors</SelectItem>
            <SelectItem value="president">Jury Presidents</SelectItem>
            <SelectItem value="rapporteur">Rapporteurs</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTeachers.map((teacher) => (
          <Card key={teacher.id} className="overflow-hidden">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{teacher.name}</CardTitle>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <Filter className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => handleOpenForm(teacher)}>
                      <Edit className="h-4 w-4 mr-2" /> Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="text-destructive"
                      onClick={() => handleDelete(teacher)}
                    >
                      <Trash2 className="h-4 w-4 mr-2" /> Delete
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('/projects', { state: { teacherId: teacher.id } })}>
                      <Eye className="h-4 w-4 mr-2" /> View Projects
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <p className="text-sm text-muted-foreground">
                {teacher.email}
              </p>
              <Badge variant="secondary" className="mt-1">
                {teacher.departmentName}
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-2 mt-2">
                <div className="flex flex-col items-center p-2 bg-muted/50 rounded-md">
                  <span className="text-lg font-bold">{teacher.supervisorCount}</span>
                  <span className="text-xs text-muted-foreground">Supervisor</span>
                </div>
                <div className="flex flex-col items-center p-2 bg-muted/50 rounded-md">
                  <span className="text-lg font-bold">{teacher.presidentCount}</span>
                  <span className="text-xs text-muted-foreground">President</span>
                </div>
                <div className="flex flex-col items-center p-2 bg-muted/50 rounded-md">
                  <span className="text-lg font-bold">{teacher.reviewerCount}</span>
                  <span className="text-xs text-muted-foreground">Reviewer</span>
                </div>
              </div>
              
              {/* Teacher Assigned Roles */}
              <div className="mt-4 flex flex-wrap gap-2">
                {teacher.roles?.includes("supervisor") && (
                  <Badge variant="outline" className="flex items-center gap-1 bg-blue-50 text-blue-700 border-blue-200">
                    <UserCheck className="h-3 w-3" /> Supervisor
                  </Badge>
                )}
                {teacher.roles?.includes("jury_president") && (
                  <Badge variant="outline" className="flex items-center gap-1 bg-purple-50 text-purple-700 border-purple-200">
                    <UserRound className="h-3 w-3" /> Jury President
                  </Badge>
                )}
                {teacher.roles?.includes("reporter") && (
                  <Badge variant="outline" className="flex items-center gap-1 bg-green-50 text-green-700 border-green-200">
                    <UserRoundCheck className="h-3 w-3" /> Reporter
                  </Badge>
                )}
              </div>
              
              {/* Teacher Participation Target */}
              {teacher.supervisorCount > 0 && (
                <div className="mt-4 p-3 bg-muted/30 rounded-md">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm">Participation Target</span>
                    <Badge variant="outline">
                      {`${teacher.totalCount}/${teacher.supervisorCount * 3}`}
                    </Badge>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div 
                      className="bg-primary h-2.5 rounded-full" 
                      style={{ width: `${Math.min(100, (teacher.totalCount / (teacher.supervisorCount * 3)) * 100)}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Should participate in {teacher.supervisorCount * 3} presentations 
                    ({teacher.supervisorCount} as supervisor, {teacher.supervisorCount * 2} as jury)
                  </p>
                </div>
              )}

              <div className="mt-4 flex justify-end">
                <Button variant="outline" size="sm" onClick={() => navigate('/projects', { state: { teacherId: teacher.id } })}>
                  View Projects
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredTeachers.length === 0 && (
        <div className="text-center py-10">
          <h3 className="mt-2 text-lg font-semibold">No teachers found</h3>
          <p className="text-muted-foreground">
            Try changing your search criteria or add a new teacher.
          </p>
        </div>
      )}

      {/* Teacher Form Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{currentTeacher ? "Edit Teacher" : "Add New Teacher"}</DialogTitle>
            <DialogDescription>
              {currentTeacher 
                ? "Update the teacher information below" 
                : "Fill in the details to add a new teacher"}
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Name*
              </Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="col-span-3"
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="email" className="text-right">
                Email*
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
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
              <Label className="text-right">
                Teacher Roles
              </Label>
              <div className="col-span-3 space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="supervisor-role" 
                    checked={formData.roles.includes("supervisor")}
                    onCheckedChange={() => handleRoleToggle("supervisor")}
                  />
                  <div className="grid gap-1">
                    <Label htmlFor="supervisor-role" className="flex items-center">
                      <UserCheck className="h-4 w-4 mr-2 text-blue-600" /> 
                      Supervisor
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Can supervise student PFE projects
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="president-role" 
                    checked={formData.roles.includes("jury_president")}
                    onCheckedChange={() => handleRoleToggle("jury_president")}
                  />
                  <div className="grid gap-1">
                    <Label htmlFor="president-role" className="flex items-center">
                      <UserRound className="h-4 w-4 mr-2 text-purple-600" /> 
                      Jury President
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Can lead the jury committee during presentations
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="reporter-role" 
                    checked={formData.roles.includes("reporter")}
                    onCheckedChange={() => handleRoleToggle("reporter")}
                  />
                  <div className="grid gap-1">
                    <Label htmlFor="reporter-role" className="flex items-center">
                      <UserRoundCheck className="h-4 w-4 mr-2 text-green-600" /> 
                      Reporter
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      Can evaluate and report on student PFE projects
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            {currentTeacher && (
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="supervisedProjects" className="text-right">
                  Supervised Projects
                </Label>
                <Input
                  id="supervisedProjects"
                  name="supervisedProjects"
                  type="number"
                  min="0"
                  value={formData.supervisedProjects.toString()}
                  onChange={handleChange}
                  className="col-span-3"
                />
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" onClick={handleSubmit}>
              {currentTeacher ? "Update" : "Create"}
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
              Are you sure you want to delete {currentTeacher?.name}? This action cannot be undone.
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
