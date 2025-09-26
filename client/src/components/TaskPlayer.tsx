import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Pause, Play, Square, Plus } from "lucide-react";
import { useState, useEffect } from "react";

interface TaskPlayerProps {
  taskTitle: string;
  taskImage?: string;
  totalDuration: number; // in minutes
  onPause?: () => void;
  onResume?: () => void;
  onComplete?: () => void;
  onAddTime?: () => void;
  onClose?: () => void;
}

export default function TaskPlayer({
  taskTitle,
  taskImage,
  totalDuration,
  onPause,
  onResume,
  onComplete,
  onAddTime,
  onClose
}: TaskPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0); // in seconds
  const [isPaused, setIsPaused] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);

  const totalSeconds = totalDuration * 60;
  const progress = (currentTime / totalSeconds) * 100;

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isPlaying && !isPaused) {
      interval = setInterval(() => {
        setCurrentTime(prev => {
          if (prev >= totalSeconds) {
            setIsPlaying(false);
            setShowCompletion(true);
            return totalSeconds;
          }
          return prev + 1;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isPlaying, isPaused, totalSeconds]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handlePlayPause = () => {
    if (isPaused) {
      setIsPaused(false);
      onResume?.();
    } else if (isPlaying) {
      setIsPaused(true);
      onPause?.();
    } else {
      setIsPlaying(true);
    }
  };

  const handleComplete = () => {
    setIsPlaying(false);
    setShowCompletion(true);
    onComplete?.();
  };

  if (showCompletion) {
    return (
      <Card className="max-w-md mx-auto">
        <CardContent className="p-8 text-center space-y-4">
          <div className="text-6xl">🎉</div>
          <h2 className="font-display text-2xl font-bold text-foreground">
            Task Completed!
          </h2>
          <p className="text-muted-foreground">
            Great job completing "{taskTitle}"! You're making excellent progress.
          </p>
          <div className="flex gap-2 justify-center">
            <Button onClick={onClose} variant="outline" data-testid="close-completion">
              Close
            </Button>
            <Button onClick={() => console.log('Add another task')} data-testid="add-another">
              Add Another
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-md mx-auto">
      <CardContent className="p-6 space-y-6">
        {/* Album Art Style Image */}
        <div className="aspect-square rounded-lg bg-muted overflow-hidden">
          {taskImage ? (
            <img src={taskImage} alt={taskTitle} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-8xl">
              📋
            </div>
          )}
        </div>

        {/* Task Title */}
        <div className="text-center">
          <h2 className="font-display text-xl font-bold text-foreground">{taskTitle}</h2>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="w-full bg-muted rounded-full h-2">
            <div 
              className="bg-primary h-2 rounded-full transition-all duration-1000"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between text-sm text-muted-foreground">
            <span className="font-mono">{formatTime(currentTime)}</span>
            <span className="font-mono">{formatTime(totalSeconds)}</span>
          </div>
        </div>

        {/* Control Buttons */}
        <div className="flex justify-center gap-4">
          <Button
            size="lg"
            variant="outline"
            className="rounded-full w-16 h-16"
            onClick={handlePlayPause}
            data-testid="play-pause-button"
          >
            {isPlaying && !isPaused ? (
              <Pause className="h-6 w-6" />
            ) : (
              <Play className="h-6 w-6" />
            )}
          </Button>
          
          <Button
            size="lg"
            variant="default"
            className="rounded-full w-16 h-16"
            onClick={handleComplete}
            data-testid="complete-button"
          >
            <Square className="h-6 w-6" />
          </Button>
        </div>

        {/* Pause Options */}
        {isPaused && (
          <div className="flex gap-2 justify-center">
            <Button variant="outline" onClick={() => setIsPaused(false)} data-testid="resume-task">
              Resume
            </Button>
            <Button variant="outline" onClick={onAddTime} data-testid="add-time">
              <Plus className="h-4 w-4 mr-1" />
              Add Time
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}