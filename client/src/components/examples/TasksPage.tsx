import TasksPage from '../TasksPage';

export default function TasksPageExample() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-4">
        <TasksPage
          onAddTask={() => console.log('Add task clicked')}
          onStartTask={(taskId) => console.log('Start task:', taskId)}
        />
      </div>
    </div>
  );
}