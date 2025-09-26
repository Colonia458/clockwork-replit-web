import TaskCard from '../TaskCard';
import laundryIcon from '@assets/generated_images/Laundry_task_icon_842997b1.png';

export default function TaskCardExample() {
  return (
    <div className="p-4 space-y-4">
      <TaskCard
        id="1"
        title="Do laundry"
        duration="30m"
        dueDate="Today"
        priority="medium"
        status="pending"
        image={laundryIcon}
        onStart={() => console.log('Starting laundry task')}
        onExport={() => console.log('Exporting task as JPG')}
      />
      
      <TaskCard
        id="2"
        title="Apply for jobs"
        duration="2h"
        dueDate="Tomorrow"
        priority="high"
        status="in-progress"
        onStart={() => console.log('Continuing job application')}
        onExport={() => console.log('Exporting task as JPG')}
      />
    </div>
  );
}