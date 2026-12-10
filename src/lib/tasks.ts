export interface Task {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
}

export type TaskFilter = 'all' | 'active' | 'completed';
export const STORAGE_KEY = 'moi-zadachi.tasks.v1';

export function parseTasks(value: string | null): Task[] {
  if (!value) return [];
  try {
    const data: unknown = JSON.parse(value);
    if (!Array.isArray(data)) return [];
    const ids = new Set<string>();
    return data.filter((task): task is Task => {
      if (typeof task !== 'object' || task === null) return false;
      const item = task as Record<string, unknown>;
      if (typeof item['id'] !== 'string' || !item['id'] || ids.has(item['id']) ||
          typeof item['title'] !== 'string' || !item['title'].trim() ||
          typeof item['completed'] !== 'boolean' || typeof item['createdAt'] !== 'string' ||
          !Number.isFinite(Date.parse(item['createdAt']))) return false;
      ids.add(item['id']);
      return true;
    });
  } catch { return []; }
}

export function createTask(title: string): Task | null {
  const trimmed = title.trim();
  if (!trimmed) return null;
  return { id: crypto.randomUUID(), title: trimmed, completed: false, createdAt: new Date().toISOString() };
}

export function filterTasks(tasks: Task[], filter: TaskFilter): Task[] {
  return tasks.filter(task => filter === 'all' || (filter === 'completed' ? task.completed : !task.completed));
}

export function taskStats(tasks: Task[]) {
  const completed = tasks.filter(task => task.completed).length;
  return { total: tasks.length, completed, active: tasks.length - completed, percent: tasks.length ? Math.round(completed / tasks.length * 100) : 0 };
}