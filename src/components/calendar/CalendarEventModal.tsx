
import React, { useState } from "react";
import { Project, TeacherPFERole, Teacher, Room } from "@/types";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { updateProject, getTeachers, getRooms } from "@/utils/localStorage";
import { format } from "date-fns";
import { CalendarIcon, Users, MapPin, GraduationCap, Calendar as CalendarIcons, Edit } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";

interface CalendarEventModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: Project | null;
  onUpdate?: () => void;
}

export function CalendarEventModal({ open, onOpenChange, project, onUpdate }: CalendarEventModalProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  
  const [isEditing, setIsEditing] = useState(false);
  const [editedProject, setEditedProject] = useState<Project | null>(null);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [date, setDate] = useState<Date | undefined>(undefined);

  const isAdmin = user?.role === 'admin' || (user?.role === 'department_head' && project?.departmentId === user.departmentId);

  // Load teachers and rooms when editing mode is activated
  React.useEffect(() => {
    if (isEditing && project) {
      setEditedProject({...project});
      setTeachers(getTeachers());
      setRooms(getRooms());
      if (project.date) {
        setDate(new Date(project.date));
      }
    }
  }, [isEditing, project]);
  
  if (!project) return null;

  const formattedDate = project.date ? format(new Date(project.date), "PPP") : "Not scheduled";
  const formattedTime = project.time || "Not scheduled";
  
  const handleSave = () => {
    if (!editedProject) return;
    
    try {
      // Format the date if it exists
      const formattedDate = date ? format(date, "yyyy-MM-dd") : undefined;
      
      updateProject({
        ...editedProject,
        date: formattedDate,
      });
      
      toast({
        title: "Project updated",
        description: "The project has been updated successfully",
      });
      
      setIsEditing(false);
      if (onUpdate) onUpdate();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update the project",
        variant: "destructive",
      });
    }
  };

  const handleDelete = () => {
    try {
      // Clear scheduling fields but keep the project
      updateProject({
        ...project,
        date: undefined,
        time: undefined,
        room: undefined,
        juryPresidentId: undefined,
        juryPresidentName: undefined,
        rapporteurId: undefined,
        rapporteurName: undefined,
      });
      
      toast({
        title: "Schedule removed",
        description: "This project has been unscheduled successfully",
      });
      
      onOpenChange(false);
      if (onUpdate) onUpdate();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to unschedule the project",
        variant: "destructive",
      });
    }
  };

  const renderTeacherRole = (role: TeacherPFERole, name?: string) => {
    if (!name) return null;
    
    const colors: Record<TeacherPFERole, string> = {
      supervisor: "bg-blue-100 text-blue-800",
      jury_president: "bg-purple-100 text-purple-800",
      reporter: "bg-amber-100 text-amber-800",
    };
    
    const roleLabels: Record<TeacherPFERole, string> = {
      supervisor: "Supervisor",
      jury_president: "Jury President",
      reporter: "Reporter",
    };
    
    return (
      <Badge className={colors[role]} variant="outline">
        {roleLabels[role]}: {name}
      </Badge>
    );
  };

  if (isEditing) {
    return (
      <Dialog open={open} onOpenChange={(state) => {
        if (!state) setIsEditing(false);
        onOpenChange(state);
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl">Edit Project</DialogTitle>
            <DialogDescription>
              Update the project's schedule and committee members
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="date" className="text-sm font-medium">Date</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP") : "Select a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            
            <div className="space-y-2">
              <label htmlFor="time" className="text-sm font-medium">Time</label>
              <Input
                id="time"
                type="time"
                value={editedProject?.time || ""}
                onChange={(e) => setEditedProject(prev => prev ? {...prev, time: e.target.value} : null)}
              />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="room" className="text-sm font-medium">Room</label>
              <Select
                value={editedProject?.room}
                onValueChange={(value) => setEditedProject(prev => prev ? {...prev, room: value} : null)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a room" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {rooms.map(room => (
                      <SelectItem key={room.id} value={room.name}>
                        {room.name} (Capacity: {room.capacity})
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <label htmlFor="juryPresident" className="text-sm font-medium">Jury President</label>
              <Select
                value={editedProject?.juryPresidentId}
                onValueChange={(value) => {
                  const selectedTeacher = teachers.find(t => t.id === value);
                  setEditedProject(prev => prev ? {
                    ...prev, 
                    juryPresidentId: value,
                    juryPresidentName: selectedTeacher?.name
                  } : null);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select jury president" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {teachers.filter(t => t.id !== editedProject?.supervisorId && t.id !== editedProject?.rapporteurId)
                      .map(teacher => (
                        <SelectItem key={teacher.id} value={teacher.id}>
                          {teacher.name}
                        </SelectItem>
                      ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <label htmlFor="rapporteur" className="text-sm font-medium">Rapporteur</label>
              <Select
                value={editedProject?.rapporteurId}
                onValueChange={(value) => {
                  const selectedTeacher = teachers.find(t => t.id === value);
                  setEditedProject(prev => prev ? {
                    ...prev, 
                    rapporteurId: value,
                    rapporteurName: selectedTeacher?.name
                  } : null);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select rapporteur" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {teachers.filter(t => t.id !== editedProject?.supervisorId && t.id !== editedProject?.juryPresidentId)
                      .map(teacher => (
                        <SelectItem key={teacher.id} value={teacher.id}>
                          {teacher.name}
                        </SelectItem>
                      ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
            <Button onClick={handleSave}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl">{project.title}</DialogTitle>
          <DialogDescription className="flex items-center gap-2 mt-2">
            <GraduationCap size={16} className="text-muted-foreground" />
            <span>{project.studentName}</span>
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm">
            <CalendarIcon size={16} className="text-muted-foreground" />
            <span className="font-medium">Date:</span> {formattedDate}
          </div>
          
          <div className="flex items-center gap-2 text-sm">
            <CalendarIcons size={16} className="text-muted-foreground" />
            <span className="font-medium">Time:</span> {formattedTime}
          </div>
          
          <div className="flex items-center gap-2 text-sm">
            <MapPin size={16} className="text-muted-foreground" />
            <span className="font-medium">Room:</span> {project.room || "Not assigned"}
          </div>
          
          <div className="flex flex-col gap-2">
            <div className="text-sm font-medium flex items-center gap-2">
              <Users size={16} className="text-muted-foreground" />
              <span>Committee:</span>
            </div>
            <div className="flex flex-wrap gap-2 mt-1">
              {renderTeacherRole("supervisor", project.supervisorName)}
              {renderTeacherRole("jury_president", project.juryPresidentName)}
              {renderTeacherRole("reporter", project.rapporteurName)}
            </div>
          </div>
        </div>
        
        {isAdmin && (
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
            <Button 
              variant="secondary" 
              className="gap-2"
              onClick={() => setIsEditing(true)}
            >
              <Edit size={16} />
              Edit
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDelete}
            >
              Unschedule
            </Button>
          </DialogFooter>
        )}
        
        {!isAdmin && (
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
