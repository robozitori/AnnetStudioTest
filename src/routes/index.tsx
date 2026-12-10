import { createFileRoute } from "@tanstack/react-router";
import { TaskWorkspace } from "@/components/task-workspace";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: 'Мои задачи — список задач' },
    { name: 'description', content: 'Удобный список задач для организации дел, отслеживания прогресса и управления повседневными задачами.' },
    { name: 'theme-color', content: '#3f795c' },
    { property: 'og:title', content: 'Мои задачи — список задач' },
    { property: 'og:description', content: 'Удобный список задач для организации дел, отслеживания прогресса и управления повседневными задачами.' },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: 'Мои задачи' },
    { name: 'twitter:card', content: 'summary' },
    { name: 'twitter:title', content: 'Мои задачи — список задач' },
    { name: 'twitter:description', content: 'Удобный список задач для организации дел, отслеживания прогресса и управления повседневными задачами.' },
  ] }),
  component: Index,
});

function Index() {
  return <TaskWorkspace />;
}
