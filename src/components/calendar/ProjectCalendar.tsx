
import React, { useState, useCallback } from 'react';
import { Calendar, Views, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { Project } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { CalendarEventModal } from './CalendarEventModal';
import { ViewType } from './CalendarViewSelector';

// Setup moment localizer
const localizer = momentLocalizer(moment);

interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  resource: Project;
}

interface ProjectCalendarProps {
  projects: Project[];
  view: ViewType;
  onViewChange?: (view: ViewType) => void;
  onDateChange?: (date: Date) => void;
  onRefresh?: () => void;
}

export function ProjectCalendar({ 
  projects, 
  view = 'month',
  onViewChange,
  onDateChange,
  onRefresh 
}: ProjectCalendarProps) {
  const { user } = useAuth();
  const [selectedEvent, setSelectedEvent] = useState<Project | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Parse projects into calendar events
  const events = projects
    .filter(project => project.date && project.time) // Only include scheduled projects
    .map(project => {
      const [hours, minutes] = project.time!.split(':').map(Number);
      const start = new Date(project.date!);
      start.setHours(hours, minutes, 0);
      
      const end = new Date(start);
      end.setHours(end.getHours() + 1); // Assuming 1 hour presentations
      
      return {
        id: project.id,
        title: project.title,
        start,
        end,
        resource: project
      };
    });

  // Event handlers
  const handleSelectEvent = useCallback((event: CalendarEvent) => {
    setSelectedEvent(event.resource);
    setIsModalOpen(true);
  }, []);

  const handleNavigate = useCallback((date: Date) => {
    if (onDateChange) onDateChange(date);
  }, [onDateChange]);

  const handleViewChange = useCallback((newView: string) => {
    // Ensure the view type is compatible with our ViewType
    if (onViewChange && (newView === 'month' || newView === 'week' || newView === 'day')) {
      onViewChange(newView as ViewType);
    }
  }, [onViewChange]);

  // Custom styles for events based on the department or status
  const eventPropGetter = useCallback((event: CalendarEvent) => {
    const isDepartmentHead = user?.role === 'department_head' && user?.departmentId === event.resource.departmentId;
    const isMyProject = event.resource.supervisorId === user?.id || 
                       event.resource.juryPresidentId === user?.id || 
                       event.resource.rapporteurId === user?.id;
    
    const style: React.CSSProperties = {
      backgroundColor: isDepartmentHead ? '#8b5cf6' : isMyProject ? '#3b82f6' : '#6b7280',
      borderRadius: '4px',
      opacity: 0.9,
      color: 'white',
      border: 'none',
      display: 'block',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
    };
    
    return {
      style,
      className: cn(
        'cursor-pointer hover:opacity-100',
        isDepartmentHead && 'border-l-4 border-l-violet-800',
        isMyProject && 'border-l-4 border-l-blue-800'
      )
    };
  }, [user]);

  const handleCloseModal = () => {
    setIsModalOpen(false);
    if (onRefresh) {
      // Refresh the calendar data when modal is closed to reflect any changes
      setTimeout(onRefresh, 300);
    }
  };

  return (
    <>
      <div className="h-[75vh] bg-white rounded-lg shadow-sm border">
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          view={view}
          onView={handleViewChange}
          onNavigate={handleNavigate}
          onSelectEvent={handleSelectEvent}
          eventPropGetter={eventPropGetter}
          views={['month', 'week', 'day']}
          popup
          selectable
          className="p-4"
        />
      </div>
      
      <CalendarEventModal 
        open={isModalOpen} 
        onOpenChange={handleCloseModal} 
        project={selectedEvent}
        onUpdate={onRefresh}
      />
    </>
  );
}
