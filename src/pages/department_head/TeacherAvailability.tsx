
import React, { useState, useEffect } from "react";
import { MainLayout } from "@/components/MainLayout";
import { PageHeader } from "@/components/PageHeader";
import { getTeachers, getDepartments, getTeacherAvailabilities, updateTeacherAvailability } from "@/utils/localStorage";
import { Teacher, Department, TeacherAvailability as TeacherAvailabilityType } from "@/types";
import { useToast } from "@/hooks/use-toast";
import { TeacherAvailabilityForm } from "@/components/TeacherAvailabilityForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TeacherRoleIcon } from "@/components/TeacherRoleIcon";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function TeacherAvailability() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [availabilities, setAvailabilities] = useState<TeacherAvailabilityType[]>([]);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");
  const { toast } = useToast();

  useEffect(() => {
    // Load data
    setTeachers(getTeachers());
    setDepartments(getDepartments());
    setAvailabilities(getTeacherAvailabilities());
  }, []);

  // Create department map for lookup
  const departmentMap = departments.reduce((acc, dept) => {
    acc[dept.id] = dept;
    return acc;
  }, {} as Record<string, Department>);

  const filteredTeachers = teachers.filter(
    teacher => departmentFilter === "all" || teacher.departmentId === departmentFilter
  );

  const handleSaveAvailability = (availability: TeacherAvailabilityType) => {
    try {
      updateTeacherAvailability(availability);
      setAvailabilities(getTeacherAvailabilities());
      toast({
        title: "Availability Saved",
        description: "Teacher availability has been successfully updated",
      });
    } catch (error) {
      console.error("Error saving teacher availability:", error);
      toast({
        title: "Error",
        description: "Failed to save teacher availability",
        variant: "destructive",
      });
    }
  };

  return (
    <MainLayout>
      <PageHeader
        title="Teacher Availability"
        description="Manage teacher availability and roles for PFE presentations"
      />

      <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by Department" />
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
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Select Teacher</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredTeachers.length > 0 ? (
                  filteredTeachers.map((teacher) => (
                    <div
                      key={teacher.id}
                      className={`p-3 rounded-md cursor-pointer flex items-center justify-between transition-colors ${
                        selectedTeacher?.id === teacher.id
                          ? "bg-primary/20"
                          : "bg-card hover:bg-muted/50"
                      }`}
                      onClick={() => setSelectedTeacher(teacher)}
                    >
                      <div>
                        <h3 className="font-medium">{teacher.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {departmentMap[teacher.departmentId]?.name || "Unknown Department"}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        {teacher.roles?.includes("supervisor") && (
                          <TeacherRoleIcon role="supervisor" />
                        )}
                        {teacher.roles?.includes("jury_president") && (
                          <TeacherRoleIcon role="jury_president" />
                        )}
                        {teacher.roles?.includes("reporter") && (
                          <TeacherRoleIcon role="reporter" />
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground">No teachers found</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2">
          {selectedTeacher ? (
            <TeacherAvailabilityForm
              teacher={selectedTeacher}
              existingAvailability={availabilities.find(
                (a) => a.teacherId === selectedTeacher.id
              )}
              onSave={handleSaveAvailability}
            />
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center min-h-[300px]">
                <p className="text-muted-foreground">
                  Select a teacher to manage their availability
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
