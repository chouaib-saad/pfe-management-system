import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MainLayout } from '@/components/MainLayout';
import { PageHeader } from '@/components/PageHeader';
import { StepIndicator } from '@/components/StepIndicator';
import { Button } from '@/components/ui/button';
import { ExcelUpload } from '@/components/ExcelUpload';
import { Project, Teacher, TeacherAvailability } from '@/types';
import {
  getDepartmentsByType,
  getTeachersByDepartment,
  getProjectsByDepartment,
  getClassesByDepartment,
  addProject,
  updateProject,
  getTeacherAvailability,
  updateTeacherAvailability,
  getRooms,
} from '@/utils/localStorage';
import { exportExcel } from '@/utils/excelUtils';
import { generateSchedule } from '@/utils/schedulingAlgorithm';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { CalendarIcon, FileSpreadsheet, DownloadCloud, Calendar as CalendarIcon2, Check, Clock, MapPin } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ChatBotToggle } from '@/components/ChatBotToggle';
import { useToast } from '@/components/ui/use-toast';
import { Badge } from '@/components/ui/badge';

export default function DepartmentPlanning() {
  const { type, departmentId } = useParams<{ type: string; departmentId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [step, setStep] = useState(0);
  const [projects, setProjects] = useState<Project[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [selectedTeacher, setSelectedTeacher] = useState<string>('');
  const [availabilityDates, setAvailabilityDates] = useState<Date[]>([]);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [scheduleGenerated, setScheduleGenerated] = useState(false);
  const [teacherAvailabilityCount, setTeacherAvailabilityCount] = useState(0);
  
  const departmentType = type as 'ING' | 'MASTER' | 'LICENCE';
  const classes = getClassesByDepartment(departmentId || '');
  const rooms = getRooms();
  
  const department = getDepartmentsByType(departmentType).find(d => d.id === departmentId);
  
  useEffect(() => {
    // Clear old imported projects from localStorage (those with id starting with 'imported-')
    const departmentProjects = getProjectsByDepartment(departmentId || '');
    const filteredProjects = departmentProjects.filter(p => !String(p.id).startsWith('imported-'));
    setProjects(filteredProjects);
    // Optionally, update localStorage to remove them permanently
    if (filteredProjects.length !== departmentProjects.length) {
      // Remove only for this department
      const allProjects = getProjectsByDepartment('') // get all projects
        .filter(p => p.departmentId !== departmentId || !String(p.id).startsWith('imported-'))
        .concat(filteredProjects);
      // You may want to use setProjects(allProjects) if you want to update global storage
    }
    setTeachers(getTeachersByDepartment(departmentId || ''));
    if (!department) {
      toast({
        title: "Department not found",
        description: "The requested department does not exist.",
        variant: "destructive"
      });
      navigate(`/planning/${departmentType}`);
      return;
    }
    const hasScheduledProjects = filteredProjects.some(p => p.date && p.room);
    if (hasScheduledProjects) {
      setScheduleGenerated(true);
    }
    let count = 0;
    getTeachersByDepartment(departmentId || '').forEach(teacher => {
      if (getTeacherAvailability(teacher.id)) {
        count++;
      }
    });
    setTeacherAvailabilityCount(count);
  }, [departmentId, departmentType, navigate, department]);
  
  const steps = ["Import Projects", "Teacher Availability", "Generate Schedule", "Review & Export"];
  
  const handleImportProjects = (importedProjects: Project[]) => {
    const projectsWithDepartment = importedProjects.map(project => ({
      ...project,
      departmentId: departmentId || ''
    }));
    
    projectsWithDepartment.forEach(project => {
      const matchingTeacher = teachers.find(
        t => t.name.toLowerCase() === project.supervisorName.toLowerCase() || 
             t.email.toLowerCase() === project.supervisorName.toLowerCase()
      );
      
      if (matchingTeacher) {
        project.supervisorId = matchingTeacher.id;
      }
      
      addProject(project);
    });
    
    const updatedProjects = getProjectsByDepartment(departmentId || '');
    setProjects(updatedProjects);
    
    toast({
      title: "Projects imported",
      description: `Successfully imported ${importedProjects.length} projects.`
    });
    
    setStep(1);
  };
  
  const handleAddProjectManually = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!currentProject) return;
    
    addProject({
      ...currentProject,
      id: `manual-${Date.now()}`,
      departmentId: departmentId || ''
    });
    
    const updatedProjects = getProjectsByDepartment(departmentId || '');
    setProjects(updatedProjects);
    
    setCurrentProject(null);
    
    toast({
      title: "Project added",
      description: "The project was successfully added."
    });
  };
  
  const handleSaveAvailability = () => {
    if (!selectedTeacher) {
      toast({
        title: "No teacher selected",
        description: "Please select a teacher to save availability.",
        variant: "destructive"
      });
      return;
    }
    
    if (availabilityDates.length === 0) {
      toast({
        title: "No dates selected",
        description: "Please select at least one date for availability.",
        variant: "destructive"
      });
      return;
    }
    
    const availabilitySlots = availabilityDates.map(date => ({
      date: format(date, 'yyyy-MM-dd'),
      startTime,
      endTime
    }));
    
    const existingAvailability = getTeacherAvailability(selectedTeacher);
    let newAvailability = [...availabilitySlots];
    
    if (existingAvailability) {
      const existingDates = existingAvailability.availableSlots.map(slot => slot.date);
      const newSlots = availabilitySlots.filter(slot => !existingDates.includes(slot.date));
      newAvailability = [...existingAvailability.availableSlots, ...newSlots];
    }
    
    updateTeacherAvailability({
      teacherId: selectedTeacher,
      availableSlots: newAvailability
    });
    
    setTeacherAvailabilityCount(prev => {
      if (!existingAvailability) return prev + 1;
      return prev;
    });
    
    toast({
      title: "Availability saved",
      description: "The teacher's availability has been saved."
    });
    
    setAvailabilityDates([]);
  };
  
  const handleGenerateSchedule = () => {
    if (projects.length === 0) {
      toast({
        title: "No projects",
        description: "Please import or add projects first.",
        variant: "destructive"
      });
      return;
    }
    
    if (teacherAvailabilityCount === 0) {
      toast({
        title: "Missing availability",
        description: "Please set availability for at least one teacher.",
        variant: "destructive"
      });
      return;
    }
    
    const success = generateSchedule(departmentId || '');
    
    if (success) {
      toast({
        title: "Schedule generated",
        description: "The presentation schedule has been successfully generated based on teacher availability and the 3:1 ratio rule."
      });
      
      const updatedProjects = getProjectsByDepartment(departmentId || '');
      setProjects(updatedProjects);
      setScheduleGenerated(true);
      
      setStep(3);
    } else {
      toast({
        title: "Schedule generation partial",
        description: "Some projects could not be scheduled. This may be due to insufficient teacher availability or room conflicts.",
        variant: "destructive"
      });
      
      const updatedProjects = getProjectsByDepartment(departmentId || '');
      setProjects(updatedProjects);
      
      setScheduleGenerated(true);
      setStep(3);
    }
  };
  
  const handleExportSchedule = () => {
    exportExcel(projects);
    
    toast({
      title: "Schedule exported",
      description: "The schedule has been exported to Excel."
    });
  };
  
  const getTeacherProjectStats = (teacherId: string) => {
    const supervisedCount = projects.filter(p => p.supervisorId === teacherId).length;
    const juryPresidentCount = projects.filter(p => p.juryPresidentId === teacherId).length;
    const rapporteurCount = projects.filter(p => p.rapporteurId === teacherId).length;
    const totalParticipations = supervisedCount + juryPresidentCount + rapporteurCount;
    const targetParticipations = supervisedCount * 3;
    
    return {
      supervisedCount,
      juryPresidentCount,
      rapporteurCount,
      totalParticipations,
      targetParticipations,
      isBalanced: totalParticipations >= targetParticipations
    };
  };
  
  const renderStepContent = () => {
    switch (step) {
      case 0: // Import Projects
        return (
          <div className="space-y-8">
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 text-blue-700 mb-6">
              <h3 className="text-lg font-medium flex items-center mb-2">
                <FileSpreadsheet className="mr-2" size={20} />
                Step 1: Import Projects
              </h3>
              <p>
                Upload an Excel file containing student projects with the following columns:
                ID_Project, Nom étudiant, email, titre pfe, encadrant.
                Or add projects manually using the form below.
              </p>
            </div>
            
            <ExcelUpload onImport={handleImportProjects} />
            
            <div className="bg-muted/30 p-6 rounded-lg">
              <h3 className="text-lg font-medium mb-4">Or add a project manually</h3>
              
              <form onSubmit={handleAddProjectManually} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Student Name</label>
                    <Input 
                      placeholder="Enter student name"
                      value={currentProject?.studentName || ''}
                      onChange={(e) => setCurrentProject(prev => prev ? {...prev, studentName: e.target.value} : {
                        id: '',
                        studentName: e.target.value,
                        studentEmail: '',
                        title: '',
                        supervisorId: '',
                        supervisorName: '',
                        departmentId: departmentId || ''
                      })}
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Student Email</label>
                    <Input 
                      placeholder="Enter student email"
                      type="email"
                      value={currentProject?.studentEmail || ''}
                      onChange={(e) => setCurrentProject(prev => prev ? {...prev, studentEmail: e.target.value} : null)}
                      required
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Project Title</label>
                  <Input 
                    placeholder="Enter project title"
                    value={currentProject?.title || ''}
                    onChange={(e) => setCurrentProject(prev => prev ? {...prev, title: e.target.value} : null)}
                    required
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Supervisor</label>
                    <Select 
                      value={currentProject?.supervisorId || ''}
                      onValueChange={(value) => {
                        const teacher = teachers.find(t => t.id === value);
                        setCurrentProject(prev => prev ? {
                          ...prev, 
                          supervisorId: value,
                          supervisorName: teacher?.name || ''
                        } : null);
                      }}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select a supervisor" />
                      </SelectTrigger>
                      <SelectContent>
                        {teachers.map(teacher => (
                          <SelectItem key={teacher.id} value={teacher.id}>
                            {teacher.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Class (Optional)</label>
                    <Select 
                      value={currentProject?.classId || ''}
                      onValueChange={(value) => setCurrentProject(prev => prev ? {...prev, classId: value} : null)}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select a class" />
                      </SelectTrigger>
                      <SelectContent>
                        {classes.map(cls => (
                          <SelectItem key={cls.id} value={cls.id}>
                            {cls.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <Button type="submit" disabled={!currentProject?.studentName || !currentProject?.title || !currentProject?.supervisorId}>
                  Add Project
                </Button>
              </form>
            </div>
            
            {projects.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <FileSpreadsheet size={20} className="text-primary" />
                  Imported Projects ({projects.length})
                </h3>
                
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>Student</TableHead>
                        <TableHead>Project Title</TableHead>
                        <TableHead>Supervisor</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {projects.map(project => (
                        <TableRow key={project.id}>
                          <TableCell>{project.id}</TableCell>
                          <TableCell>
                            <div>{project.studentName}</div>
                            <div className="text-xs text-muted-foreground">{project.studentEmail}</div>
                          </TableCell>
                          <TableCell>{project.title}</TableCell>
                          <TableCell>{project.supervisorName}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}
            
            <div className="flex justify-end">
              <Button 
                onClick={() => setStep(1)} 
                disabled={projects.length === 0}
              >
                Next: Set Teacher Availability
              </Button>
            </div>
          </div>
        );
        
      case 1: // Teacher Availability
        return (
          <div className="space-y-8">
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 text-blue-700 mb-6">
              <h3 className="text-lg font-medium flex items-center mb-2">
                <Clock className="mr-2" size={20} />
                Step 2: Set Teacher Availability
              </h3>
              <p>
                Each teacher must provide their availability for project presentations. Select dates and times when teachers are available.
                Remember: Each teacher must participate in 3 times as many presentations as projects they supervise.
              </p>
              <div className="flex items-center gap-2 mt-3 text-sm font-medium">
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                  {teacherAvailabilityCount} out of {teachers.length} teachers have set availability
                </Badge>
              </div>
            </div>
            
            <div className="bg-muted/30 p-6 rounded-lg">
              <h3 className="text-lg font-medium mb-4">Set Teacher Availability</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Select Teacher</label>
                  <Select 
                    value={selectedTeacher}
                    onValueChange={(value) => {
                      setSelectedTeacher(value);
                      const teacherAvailability = getTeacherAvailability(value);
                      if (teacherAvailability) {
                        const dates = teacherAvailability.availableSlots.map(
                          slot => new Date(slot.date)
                        );
                        setAvailabilityDates(dates);
                        if (teacherAvailability.availableSlots.length > 0) {
                          setStartTime(teacherAvailability.availableSlots[0].startTime);
                          setEndTime(teacherAvailability.availableSlots[0].endTime);
                        }
                      } else {
                        setAvailabilityDates([]);
                      }
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select a teacher" />
                    </SelectTrigger>
                    <SelectContent>
                      {teachers.map(teacher => (
                        <SelectItem key={teacher.id} value={teacher.id}>
                          {teacher.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Start Time</label>
                  <Select 
                    value={startTime}
                    onValueChange={setStartTime}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select start time" />
                    </SelectTrigger>
                    <SelectContent>
                      {['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'].map(time => (
                        <SelectItem key={time} value={time}>
                          {time}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">End Time</label>
                  <Select 
                    value={endTime}
                    onValueChange={setEndTime}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select end time" />
                    </SelectTrigger>
                    <SelectContent>
                      {['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'].map(time => (
                        <SelectItem key={time} value={time}>
                          {time}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="mt-4 space-y-2">
                <label className="text-sm font-medium">Available Dates</label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !availabilityDates.length && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {availabilityDates.length > 0 ? (
                        availabilityDates.length === 1 ? (
                          format(availabilityDates[0], "PPP")
                        ) : (
                          `${availabilityDates.length} dates selected`
                        )
                      ) : (
                        <span>Select dates</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 pointer-events-auto" align="start">
                    <Calendar
                      mode="multiple"
                      selected={availabilityDates}
                      onSelect={setAvailabilityDates}
                      className="p-3"
                    />
                  </PopoverContent>
                </Popover>
              </div>
              
              <Button 
                onClick={handleSaveAvailability} 
                className="mt-4"
                disabled={!selectedTeacher || availabilityDates.length === 0}
              >
                Save Availability
              </Button>
            </div>
            
            {selectedTeacher && (
              <div className="space-y-4">
                {teachers.find(t => t.id === selectedTeacher)?.name && (
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-medium">{teachers.find(t => t.id === selectedTeacher)?.name}'s Availability</h3>
                    
                    {selectedTeacher && (
                      <div className="flex items-center gap-2">
                        {(() => {
                          const stats = getTeacherProjectStats(selectedTeacher);
                          return (
                            <>
                              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                                Supervised: {stats.supervisedCount}
                              </Badge>
                              <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                                Required Participations: {stats.targetParticipations}
                              </Badge>
                            </>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                )}
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {getTeacherAvailability(selectedTeacher)?.availableSlots.map((slot, index) => (
                    <div key={index} className="bg-white rounded-lg p-4 shadow-sm border">
                      <div className="flex items-center gap-2 text-primary font-medium mb-2">
                        <CalendarIcon2 size={18} />
                        {slot.date}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock size={16} />
                        {slot.startTime} - {slot.endTime}
                      </div>
                    </div>
                  )) || (
                    <div className="col-span-full text-muted-foreground text-center p-4 bg-muted/30 rounded-lg">
                      No availability set for this teacher
                    </div>
                  )}
                </div>
              </div>
            )}
            
            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep(0)}>Back</Button>
              <Button 
                onClick={() => setStep(2)}
                disabled={teacherAvailabilityCount === 0}
              >
                Next: Generate Schedule
              </Button>
            </div>
          </div>
        );
        
      case 2: // Generate Schedule
        return (
          <div className="space-y-8">
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 text-blue-700 mb-6">
              <h3 className="text-lg font-medium flex items-center mb-2">
                <CalendarIcon2 className="mr-2" size={20} />
                Step 3: Generate Presentation Schedule
              </h3>
              <p>
                The system will generate a schedule based on teacher availability and presentation requirements.
                Each teacher must participate in 3 times the number of presentations as the projects they supervised.
              </p>
            </div>
            
            <div className="bg-muted/30 p-6 rounded-lg text-center">
              <h3 className="text-lg font-medium mb-4">Generate Presentation Schedule</h3>
              
              <p className="mb-6 text-muted-foreground max-w-2xl mx-auto">
                The scheduling algorithm will automatically assign:
                <br /><br />
                • A jury president and rapporteur for each project<br />
                • Date and time for each presentation<br />
                • Room assignment based on availability
              </p>
              
              <Button onClick={handleGenerateSchedule} size="lg" className="gap-2">
                <CalendarIcon2 size={18} />
                Generate Schedule
              </Button>
            </div>
            
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Scheduling Rules:</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-lg border">
                  <div className="flex items-start gap-3">
                    <div className="bg-primary/10 rounded-full p-2 mt-1">
                      <Check size={16} className="text-primary" />
                    </div>
                    <div>
                      <h4 className="font-medium mb-1">3:1 Ratio Rule</h4>
                      <p className="text-muted-foreground text-sm">
                        Each teacher must participate in 3 times the number of presentations as their supervised projects.
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white p-4 rounded-lg border">
                  <div className="flex items-start gap-3">
                    <div className="bg-primary/10 rounded-full p-2 mt-1">
                      <Check size={16} className="text-primary" />
                    </div>
                    <div>
                      <h4 className="font-medium mb-1">Jury Composition</h4>
                      <p className="text-muted-foreground text-sm">
                        Each jury consists of a president, supervisor, and rapporteur.
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white p-4 rounded-lg border">
                  <div className="flex items-start gap-3">
                    <div className="bg-primary/10 rounded-full p-2 mt-1">
                      <Check size={16} className="text-primary" />
                    </div>
                    <div>
                      <h4 className="font-medium mb-1">Teacher Availability</h4>
                      <p className="text-muted-foreground text-sm">
                        Presentations are scheduled only when all jury members are available.
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white p-4 rounded-lg border">
                  <div className="flex items-start gap-3">
                    <div className="bg-primary/10 rounded-full p-2 mt-1">
                      <Check size={16} className="text-primary" />
                    </div>
                    <div>
                      <h4 className="font-medium mb-1">Room Allocation</h4>
                      <p className="text-muted-foreground text-sm">
                        Each presentation is assigned to an available room.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200 mt-6">
                <div className="flex gap-3">
                  <div className="text-yellow-600">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                      <line x1="12" y1="9" x2="12" y2="13"></line>
                      <line x1="12" y1="17" x2="12.01" y2="17"></line>
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-yellow-800 font-medium">Important Note</h4>
                    <p className="text-yellow-700 text-sm mt-1">
                      Make sure sufficient teacher availability has been set. Without adequate availability data,
                      the algorithm may not be able to generate an optimal schedule.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
              <Button 
                onClick={() => setStep(3)} 
                disabled={!scheduleGenerated}
                className="opacity-50"
              >
                Review Results
              </Button>
            </div>
          </div>
        );
        
      case 3: // Review & Export
        return (
          <div className="space-y-8">
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 text-blue-700 mb-6">
              <h3 className="text-lg font-medium flex items-center mb-2">
                <DownloadCloud className="mr-2" size={20} />
                Step 4: Review and Export Schedule
              </h3>
              <p>
                Review the generated schedule and export it to Excel. You can also view statistics about the schedule.
              </p>
            </div>
            
            <div className="bg-muted/30 p-6 rounded-lg">
              <h3 className="text-lg font-medium mb-4">Schedule Overview</h3>
              
              {projects.some(p => p.date) ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="bg-white p-4 rounded-lg border flex items-center gap-3">
                      <div className="bg-primary/10 p-3 rounded-lg">
                        <FileSpreadsheet size={20} className="text-primary" />
                      </div>
                      <div>
                        <div className="text-2xl font-bold">{projects.length}</div>
                        <div className="text-sm text-muted-foreground">Total Projects</div>
                      </div>
                    </div>
                    
                    <div className="bg-white p-4 rounded-lg border flex items-center gap-3">
                      <div className="bg-green-100 p-3 rounded-lg">
                        <Check size={20} className="text-green-600" />
                      </div>
                      <div>
                        <div className="text-2xl font-bold">
                          {projects.filter(p => p.date && p.room).length}
                        </div>
                        <div className="text-sm text-muted-foreground">Scheduled</div>
                      </div>
                    </div>
                    
                    <div className="bg-white p-4 rounded-lg border flex items-center gap-3">
                      <div className="bg-red-100 p-3 rounded-lg">
                        <Clock size={20} className="text-red-600" />
                      </div>
                      <div>
                        <div className="text-2xl font-bold">
                          {projects.filter(p => !p.date || !p.room).length}
                        </div>
                        <div className="text-sm text-muted-foreground">Pending</div>
                      </div>
                    </div>
                  </div>
                  
                  <Button onClick={handleExportSchedule} className="gap-2">
                    <DownloadCloud size={18} />
                    Export Schedule to Excel
                  </Button>
                </div>
              ) : (
                <div className="text-center p-8">
                  <p className="text-muted-foreground">No schedule has been generated yet.</p>
                  <Button onClick={() => setStep(2)} className="mt-4">
                    Generate Schedule
                  </Button>
                </div>
              )}
            </div>
            
            {projects.some(p => p.date) && (
              <div className="space-y-4">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <CalendarIcon2 size={20} className="text-primary" />
                  Presentation Schedule
                </h3>
                
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student</TableHead>
                        <TableHead>Project</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Time</TableHead>
                        <TableHead>Room</TableHead>
                        <TableHead>Jury</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {projects.filter(p => p.date && p.room).map(project => (
                        <TableRow key={project.id}>
                          <TableCell>
                            <div>{project.studentName}</div>
                            <div className="text-xs text-muted-foreground">{project.studentEmail}</div>
                          </TableCell>
                          <TableCell className="max-w-[200px]">
                            <div className="truncate" title={project.title}>
                              {project.title}
                            </div>
                          </TableCell>
                          <TableCell>
                            {project.date}
                          </TableCell>
                          <TableCell>
                            {project.time}
                          </TableCell>
                          <TableCell>
                            {rooms.find(r => r.id === project.room)?.name || project.room}
                          </TableCell>
                          <TableCell>
                            <div className="text-xs">
                              <div><span className="font-medium">Supervisor:</span> {project.supervisorName}</div>
                              <div><span className="font-medium">President:</span> {project.juryPresidentName}</div>
                              <div><span className="font-medium">Rapporteur:</span> {project.rapporteurName}</div>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}
            
            <div className="space-y-4">
              <h3 className="text-lg font-medium flex items-center gap-2">
                <Clock size={20} className="text-primary" />
                Teacher Participation Statistics
              </h3>
              
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Teacher</TableHead>
                      <TableHead>Supervised</TableHead>
                      <TableHead>As President</TableHead>
                      <TableHead>As Rapporteur</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Required (3:1)</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {teachers.map(teacher => {
                      const stats = getTeacherProjectStats(teacher.id);
                      return (
                        <TableRow key={teacher.id}>
                          <TableCell>
                            <div className="font-medium">{teacher.name}</div>
                            <div className="text-xs text-muted-foreground">{teacher.email}</div>
                          </TableCell>
                          <TableCell>{stats.supervisedCount}</TableCell>
                          <TableCell>{stats.juryPresidentCount}</TableCell>
                          <TableCell>{stats.rapporteurCount}</TableCell>
                          <TableCell>{stats.totalParticipations}</TableCell>
                          <TableCell>{stats.targetParticipations}</TableCell>
                          <TableCell>
                            {stats.isBalanced ? (
                              <Badge className="bg-green-100 text-green-800 hover:bg-green-200 border-green-200">
                                Balanced
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="bg-yellow-50 text-yellow-800 hover:bg-yellow-100 border-yellow-200">
                                Needs {stats.targetParticipations - stats.totalParticipations} more
                              </Badge>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>
            
            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep(2)}>Back</Button>
              <Button onClick={() => navigate('/schedule')}>
                View Master Schedule
              </Button>
            </div>
          </div>
        );
    }
  };

  return (
    <MainLayout>
      <PageHeader
        title={department ? department.name : 'Department Planning'}
        description={`Manage ${departmentType} PFE planning for ${department?.name || 'department'}`}
      />
      
      <div className="mb-8">
        <StepIndicator 
          steps={steps} 
          currentStep={step}
          onStepClick={(clickedStep) => {
            if (clickedStep <= step) {
              setStep(clickedStep);
            }
          }}
        />
      </div>
      
      <div className="bg-white shadow-sm border rounded-xl p-6">
        {renderStepContent()}
      </div>
      
      <ChatBotToggle />
    </MainLayout>
  );
}
