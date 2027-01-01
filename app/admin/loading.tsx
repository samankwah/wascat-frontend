import { Panel, PanelHeader } from "@/components/admin/ui";
import { Skeleton, SkeletonPage } from "@/components/skeleton";

function StatSkeleton() {
  return (
    <Panel as="div" className="p-5">
      <div className="flex items-start justify-between gap-3">
        <Skeleton className="h-3.5 w-20" />
        <Skeleton className="size-9 rounded-lg" />
      </div>
      <Skeleton className="mt-2 h-8 w-20" />
      <Skeleton className="mt-2.5 h-2.5 w-28" />
    </Panel>
  );
}

export default function AdminOverviewLoading() {
  return (
    <SkeletonPage className="grid gap-7">
      <header>
        <Skeleton className="h-2.5 w-36" />
        <Skeleton className="mt-2 h-9 w-72" />
        <div className="mt-3 grid max-w-2xl gap-2">
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-2/3" />
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => <StatSkeleton key={index} />)}
      </div>

      <div className="grid gap-7 xl:grid-cols-2">
        <Panel>
          <PanelHeader title={<Skeleton className="h-4 w-36" />} description={<Skeleton className="h-3 w-56" />} />
          <div className="grid gap-5 px-5 py-5">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index}>
                <div className="flex justify-between gap-4">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-3 w-36" />
                </div>
                <Skeleton className="mt-2 h-2 w-full rounded-full" />
              </div>
            ))}
          </div>
        </Panel>

        <Panel>
          <PanelHeader title={<Skeleton className="h-4 w-32" />} actions={<Skeleton className="h-3 w-16" />} />
          <ul className="divide-y divide-line">
            {Array.from({ length: 4 }, (_, index) => (
              <li key={index} className="px-5 py-3">
                <Skeleton className="h-3 w-40" />
                <Skeleton className="mt-2 h-2.5 w-56" />
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </SkeletonPage>
  );
}
