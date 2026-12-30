import { Link } from 'react-router';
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
      <section className="mx-auto max-w-5xl px-4 py-20 min-[700px]:px-6 min-[700px]:py-28">
        <h1 className="max-w-3xl text-[40px] leading-[1.05] font-semibold tracking-tight min-[700px]:text-[56px]">
          The project management tool your team can grow with
        </h1>
        <p className="mt-5 max-w-xl text-[17px] leading-7 text-muted">
          Plan, track, and manage work in one workspace. Boards, lists, assignments, and comments
          stay in the same place from kickoff to done.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            to="/register"
            className="inline-flex h-9 items-center rounded-full bg-foreground px-4 text-[13px] font-medium text-background"
          >
            Get started
          </Link>
          <Link
            to="/login"
            className="inline-flex h-9 items-center rounded-full border border-border-strong bg-raised px-4 text-[13px] font-medium text-foreground hover:bg-hover"
          >
            Log in
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-16 min-[700px]:px-6" aria-label="Product preview">
        <div className="overflow-hidden rounded-[12px] border border-border bg-sidebar">
          <div className="flex h-10 items-center gap-3 border-b border-border px-3">
            <span className="size-2 rounded-full bg-accent" />
            <span className="text-[13px] font-medium">Workgrid</span>
            <span className="text-[12px] text-faint">Home</span>
          </div>
          <div className="grid gap-2 p-3 min-[700px]:grid-cols-2 min-[1100px]:grid-cols-4">
            {previewColumns.map((column) => (
              <div key={column.status} className="rounded-[8px] bg-background p-2">
                <StatusChip status={column.status} />
                <div className="mt-2 flex flex-col gap-1.5">
                  {column.tasks.map((task) => (
                    <div key={task.title} className="rounded-[8px] border border-border bg-raised p-2.5">
                      <p className="text-[13px] font-medium">{task.title}</p>
                      <p className="mt-1 text-[12px] text-muted">{task.meta}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-border px-4 py-6 text-[12px] text-muted min-[700px]:px-6">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2">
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
