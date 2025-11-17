
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarIcon, Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Teacher, TeacherAvailability, TimeSlot, TeacherPFERole } from "@/types";
import { useToast } from "@/hooks/use-toast";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { TeacherRoleIcon, getRoleName, getRoleColor } from "@/components/TeacherRoleIcon";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

interface TeacherAvailabilityFormProps {
  teacher: Teacher;
  existingAvailability?: TeacherAvailability;
  onSave: (availability: TeacherAvailability) => void;
}

export const TeacherAvailabilityForm = ({
  teacher,
  existingAvailability,
  onSave,
}: TeacherAvailabilityFormProps) => {
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>(
    existingAvailability?.availableSlots || []
  );
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [startTime, setStartTime] = useState<string>("09:00");
  const [endTime, setEndTime] = useState<string>("10:00");
  const [selectedRole, setSelectedRole] = useState<TeacherPFERole>("supervisor");
  const { toast } = useToast();

  // Generate array of time options from 8:00 to 18:00
  const timeOptions = Array.from({ length: 21 }, (_, i) => {
    const hour = Math.floor(i / 2) + 8;
    const minute = i % 2 === 0 ? "00" : "30";
    return `${hour.toString().padStart(2, "0")}:${minute}`;
  });

  const handleAddSlot = () => {
    if (!date) {
      toast({
        title: "Missing Date",
        description: "Please select a date for the availability slot",
        variant: "destructive",
      });
      return;
    }

    const formattedDate = format(date, "yyyy-MM-dd");
    
    // Check for time slot conflicts
    const isConflict = availableSlots.some(
      (slot) =>
        slot.date === formattedDate &&
        ((slot.startTime <= startTime && slot.endTime > startTime) ||
          (slot.startTime < endTime && slot.endTime >= endTime) ||
          (startTime <= slot.startTime && endTime >= slot.endTime))
    );

    if (isConflict) {
      toast({
        title: "Time Conflict",
        description: "This time slot conflicts with an existing availability",
        variant: "destructive",
      });
      return;
    }

    // Validate that end time is after start time
    if (startTime >= endTime) {
      toast({
        title: "Invalid Time Range",
        description: "End time must be after start time",
        variant: "destructive",
      });
      return;
    }

    const newSlot: TimeSlot = {
      date: formattedDate,
      startTime,
      endTime,
      role: selectedRole,
    };

    setAvailableSlots([...availableSlots, newSlot]);
    setDate(undefined);
  };

  const handleRemoveSlot = (index: number) => {
    const newSlots = [...availableSlots];
    newSlots.splice(index, 1);
    setAvailableSlots(newSlots);
  };

  const handleSave = () => {
    const teacherAvailability: TeacherAvailability = {
      teacherId: teacher.id,
      availableSlots,
    };
    onSave(teacherAvailability);
  };

  // Sort time slots by date and time
  const sortedSlots = [...availableSlots].sort((a, b) => {
    const dateCompare = a.date.localeCompare(b.date);
    if (dateCompare !== 0) return dateCompare;
    return a.startTime.localeCompare(b.startTime);
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Teacher Availability</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
          <div>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !date && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, "PPP") : <span>Select date</span>}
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

          <div>
            <Select value={startTime} onValueChange={setStartTime}>
              <SelectTrigger>
                <SelectValue placeholder="Start Time" />
              </SelectTrigger>
              <SelectContent>
                {timeOptions.map((time) => (
                  <SelectItem key={`start-${time}`} value={time}>
                    {time}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Select value={endTime} onValueChange={setEndTime}>
              <SelectTrigger>
                <SelectValue placeholder="End Time" />
              </SelectTrigger>
              <SelectContent>
                {timeOptions.map((time) => (
                  <SelectItem key={`end-${time}`} value={time}>
                    {time}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="mb-2 block">Role for this slot:</Label>
            <RadioGroup
              value={selectedRole}
              onValueChange={(value) => setSelectedRole(value as TeacherPFERole)}
              className="flex space-x-2"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="supervisor" id="supervisor" />
                <Label htmlFor="supervisor" className="flex items-center">
                  <TeacherRoleIcon role="supervisor" className="mr-1" />
                  <span className="text-xs">Supervisor</span>
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <RadioGroupItem value="jury_president" id="president" />
                <Label htmlFor="president" className="flex items-center">
                  <TeacherRoleIcon role="jury_president" className="mr-1" />
                  <span className="text-xs">President</span>
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <RadioGroupItem value="reporter" id="reporter" />
                <Label htmlFor="reporter" className="flex items-center">
                  <TeacherRoleIcon role="reporter" className="mr-1" />
                  <span className="text-xs">Reporter</span>
                </Label>
              </div>
            </RadioGroup>
          </div>
        </div>

        <div className="flex justify-end">
          <Button onClick={handleAddSlot} type="button" size="sm">
            <Plus className="mr-1 h-4 w-4" /> Add Time Slot
          </Button>
        </div>

        <div className="mt-6">
          <h3 className="text-sm font-medium mb-2">Available Time Slots:</h3>
          {sortedSlots.length > 0 ? (
            <div className="space-y-2">
              {sortedSlots.map((slot, index) => (
                <div
                  key={`${slot.date}-${slot.startTime}-${index}`}
                  className="flex items-center justify-between p-2 bg-accent/50 rounded-md"
                >
                  <div className="flex items-center space-x-2">
                    <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                    <span>{format(new Date(slot.date), "PPP")}</span>
                    <span className="text-muted-foreground">|</span>
                    <span>
                      {slot.startTime} - {slot.endTime}
                    </span>
                    {slot.role && (
                      <Badge variant="outline" className={`${getRoleColor(slot.role)} ml-2`}>
                        <TeacherRoleIcon role={slot.role} className="mr-1" />
                        {getRoleName(slot.role)}
                      </Badge>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveSlot(index)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No availability slots added yet.
            </p>
          )}
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={handleSave} className="w-full">
          Save Availability
        </Button>
      </CardFooter>
    </Card>
  );
};
