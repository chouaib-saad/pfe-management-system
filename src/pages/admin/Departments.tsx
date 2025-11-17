import React, { useState } from "react";
import { MainLayout } from "@/components/MainLayout";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Plus, MoreHorizontal, School, Pencil, Trash2, X } from "lucide-react";
import { getDepartments, addDepartment, updateDepartment, deleteDepartment, getProjects } from "@/utils/localStorage";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Department } from "@/types";
import { v4 as uuidv4 } from "uuid";
import { useToast } from "@/hooks/use-toast";

export default function Departments() {
  const [departments, setDepartments] = useState<Department[]>(getDepartments());
  const projects = getProjects();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<"ALL" | "ING" | "MASTER" | "LICENCE">("ALL");
  const [formOpen, setFormOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [currentDepartment, setCurrentDepartment] = useState<Department | null>(null);
  const [formData, setFormData] = useState({
    id: "",
    name: "",
    type: "ING",
    directorName: "",
    directorEmail: ""
  });
  const { toast } = useToast();

  // Calculate project count for each department
  const departmentsWithCount = departments.map(dept => ({
    ...dept,
    projectCount: projects.filter(p => p.departmentId === dept.id).length
  }));

  const filteredDepartments = filter === "ALL" 
    ? departmentsWithCount 
    : departmentsWithCount.filter(dept => dept.type === filter);

  const handleOpenForm = (department?: Department) => {
    if (department) {
      setFormData({
        id: department.id,
        name: department.name,
        type: department.type,
        directorName: department.directorName,
        directorEmail: department.directorEmail
      });
      setCurrentDepartment(department);
    } else {
      setFormData({
        id: uuidv4(),
        name: "",
        type: "ING",
        directorName: "",
        directorEmail: ""
      });
      setCurrentDepartment(null);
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

  const handleSubmit = () => {
    try {
      // Form validation
      if (!formData.name || !formData.directorName || !formData.directorEmail) {
        toast({
          title: "Validation Error",
          description: "Please fill all required fields",
          variant: "destructive"
        });
        return;
      }

      const departmentData: Department = {
        id: formData.id,
        name: formData.name,
        type: formData.type as "ING" | "MASTER" | "LICENCE",
        directorName: formData.directorName,
        directorEmail: formData.directorEmail
      };

      // Update or create department
      if (currentDepartment) {
        updateDepartment(departmentData);
        toast({
          title: "Department Updated",
          description: `${departmentData.name} department has been updated successfully`
        });
      } else {
        addDepartment(departmentData);
        toast({
          title: "Department Created",
          description: `${departmentData.name} department has been created successfully`
        });
      }

      // Refresh departments list
      setDepartments(getDepartments());
      setFormOpen(false);
    } catch (error) {
      console.error("Error saving department:", error);
      toast({
        title: "Error",
        description: "An error occurred while saving the department",
        variant: "destructive"
      });
    }
  };

  const handleDelete = (department: Department) => {
    setCurrentDepartment(department);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = () => {
    try {
      if (currentDepartment) {
        const departmentProjects = projects.filter(p => p.departmentId === currentDepartment.id);
        
        if (departmentProjects.length > 0) {
          toast({
            title: "Cannot Delete",
            description: `This department has ${departmentProjects.length} projects. Please remove them first.`,
            variant: "destructive"
          });
        } else {
          deleteDepartment(currentDepartment.id);
          setDepartments(getDepartments());
          toast({
            title: "Department Deleted",
            description: `${currentDepartment.name} department has been deleted successfully`
          });
        }
      }
      setDeleteConfirmOpen(false);
    } catch (error) {
      console.error("Error deleting department:", error);
      toast({
        title: "Error",
        description: "An error occurred while deleting the department",
        variant: "destructive"
      });
    }
  };

  return (
    <MainLayout>
      <PageHeader
        title="Departments"
        description="Manage all departments"
        actions={
          <Button size="sm" variant="default" onClick={() => handleOpenForm()}>
            <Plus className="mr-2 h-4 w-4" /> Add Department
          </Button>
        }
      />

      <div className="mb-6 flex flex-wrap gap-2">
        {["ALL", "ING", "MASTER", "LICENCE"].map((type) => (
          <Button
            key={type}
            variant={filter === type ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter(type as any)}
          >
            {type}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDepartments.map((department) => (
          <Card key={department.id} className="overflow-hidden">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="bg-primary/10 p-3 rounded-lg text-primary">
                    <School size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-medium">{department.name}</h3>
                    <Badge variant="outline" className="mt-1">
                      {department.type}
                    </Badge>
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal size={16} />
                      <span className="sr-only">Actions</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => navigate(`/admin/planning/${department.type}/${department.id}`)}>
                      View Planning
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleOpenForm(department)}>
                      Edit Department
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="text-destructive"
                      onClick={() => handleDelete(department)}
                    >
                      Delete Department
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <p className="text-sm text-muted-foreground">
                {`Director: ${department.directorName || 'No director assigned'}`}
              </p>
              <div className="mt-4 flex justify-between items-center">
                <span className="text-sm text-muted-foreground">
                  {department.projectCount} Projects
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(`/admin/planning/${department.type}/${department.id}`)}
                >
                  View Planning
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {filteredDepartments.length === 0 && (
        <div className="text-center py-10">
          <h3 className="mt-2 text-lg font-semibold">No departments found</h3>
          <p className="text-muted-foreground">
            {filter !== "ALL" 
              ? `No ${filter} departments found. Try changing the filter.` 
              : "No departments available. Add a new department to get started."}
          </p>
        </div>
      )}

      {/* Department Form Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{currentDepartment ? "Edit Department" : "Add New Department"}</DialogTitle>
            <DialogDescription>
              {currentDepartment 
                ? "Update the department information below" 
                : "Fill in the details to create a new department"}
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
              <Label htmlFor="type" className="text-right">
                Type*
              </Label>
              <div className="col-span-3">
                <Select 
                  value={formData.type} 
                  onValueChange={(value) => handleSelectChange("type", value)}
                >
                  <SelectTrigger id="type">
                    <SelectValue placeholder="Select department type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ING">ING</SelectItem>
                    <SelectItem value="MASTER">MASTER</SelectItem>
                    <SelectItem value="LICENCE">LICENCE</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="directorName" className="text-right">
                Director Name*
              </Label>
              <Input
                id="directorName"
                name="directorName"
                value={formData.directorName}
                onChange={handleChange}
                className="col-span-3"
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="directorEmail" className="text-right">
                Director Email*
              </Label>
              <Input
                id="directorEmail"
                name="directorEmail"
                type="email"
                value={formData.directorEmail}
                onChange={handleChange}
                className="col-span-3"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" onClick={handleSubmit}>
              {currentDepartment ? "Update" : "Create"}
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
              Are you sure you want to delete {currentDepartment?.name}? This action cannot be undone.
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
