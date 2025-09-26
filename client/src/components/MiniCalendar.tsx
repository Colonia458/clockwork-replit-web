import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface CalendarDay {
  date: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  status?: "completed" | "due" | "overdue";
}

interface MiniCalendarProps {
  month: number;
  year: number;
  onDateSelect?: (date: Date) => void;
  onMonthChange?: (month: number, year: number) => void;
  dayStatuses?: Record<string, "completed" | "due" | "overdue">;
}

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const statusColors = {
  completed: "bg-green-500",
  due: "bg-yellow-500", 
  overdue: "bg-red-500"
};

export default function MiniCalendar({ 
  month, 
  year, 
  onDateSelect, 
  onMonthChange,
  dayStatuses = {}
}: MiniCalendarProps) {
  const today = new Date();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startDate = new Date(firstDay);
  startDate.setDate(startDate.getDate() - firstDay.getDay());

  const days: CalendarDay[] = [];
  
  for (let i = 0; i < 42; i++) {
    const currentDate = new Date(startDate);
    currentDate.setDate(startDate.getDate() + i);
    
    const dateKey = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;
    
    days.push({
      date: currentDate.getDate(),
      isCurrentMonth: currentDate.getMonth() === month,
      isToday: currentDate.toDateString() === today.toDateString(),
      status: dayStatuses[dateKey]
    });
  }

  const goToPreviousMonth = () => {
    const newMonth = month === 0 ? 11 : month - 1;
    const newYear = month === 0 ? year - 1 : year;
    onMonthChange?.(newMonth, newYear);
  };

  const goToNextMonth = () => {
    const newMonth = month === 11 ? 0 : month + 1;
    const newYear = month === 11 ? year + 1 : year;
    onMonthChange?.(newMonth, newYear);
  };

  return (
    <div className="bg-card rounded-lg border p-4">
      <div className="flex items-center justify-between mb-4">
        <Button variant="ghost" size="sm" onClick={goToPreviousMonth}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <h3 className="font-display text-lg font-bold">
          {monthNames[month]} {year}
        </h3>
        <Button variant="ghost" size="sm" onClick={goToNextMonth}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {dayNames.map((day) => (
          <div key={day} className="text-center text-xs font-medium text-muted-foreground p-1">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((day, index) => (
          <Button
            key={index}
            variant="ghost"
            size="sm"
            className={`relative h-8 w-8 p-0 ${
              !day.isCurrentMonth 
                ? "text-muted-foreground opacity-40" 
                : day.isToday 
                ? "bg-primary text-primary-foreground hover:bg-primary/90"
                : ""
            }`}
            onClick={() => onDateSelect?.(new Date(year, month, day.date))}
            data-testid={`calendar-day-${day.date}`}
          >
            <span className="font-mono text-xs">{day.date}</span>
            {day.status && (
              <div className={`absolute top-0 right-0 w-2 h-2 rounded-full ${statusColors[day.status]}`} />
            )}
          </Button>
        ))}
      </div>
    </div>
  );
}