import { Link } from 'react-router';
import { Card } from '../../components/Card';
import { StatusChip } from '../../components/StatusChip';
import { trpc } from '../../lib/trpc';

const previewColumns = [
  {
    status: 'todo' as const,
    tasks: [
      { title: 'Rate limit login', meta: 'High · Jan 4' },
      { title: 'Email digests', meta: 'Normal · Jan 6' },
    ],
  },
  {
    status: 'in_progress' as const,
    tasks: [
      { title: 'Refresh token rotation', meta: 'Urgent · Dec 30' },
      { title: 'Board drag and drop', meta: 'High · Jan 2' },
    ],
  },
  {
    status: 'in_review' as const,
    tasks: [{ title: 'Role guards', meta: 'High · Dec 29' }],
  },
  {
    status: 'done' as const,
    tasks: [{ title: 'CI pipeline', meta: 'Normal · Dec 22' }],
  },
];

export function HomePage() {
  const healthQuery = trpc.health.ping.useQuery();

  return (
    <div>
      <section className="mx-auto max-w-6xl px-4 py-16 min-[700px]:px-6 min-[700px]:py-24">
        <h1 className="max-w-3xl text-[32px] leading-tight font-extrabold tracking-tight min-[700px]:text-[40px]">
          The project management tool your team can grow with
        </h1>
        <p className="mt-4 max-w-2xl text-[length:var(--text-section)] text-muted">
          Plan, track, and manage work in one workspace. Boards, lists, assignments, and comments
          stay in the same place from kickoff to done.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            to="/register"
            className="inline-flex min-h-[var(--touch-min)] items-center rounded-[var(--radius-control)] bg-accent px-5 font-semibold text-accent-foreground"
          >
            Get started
          </Link>
          <Link
            to="/login"
            className="inline-flex min-h-[var(--touch-min)] items-center rounded-[var(--radius-control)] border border-border bg-surface px-5 font-semibold text-foreground hover:bg-accent-soft"
          >
            Log in
          </Link>
        </div>
      </section>

      <section
        className="mx-auto max-w-6xl px-4 pb-16 min-[700px]:px-6"
        aria-label="Product preview"
      >
        <Card className="overflow-hidden p-0">
          <div className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-3">
            <StatusChip status="todo" />
            <StatusChip status="in_progress" />
            <StatusChip status="in_review" />
            <StatusChip status="done" />
          </div>
          <div className="grid gap-3 p-4 min-[700px]:grid-cols-2 min-[1100px]:grid-cols-4">
            {previewColumns.map((column) => (
              <div
                key={column.status}
                className="rounded-[var(--radius-card)] border border-border bg-background p-3"
              >
                <StatusChip status={column.status} />
                <div className="mt-3 flex flex-col gap-2">
                  {column.tasks.map((task) => (
                    <div
                      key={task.title}
                      className="rounded-[var(--radius-card)] border border-border bg-surface p-3"
                    >
                      <p className="font-semibold">{task.title}</p>
                      <p className="mt-2 text-[length:var(--text-chip)] text-muted">{task.meta}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </section>

      <footer className="border-t border-border px-4 py-6 text-[length:var(--text-chip)] text-muted min-[700px]:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
          <p>Workgrid</p>
          <p>
            API status: {healthQuery.isLoading && 'Checking...'}
            {healthQuery.isError && 'Unavailable'}
            {healthQuery.data?.status === 'ok' && 'OK'}
          </p>
        </div>
      </footer>
    </div>
  );
}
