import { eventBus } from './eventBus';

interface Task {
  id: string;
  name: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number;
}

class TaskManager {
  private tasks: Map<string, Task> = new Map();

  createTask(id: string, name: string): void {
    this.tasks.set(id, {
      id,
      name,
      status: 'pending',
      progress: 0
    });
    this.emitUpdate();
  }

  updateTask(id: string, updates: Partial<Task>): void {
    const task = this.tasks.get(id);
    if (task) {
      Object.assign(task, updates);
      this.emitUpdate();
      eventBus.emit('task:progress', { task: task.name, progress: task.progress, status: task.status });
    }
  }

  completeTask(id: string): void {
    this.updateTask(id, { status: 'completed', progress: 100 });
  }

  failTask(id: string): void {
    this.updateTask(id, { status: 'failed' });
  }

  getTasks(): Task[] {
    return Array.from(this.tasks.values());
  }

  private emitUpdate(): void {
    eventBus.emit('tasks:updated', this.getTasks());
  }

  clear(): void {
    this.tasks.clear();
    this.emitUpdate();
  }
}

export const taskManager = new TaskManager();
export type { Task };