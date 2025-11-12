import { useState, useEffect } from 'react';
import { eventBus } from '@/services/eventBus';
import { Task } from '@/services/taskManager';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, Loader2, Minimize2 } from 'lucide-react';

export function TaskStatusPanel() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isVisible, setIsVisible] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  useEffect(() => {
    const unsubscribe = eventBus.on('tasks:updated', (updatedTasks: Task[]) => {
      setTasks(updatedTasks);
      const hasRunningTasks = updatedTasks.some(t => t.status === 'running');
      setIsVisible(hasRunningTasks);
      if (!hasRunningTasks) setIsMinimized(false);
    });

    return unsubscribe;
  }, []);

  if (!isVisible || isMinimized) return null;

  return (
    <Card className="fixed bottom-4 right-4 w-80 z-50">
      <CardHeader className="pb-2 flex flex-row items-center justify-between">
        <CardTitle className="text-sm">Processing Status</CardTitle>
        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setIsMinimized(true)}>
          <Minimize2 className="h-3 w-3" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-2">
        {tasks.map((task) => (
          <div key={task.id} className="flex items-center gap-2">
            {task.status === 'running' && <Loader2 className="h-4 w-4 animate-spin" />}
            {task.status === 'completed' && <CheckCircle className="h-4 w-4 text-green-500" />}
            {task.status === 'failed' && <XCircle className="h-4 w-4 text-red-500" />}
            
            <div className="flex-1">
              <div className="text-xs font-medium">{task.name}</div>
              {task.status === 'running' && (
                <Progress value={task.progress} className="h-1 mt-1" />
              )}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}