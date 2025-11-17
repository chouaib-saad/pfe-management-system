
import React, { useState, useEffect } from 'react';
import { MainLayout } from '@/components/MainLayout';
import { PageHeader } from '@/components/PageHeader';
import { getProjects, getDepartments } from '@/utils/localStorage';
import { Project, Department } from '@/types';
import { CalendarViewSelector, ViewType } from '@/components/calendar/CalendarViewSelector';
import { ProjectCalendar } from '@/components/calendar/ProjectCalendar';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';

export default function Calendar() {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [view, setView] = useState<ViewType>('month');
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [projects, setProjects] = useState<Project[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [selectedDepartment, setSelectedDepartment] = useState<string>(user?.departmentId || 'all');
  const [loading, setLoading] = useState(false);
  const [scheduledProjectsCount, setScheduledProjectsCount] = useState(0);
  
  // Load data
  useEffect(() => {
    loadData();
  }, [selectedDepartment]);
  
  const loadData = () => {
    setLoading(true);
    try {
      const allProjects = getProjects();
      const filteredProjects = selectedDepartment === 'all'
        ? allProjects
        : allProjects.filter(project => project.departmentId === selectedDepartment);
      
      // Only include projects that have been scheduled
      const scheduledProjects = filteredProjects.filter(
        project => project.date && project.time && project.room
      );
      
      setProjects(scheduledProjects);
      setDepartments(getDepartments());
      setScheduledProjectsCount(scheduledProjects.length);
      
      setLoading(false);
    } catch (error) {
      console.error("Error loading calendar data:", error);
      toast({
        title: "Error",
        description: "Failed to load calendar data",
        variant: "destructive",
      });
      setLoading(false);
    }
  };
  
  // Handle department filter change
  const handleDepartmentChange = (value: string) => {
    setSelectedDepartment(value);
  };
  
  // Create a wrapper function to handle the view change
  const handleViewChange = (newView: ViewType) => {
    setView(newView);
  };
  
  return (
    <MainLayout>
      <PageHeader
        title="PFE Calendar"
        description="View and manage all scheduled PFE presentations"
      />
      
      <div className="mb-6 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <CalendarViewSelector currentView={view} onChange={handleViewChange} />
          
          <Select value={selectedDepartment} onValueChange={handleDepartmentChange}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Department" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Departments</SelectLabel>
                <SelectItem value="all">All Departments</SelectItem>
                {departments.map(dept => (
                  <SelectItem key={dept.id} value={dept.id}>{dept.name}</SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          
          <div className="text-sm text-muted-foreground">
            {scheduledProjectsCount} scheduled presentation{scheduledProjectsCount !== 1 ? 's' : ''}
          </div>
        </div>
        
        <Button
          variant="outline"
          size="sm"
          onClick={loadData}
          disabled={loading}
        >
          <RefreshCw size={16} className={`mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>
      
      <ProjectCalendar
        projects={projects}
        view={view}
        onViewChange={handleViewChange}
        onDateChange={setCurrentDate}
        onRefresh={loadData}
      />
    </MainLayout>
  );
}
