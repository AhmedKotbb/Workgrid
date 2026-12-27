import { trpc } from '../../lib/trpc';

export function HomePage() {
  const healthQuery = trpc.health.ping.useQuery();

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-semibold">Workgrid is ready</h1>
      <p className="mt-2 text-slate-600">The web app is connected to the API through tRPC.</p>
      <p className="mt-4 text-sm">
        API status:{' '}
        <span className="font-medium">
          {healthQuery.isLoading && 'Checking...'}
          {healthQuery.isError && 'Unavailable'}
          {healthQuery.data?.status === 'ok' && 'OK'}
        </span>
      </p>
    </section>
  );
}
