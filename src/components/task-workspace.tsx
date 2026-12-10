import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, Plus, Trash2, ArrowUpRight, LockKeyhole, CircleCheck, Circle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { createTask, filterTasks, parseTasks, STORAGE_KEY, taskStats, type Task, type TaskFilter } from '@/lib/tasks';

const filters: { key: TaskFilter; label: string }[] = [
  { key: 'all', label: 'Все' }, { key: 'active', label: 'Активные' }, { key: 'completed', label: 'Выполненные' },
];

function EmptyIllustration() {
  return <svg className="empty-illustration" width="132" height="112" viewBox="0 0 132 112" fill="none" aria-hidden="true">
    <ellipse cx="65" cy="101" rx="42" ry="5" className="illustration-shadow" />
    <rect x="33" y="15" width="69" height="80" rx="7" transform="rotate(8 33 15)" className="illustration-back" />
    <rect x="28" y="10" width="69" height="83" rx="7" className="illustration-paper" />
    <rect x="48" y="5" width="29" height="12" rx="4" className="illustration-clip" />
    <rect x="40" y="33" width="11" height="11" rx="3" className="illustration-box" />
    <path d="m43 38 2 2 4-4" className="illustration-check" />
    <path d="M59 38h24M59 57h18M59 76h22" className="illustration-line" />
    <rect x="40" y="52" width="11" height="11" rx="3" className="illustration-box" />
    <rect x="40" y="71" width="11" height="11" rx="3" className="illustration-box" />
    <circle cx="101" cy="78" r="15" className="illustration-badge" />
    <path d="m94 78 5 5 9-10" className="illustration-badge-check" />
    <path d="M17 36v8m-4-4h8M110 24v6m-3-3h6" className="illustration-spark" />
  </svg>;
}

export function TaskWorkspace() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [title, setTitle] = useState('');
  const [filter, setFilter] = useState<TaskFilter>('all');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try { setTasks(parseTasks(localStorage.getItem(STORAGE_KEY))); }
    catch { setStorageError(true); }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); setStorageError(false); }
    catch { setStorageError(true); }
  }, [tasks, loaded]);

  const stats = taskStats(tasks);
  const visible = filterTasks(tasks, filter);
  const counts = { all: stats.total, active: stats.active, completed: stats.completed };

  function addTask(event: FormEvent) {
    event.preventDefault();
    const task = createTask(title);
    if (!task || !loaded) return;
    setTasks(previous => [task, ...previous]);
    setTitle('');
    setFilter('all');
    inputRef.current?.focus();
  }

  return <div className="app-shell">
    <header className="app-header">
      <div className="brand"><span className="brand-mark"><Check strokeWidth={2.6} size={21} /></span><span>Мои задачи<span className="brand-dot">.</span></span></div>
      <span className="personal-label"><span />Личное пространство</span>
    </header>

    <main className="workspace">
      <section className="introduction">
        <div className="eyebrow"><span />МЕНЬШЕ СУЕТЫ. БОЛЬШЕ ЯСНОСТИ.</div>
        <h1>Всё важное —<br /><span>под контролем.</span></h1>
        <p>Соберите свои дела в одном месте и отмечайте прогресс.</p>
      </section>

      <section className="progress-summary" aria-label="Прогресс задач">
        <div className="summary-top"><span className="summary-title"><ArrowUpRight size={17} />Ваш прогресс</span><span className="total-label">Всего задач <strong>{stats.total}</strong></span></div>
        <div className="summary-content">
          <div className="stat"><span className="stat-number">{stats.completed}</span><span className="stat-label"><CircleCheck size={14} />Выполнено</span></div>
          <div className="stat stat-active"><span className="stat-number">{stats.active}</span><span className="stat-label"><Circle size={14} />Осталось</span></div>
          <div className="progress-area"><div className="progress-caption"><span>{stats.total ? 'На шаг ближе к цели' : 'Всё начинается с первой задачи'}</span><strong>{stats.total ? `${stats.percent}%` : '—'}</strong></div><progress value={stats.percent} max={100} aria-label="Процент выполненных задач" /></div>
        </div>
      </section>

      <section className="tasks-section" aria-labelledby="tasks-heading">
        <div className="section-heading"><h2 id="tasks-heading">Мои задачи</h2><span>Освободите мысли для важного</span></div>
        <form onSubmit={addTask} className="task-form">
          <div className="task-input-wrap"><Plus size={20} aria-hidden="true" /><Input ref={inputRef} value={title} onChange={event => setTitle(event.target.value)} placeholder="Например, подготовить отчёт..." aria-label="Новая задача" className="task-input" disabled={!loaded} /></div>
          <Button type="submit" variant="task" disabled={!loaded} className="add-task"><Plus size={18} />Добавить задачу</Button>
        </form>

        <div className="filter-bar"><div className="filters" role="group" aria-label="Фильтр задач">{filters.map(item => <Button key={item.key} variant="filter" aria-pressed={filter === item.key} onClick={() => setFilter(item.key)}>{item.label}<span className="filter-count">{counts[item.key]}</span></Button>)}</div></div>

        {!loaded ? <div className="empty-state" role="status">Загружаем задачи…</div> : visible.length ? <ul className="task-list">{visible.map(task => <li key={task.id} className={`task-row${task.completed ? ' is-completed' : ''}`}>
          <label className="task-label"><span className="checkbox-wrap"><input type="checkbox" checked={task.completed} aria-label={`Выполнить: ${task.title}`} onChange={() => setTasks(previous => previous.map(item => item.id === task.id ? { ...item, completed: !item.completed } : item))} /><span className="checkbox-visual"><Check size={14} strokeWidth={2.8} /></span></span><span className="task-title">{task.title}</span></label>
          <Button variant="deleteTask" size="icon" title={`Удалить: ${task.title}`} aria-label={`Удалить: ${task.title}`} onClick={() => setTasks(previous => previous.filter(item => item.id !== task.id))}><Trash2 size={17} /></Button>
        </li>)}</ul> : <div className="empty-state"><EmptyIllustration /><h3>{!tasks.length ? 'Пока задач нет' : filter === 'active' ? 'Все задачи выполнены' : 'Пока нет выполненных задач'}</h3><p>{!tasks.length ? 'Добавьте первую задачу, чтобы начать.' : filter === 'active' ? 'Можно выдохнуть. Вы отлично справились.' : 'Каждая маленькая галочка — шаг вперёд.'}</p></div>}
        <div className="list-footer"><span>{stats.active ? `Осталось задач: ${stats.active}` : 'В вашем темпе. Без лишней спешки.'}</span><span className="footer-dot" /></div>
      </section>
      <footer className="app-footer"><LockKeyhole size={13} /><span role={storageError ? 'alert' : undefined}>{storageError ? 'Не удалось сохранить задачи. Проверьте настройки браузера.' : 'Ваши задачи сохраняются в этом браузере.'}</span></footer>
    </main>
  </div>;
}