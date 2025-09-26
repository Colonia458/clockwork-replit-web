import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Play, Pause, Square, RotateCcw } from "lucide-react";
import { useState, useEffect } from "react";

interface TimerProps {
  className?: string;
}

export default function Timer({ className }: TimerProps) {
  const [minutes, setMinutes] = useState(25);
  const [seconds, setSeconds] = useState(0);
  const [totalSeconds, setTotalSeconds] = useState(25 * 60);
  const [currentSeconds, setCurrentSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const progress = totalSeconds > 0 ? (currentSeconds / totalSeconds) * 100 : 0;

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isRunning && !isPaused) {
      interval = setInterval(() => {
        setCurrentSeconds(prev => {
          if (prev >= totalSeconds) {
            setIsRunning(false);
            return totalSeconds;
          }
          return prev + 1;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isRunning, isPaused, totalSeconds]);

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStart = () => {
    if (!isRunning) {
      setTotalSeconds(minutes * 60 + seconds);
      setCurrentSeconds(0);
    }
    setIsRunning(true);
    setIsPaused(false);
  };

  const handlePause = () => {
    setIsPaused(!isPaused);
  };

  const handleStop = () => {
    setIsRunning(false);
    setIsPaused(false);
    setCurrentSeconds(0);
  };

  const handleReset = () => {
    setIsRunning(false);
    setIsPaused(false);
    setCurrentSeconds(0);
    setMinutes(25);
    setSeconds(0);
  };

  const remainingSeconds = Math.max(0, totalSeconds - currentSeconds);

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="font-display text-center">Timer</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Time Input */}
        {!isRunning && (
          <div className="flex items-center justify-center gap-2">
            <Input
              type="number"
              min="0"
              max="99"
              value={minutes}
              onChange={(e) => setMinutes(Math.max(0, parseInt(e.target.value) || 0))}
              className="w-16 text-center font-mono"
              data-testid="timer-minutes"
            />
            <span className="font-mono text-lg">:</span>
            <Input
              type="number"
              min="0"
              max="59"
              value={seconds}
              onChange={(e) => setSeconds(Math.max(0, Math.min(59, parseInt(e.target.value) || 0)))}
              className="w-16 text-center font-mono"
              data-testid="timer-seconds"
            />
          </div>
        )}

        {/* Timer Display */}
        <div className="text-center">
          <div className="relative w-48 h-48 mx-auto">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="45"
                stroke="hsl(var(--muted))"
                strokeWidth="8"
                fill="none"
              />
              <circle
                cx="50"
                cy="50"
                r="45"
                stroke="hsl(var(--primary))"
                strokeWidth="8"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 45}`}
                strokeDashoffset={`${2 * Math.PI * 45 * (1 - progress / 100)}`}
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="font-mono text-4xl font-bold">
                {isRunning ? formatTime(remainingSeconds) : formatTime(minutes * 60 + seconds)}
              </span>
            </div>
          </div>
        </div>

        {/* Preset Buttons */}
        {!isRunning && (
          <div className="grid grid-cols-3 gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => { setMinutes(5); setSeconds(0); }}
              data-testid="preset-5min"
            >
              5m
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => { setMinutes(25); setSeconds(0); }}
              data-testid="preset-25min"
            >
              25m
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => { setMinutes(60); setSeconds(0); }}
              data-testid="preset-60min"
            >
              60m
            </Button>
          </div>
        )}

        {/* Control Buttons */}
        <div className="flex justify-center gap-3">
          <Button
            size="lg"
            variant="outline"
            className="rounded-full w-14 h-14"
            onClick={handleReset}
            data-testid="timer-reset"
          >
            <RotateCcw className="h-5 w-5" />
          </Button>
          
          <Button
            size="lg"
            className="rounded-full w-16 h-16"
            onClick={isRunning ? handlePause : handleStart}
            data-testid="timer-play-pause"
          >
            {isRunning && !isPaused ? (
              <Pause className="h-6 w-6" />
            ) : (
              <Play className="h-6 w-6" />
            )}
          </Button>
          
          <Button
            size="lg"
            variant="outline"
            className="rounded-full w-14 h-14"
            onClick={handleStop}
            disabled={!isRunning}
            data-testid="timer-stop"
          >
            <Square className="h-5 w-5" />
          </Button>
        </div>

        {/* Status */}
        {isRunning && (
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              {isPaused ? "Paused" : "Running"}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}