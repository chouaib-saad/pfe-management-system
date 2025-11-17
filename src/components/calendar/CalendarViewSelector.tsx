
import React from 'react';
import { Button } from '@/components/ui/button';
import { Calendar, LayoutGrid, Rows } from 'lucide-react';
import { cn } from '@/lib/utils';

// Update this type to match across components
export type ViewType = 'month' | 'week' | 'day';

interface CalendarViewSelectorProps {
  currentView: ViewType;
  onChange: (view: ViewType) => void;
}

export function CalendarViewSelector({ currentView, onChange }: CalendarViewSelectorProps) {
  return (
    <div className="flex items-center gap-2 border rounded-lg">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onChange('month')}
        className={cn(
          "rounded-none border-r",
          currentView === 'month' ? "bg-slate-100" : "bg-transparent"
        )}
      >
        <Calendar size={16} className="mr-2" />
        Month
      </Button>
      
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onChange('week')}
        className={cn(
          "rounded-none border-r",
          currentView === 'week' ? "bg-slate-100" : "bg-transparent"
        )}
      >
        <LayoutGrid size={16} className="mr-2" />
        Week
      </Button>
      
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onChange('day')}
        className={cn(
          "rounded-none",
          currentView === 'day' ? "bg-slate-100" : "bg-transparent"
        )}
      >
        <Rows size={16} className="mr-2" />
        Day
      </Button>
    </div>
  );
}
