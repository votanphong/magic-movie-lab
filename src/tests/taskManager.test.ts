import { describe, it, expect, beforeEach } from 'vitest';
import { taskManager } from '../services/taskManager';

describe('TaskManager', () => {
  beforeEach(() => {
    taskManager.clear();
  });

  it('should create task', () => {
    taskManager.createTask('test-task', 'Testing');
    const tasks = taskManager.getTasks();
    
    expect(tasks).toHaveLength(1);
    expect(tasks[0].id).toBe('test-task');
    expect(tasks[0].status).toBe('running');
  });

  it('should complete task', () => {
    taskManager.createTask('test-task', 'Testing');
    taskManager.completeTask('test-task');
    const tasks = taskManager.getTasks();
    
    expect(tasks[0].status).toBe('completed');
  });

  it('should fail task', () => {
    taskManager.createTask('test-task', 'Testing');
    taskManager.failTask('test-task');
    const tasks = taskManager.getTasks();
    
    expect(tasks[0].status).toBe('failed');
  });

  it('should update task progress', () => {
    taskManager.createTask('test-task', 'Testing');
    taskManager.updateTask('test-task', { progress: 50 });
    const tasks = taskManager.getTasks();
    
    expect(tasks[0].progress).toBe(50);
  });

  it('should clear all tasks', () => {
    taskManager.createTask('task-1', 'Test 1');
    taskManager.createTask('task-2', 'Test 2');
    taskManager.clear();
    
    expect(taskManager.getTasks()).toHaveLength(0);
  });
});
