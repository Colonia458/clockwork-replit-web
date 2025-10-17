import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, Calendar, Download, Play } from "lucide-react";

interface TaskCardProps {
  id: string;
  title: string;
  duration?: string;
  dueDate?: string;
  priority: "low" | "medium" | "high";
  status: "pending" | "in-progress" | "completed";
  image?: string;
  onStart?: () => void;
  onExport?: () => void;
}

const priorityColors = {
  low: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200", 
  high: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
};

const statusColors = {
  pending: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200",
  "in-progress": "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  completed: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
};

export default function TaskCard({ 
  id, 
  title, 
  duration, 
  dueDate, 
  priority, 
  status, 
  image, 
  onStart,
  onExport 
}: TaskCardProps) {
  return (
    <Card className="hover-elevate">
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-lg bg-muted flex items-center justify-center overflow-hidden">
            {image ? (
              <img src={image} alt={title} className="w-full h-full object-cover" />
            ) : (
              <div className="text-muted-foreground text-2xl">📋</div>
            )}
          </div>
          
          <div className="flex-1 space-y-2">
            <div>
              <h3 className="font-display text-base font-bold text-foreground">{title}</h3>
              <div className="flex items-center gap-4 mt-1">
                {duration && (
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span className="font-mono">{duration}</span>
                  </div>
                )}
                {dueDate && (
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span className="font-mono">{dueDate}</span>
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex gap-2">
                <Badge className={priorityColors[priority]} variant="secondary">
                  {priority}
                </Badge>
                <Badge className={statusColors[status]} variant="secondary">
                  {status}
                </Badge>
              </div>
              
              <div className="flex gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={onExport}
                  data-testid={`export-task-${id}`}
                >
                  <Download className="h-4 w-4" />
                </Button>
                {status !== "completed" && (
                  <Button
                    size="sm"
                    variant="default"
                    onClick={onStart}
                    data-testid={`start-task-${id}`}
                  >
                    <Play className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}