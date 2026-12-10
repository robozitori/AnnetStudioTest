import { describe, expect, it } from 'vitest';
import { createTask, filterTasks, parseTasks, taskStats, type Task } from './tasks';

const active: Task = { id: '1', title: 'Подготовить отчёт', completed: false, createdAt: '2026-12-10T09:30:00.000Z' };
const completed: Task = { ...active, id: '2', title: 'Купить продукты', completed: true };

describe('Task rules', () => {
  it('trims titles and creates an incomplete task with an ID and timestamp', () => {
    const task = createTask('  Подготовить отчёт  ');
    expect(task?.title).toBe('Подготовить отчёт');
    expect(task?.completed).toBe(false);
    expect(task?.id.length).toBeGreaterThan(0);
    expect(Number.isFinite(Date.parse(task?.createdAt ?? ''))).toBe(true);
    expect(task?.id).not.toBe(createTask('Подготовить отчёт')?.id);
  });
  it('rejects empty titles', () => { expect(createTask('')).toBeNull(); });
  it('rejects whitespace-only titles', () => { expect(createTask('   ')).toBeNull(); });
  it('keeps completed tasks visible in all', () => { expect(filterTasks([active, completed], 'all')).toEqual([active, completed]); });
  it('shows only active tasks in active', () => { expect(filterTasks([active, completed], 'active')).toEqual([active]); });
  it('shows only completed tasks in completed', () => { expect(filterTasks([active, completed], 'completed')).toEqual([completed]); });
  it('calculates total, completed, active, and percent', () => { expect(taskStats([active, completed])).toEqual({ total: 2, completed: 1, active: 1, percent: 50 }); });
  it('uses zero progress for an empty list', () => { expect(taskStats([])).toEqual({ total: 0, completed: 0, active: 0, percent: 0 }); });
  it('preserves saved IDs, titles, states, and timestamps', () => { expect(parseTasks(JSON.stringify([active, completed]))).toEqual([active, completed]); });
  it('handles missing storage safely', () => { expect(parseTasks(null)).toEqual([]); });
  it('handles invalid JSON safely', () => { expect(parseTasks('{broken')).toEqual([]); });
  it('rejects invalid task data and duplicate IDs', () => { expect(parseTasks(JSON.stringify([active, active, { ...completed, completed: 'yes' }, { ...completed, createdAt: 'invalid' }]))).toEqual([active]); });
});
