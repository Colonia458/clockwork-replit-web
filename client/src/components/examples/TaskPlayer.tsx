import TaskPlayer from '../TaskPlayer';
import laundryIcon from '@assets/generated_images/Laundry_task_icon_842997b1.png';

export default function TaskPlayerExample() {
  return (
    <div className="p-4">
      <TaskPlayer
        taskTitle="Do laundry"
        taskImage={laundryIcon}
        totalDuration={30}
        onPause={() => console.log('Task paused')}
        onResume={() => console.log('Task resumed')}
        onComplete={() => console.log('Task completed')}
        onAddTime={() => console.log('Add more time')}
        onClose={() => console.log('Close player')}
      />
    </div>
  );
}