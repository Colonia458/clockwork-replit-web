import MiniCalendar from '../MiniCalendar';
import { useState } from 'react';

export default function MiniCalendarExample() {
  const today = new Date();
  const [month, setMonth] = useState(today.getMonth());
  const [year, setYear] = useState(today.getFullYear());

  // Mock day statuses for demonstration
  const dayStatuses = {
    [`${year}-${String(month + 1).padStart(2, '0')}-05`]: "completed" as const,
    [`${year}-${String(month + 1).padStart(2, '0')}-12`]: "due" as const,
    [`${year}-${String(month + 1).padStart(2, '0')}-20`]: "overdue" as const,
  };

  return (
    <div className="p-4">
      <MiniCalendar
        month={month}
        year={year}
        onMonthChange={setMonth}
        dayStatuses={dayStatuses}
        onDateSelect={(date) => console.log('Selected date:', date)}
      />
    </div>
  );
}