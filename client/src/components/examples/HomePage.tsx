import HomePage from '../HomePage';

export default function HomePageExample() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-4">
        <HomePage
          userName="John"
          onAddTask={() => console.log('Add task clicked')}
          onStartTask={(taskId) => console.log('Start task:', taskId)}
        />
      </div>
    </div>
  );
}