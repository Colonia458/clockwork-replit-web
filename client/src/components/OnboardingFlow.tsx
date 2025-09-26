import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Upload, X } from "lucide-react";

interface OnboardingFlowProps {
  type: "task" | "reminder" | "dataset";
  onComplete: (data: any) => void;
  onCancel: () => void;
}

const taskPresets = {
  tasks: ["Do laundry", "Wash utensils", "Clean compound", "Apply for jobs", "Iron clothes"],
  durations: ["10m", "30m", "1h", "2h", "Pomodoro"],
  reminders: ["10am", "12pm", "2pm", "4pm"],
  due: ["Today", "Tomorrow", "In 2 days"]
};

const reminderPresets = {
  items: ["Homework", "Meetup with person", "Online meeting", "Follow-up on Job Application", "Create poster document"],
  due: ["Today", "Tomorrow", "In 2 days"],
  reminders: ["10am", "12pm", "2pm", "4pm"]
};

const datasetPresets = {
  types: ["Electricity meter readings"],
  frequencies: ["Daily", "Weekly", "Monthly", "3 days a week", "For a short period"]
};

export default function OnboardingFlow({ type, onComplete, onCancel }: OnboardingFlowProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<any>({});
  const [customInput, setCustomInput] = useState("");

  const totalSteps = type === "dataset" ? 4 : 5;

  const renderTaskStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold">What do you want to do?</h2>
            <div className="grid grid-cols-2 gap-2">
              {taskPresets.tasks.map((task) => (
                <Button
                  key={task}
                  variant="outline"
                  onClick={() => {
                    setFormData({ ...formData, title: task });
                    setStep(2);
                  }}
                  className="h-auto p-3 text-sm"
                  data-testid={`preset-task-${task.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {task}
                </Button>
              ))}
            </div>
            <div className="pt-2">
              <Input
                placeholder="Add your task"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                data-testid="custom-task-input"
              />
              <Button
                className="mt-2 w-full"
                onClick={() => {
                  if (customInput.trim()) {
                    setFormData({ ...formData, title: customInput });
                    setCustomInput("");
                    setStep(2);
                  }
                }}
                disabled={!customInput.trim()}
                data-testid="add-custom-task"
              >
                Add Custom Task
              </Button>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold">How long will the task take?</h2>
            <div className="grid grid-cols-3 gap-2">
              {taskPresets.durations.map((duration) => (
                <Button
                  key={duration}
                  variant="outline"
                  onClick={() => {
                    setFormData({ ...formData, duration });
                    setStep(3);
                  }}
                  className="h-auto p-3"
                  data-testid={`preset-duration-${duration}`}
                >
                  {duration}
                </Button>
              ))}
            </div>
            <Input
              placeholder="Custom time"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              data-testid="custom-duration-input"
            />
            <Button
              className="w-full"
              onClick={() => {
                if (customInput.trim()) {
                  setFormData({ ...formData, duration: customInput });
                  setCustomInput("");
                  setStep(3);
                }
              }}
              disabled={!customInput.trim()}
            >
              Set Custom Duration
            </Button>
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold">When is this task due?</h2>
            <div className="grid grid-cols-3 gap-2">
              {taskPresets.due.map((due) => (
                <Button
                  key={due}
                  variant="outline"
                  onClick={() => {
                    setFormData({ ...formData, dueDate: due });
                    setStep(4);
                  }}
                  className="h-auto p-3"
                  data-testid={`preset-due-${due.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  {due}
                </Button>
              ))}
            </div>
            <Input
              placeholder="Add custom date"
              type="date"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              data-testid="custom-due-input"
            />
            <Button
              className="w-full"
              onClick={() => {
                if (customInput.trim()) {
                  setFormData({ ...formData, dueDate: customInput });
                  setCustomInput("");
                  setStep(4);
                }
              }}
              disabled={!customInput.trim()}
            >
              Set Custom Date
            </Button>
          </div>
        );

      case 4:
        return (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold">When do you want to be reminded?</h2>
            <div className="grid grid-cols-2 gap-2">
              {taskPresets.reminders.map((time) => (
                <Button
                  key={time}
                  variant="outline"
                  onClick={() => {
                    setFormData({ ...formData, reminderTime: time });
                    setStep(5);
                  }}
                  className="h-auto p-3"
                  data-testid={`preset-reminder-${time}`}
                >
                  {time}
                </Button>
              ))}
            </div>
            <Input
              placeholder="Add custom time"
              type="time"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              data-testid="custom-reminder-input"
            />
            <Button
              className="w-full"
              onClick={() => {
                if (customInput.trim()) {
                  setFormData({ ...formData, reminderTime: customInput });
                  setCustomInput("");
                  setStep(5);
                }
              }}
              disabled={!customInput.trim()}
            >
              Set Custom Time
            </Button>
          </div>
        );

      case 5:
        return (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold">Do you have a picture for this task?</h2>
            <div className="space-y-3">
              <Button
                variant="outline"
                className="w-full h-20 border-dashed"
                onClick={() => {
                  // Simulate file upload
                  setFormData({ ...formData, hasImage: true });
                  console.log('Upload picture clicked');
                }}
                data-testid="upload-picture"
              >
                <Upload className="h-6 w-6 mr-2" />
                Upload Picture
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  setFormData({ ...formData, hasImage: false });
                  setStep(6); // Preview step
                }}
                data-testid="skip-picture"
              >
                Skip
              </Button>
            </div>
          </div>
        );

      default:
        return (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold">Here is your task. Be sure to finish it!</h2>
            <Card>
              <CardContent className="p-4">
                <div className="space-y-2">
                  <h3 className="font-semibold">{formData.title}</h3>
                  <div className="flex gap-2">
                    <Badge variant="secondary">{formData.duration}</Badge>
                    <Badge variant="secondary">{formData.dueDate}</Badge>
                    <Badge variant="secondary">{formData.reminderTime}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => onComplete(formData)}
                data-testid="save-task"
              >
                Save Task
              </Button>
              <Button
                className="flex-1"
                onClick={() => {
                  console.log('Export as JPG');
                  onComplete(formData);
                }}
                data-testid="save-and-export"
              >
                Save + Export JPG
              </Button>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md max-h-[80vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="font-display text-lg">
              {type === "task" ? "Add Task" : type === "reminder" ? "Add Reminder" : "Add Dataset"}
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={onCancel} data-testid="cancel-onboarding">
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground font-mono">
              Step {step} of {totalSteps}
            </span>
            <div className="flex-1 bg-muted rounded-full h-1">
              <div 
                className="bg-primary h-1 rounded-full transition-all"
                style={{ width: `${(step / totalSteps) * 100}%` }}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {type === "task" && renderTaskStep()}
          
          <div className="flex justify-between mt-6">
            <Button
              variant="ghost"
              onClick={() => setStep(Math.max(1, step - 1))}
              disabled={step === 1}
              data-testid="previous-step"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back
            </Button>
            
            {step < totalSteps && (
              <Button
                variant="ghost"
                onClick={() => setStep(Math.min(totalSteps, step + 1))}
                data-testid="next-step"
              >
                Next
                <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}