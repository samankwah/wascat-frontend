import Link from "next/link";
import { ArrowRight, ClipboardList, CloudOff, Images, Inbox, Layers3, MapPinOff } from "lucide-react";
import { Badge, EmptyState, Panel, PanelHeader } from "@/components/admin/ui";
import { listAudit, listCollections, listDataRequests } from "@/lib/admin/data";
import { PERMISSIONS, can, requireSession } from "@/lib/admin/session";
import { auditActionLabel, auditEntityLabel, auditFieldLabel } from "@/lib/admin/audit-labels";
import { getArchiveStats } from "@/lib/api-client";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Overview" };

export default async function AdminOverview({
  searchParams,
}: {
  searchParams: Promise<{ denied?: string }>;
}) {
  const [user, { denied }] = await Promise.all([requireSession("/admin"), searchParams]);

  const [stats, collections, recent, waiting] = await Promise.all([
    getArchiveStats(),
    can(user, PERMISSIONS.catalogRead) ? listCollections() : Promise.resolve([]),
    can(user, PERMISSIONS.auditRead) ? listAudit({ limit: 6 }) : Promise.resolve([]),
    can(user, PERMISSIONS.requestReview)
      ? listDataRequests("PENDING").then((result) => result.pending).catch(() => 0)
      : Promise.resolve(0),
  ]);

  // The point of the dashboard, stated as a number: how much of the archive
  // still has no site, no licence, no instrument.
  const missingProvenance = collections.filter((collection) => !collection.locationName);
  const missingLicence = collections.filter((collection) => !collection.license);

  return (
    <div className="grid gap-7">
      <header>
        <p className="eyebrow text-sky">Archive dashboard</p>
        <h1 className="display mt-2 text-3xl leading-tight sm:text-4xl">
          {user.fullName ? `Welcome, ${user.fullName.split(" ")[0]}` : "Overview"}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          The state of the archive, and what still needs attention. Changes you publish here
          appear on the public site.
        </p>
      </header>

      {denied ? (
        <p
          role="alert"
          className="rounded-xl border border-danger/40 bg-white px-4 py-3 text-sm leading-6 text-danger"
        >
          That page needs the <code className="font-mono">{denied}</code> permission, which
          your account does not have.
        </p>
      ) : null}

      {/* Work that waits on a person comes before the archive's numbers. */}
      {waiting > 0 ? (
        <Link
          href="/admin/requests"
          className="group flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky/30 bg-sky-pale px-5 py-4 transition-colors hover:border-sky"
        >
          <span className="flex items-center gap-3">
            <Inbox size={18} className="text-sky" aria-hidden="true" />
            <span className="text-sm font-bold text-sky-dark">
              {waiting === 1 ? "1 data request is" : `${waiting} data requests are`} waiting for review
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-sky">
            Review
            <ArrowRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
          </span>
        </Link>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          icon={<Images size={18} />}
          label="Frames"
          value={stats.total.toLocaleString()}
          note={`${stats.collections} sequences`}
        />
        <Stat
          icon={<Layers3 size={18} />}
          label="Segmented"
          value={stats.segmented.toLocaleString()}
          note={`${percent(stats.segmented, stats.total)}% have a cloud mask`}
        />
        <Stat
          icon={<CloudOff size={18} />}
          label="Unsegmented"
          value={stats.unsegmented.toLocaleString()}
          note="no cloud cover measured yet"
        />
        <Stat
          icon={<MapPinOff size={18} />}
          label="Without a site"
          value={missingProvenance.length.toLocaleString()}
          note={`of ${collections.length} sequences`}
          tone={missingProvenance.length > 0 ? "attention" : "calm"}
        />
      </div>

      {can(user, PERMISSIONS.catalogWrite) && missingProvenance.length > 0 ? (
        <Panel>
          <PanelHeader
            title="Sequences with no provenance"
            description="These have no site, so the archive shows them as capture sequences rather than places. Supplying one changes the public page immediately."
          />
          <ul className="divide-y divide-line">
            {missingProvenance.slice(0, 6).map((collection) => (
              <li key={collection.slug}>
                <Link
                  href={`/admin/collections/${collection.slug}`}
                  className="flex items-center justify-between gap-4 px-5 py-3 text-sm hover:bg-paper"
                >
                  <span>
                    <span className="font-mono text-[.85rem]">{collection.slug}</span>
                    <span className="ml-3 text-muted">
                      {collection.images.toLocaleString()} frames
                    </span>
                  </span>
                  <span className="flex items-center gap-3">
                    {!collection.license ? <Badge tone="draft">no licence</Badge> : null}
                    <ArrowRight size={15} className="text-muted" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {missingProvenance.length > 6 ? (
            <p className="border-t border-line px-5 py-3 text-xs text-muted">
              and {missingProvenance.length - 6} more
            </p>
          ) : null}
        </Panel>
      ) : null}

      <div className="grid gap-7 xl:grid-cols-2">
        <Panel>
          <PanelHeader
            title="Archive completeness"
            description="How much of the archive has each detail filled in."
          />
          <ul className="grid gap-5 px-5 py-5">
            <Completeness label="Cloud masks" done={stats.segmented} total={stats.total} unit="frames" />
            {can(user, PERMISSIONS.catalogRead) ? (
              <>
                <Completeness
                  label="Sites"
                  done={collections.length - missingProvenance.length}
                  total={collections.length}
                  unit="sequences"
                />
                <Completeness
                  label="Licences"
                  done={collections.length - missingLicence.length}
                  total={collections.length}
                  unit="sequences"
                />
              </>
            ) : null}
            <li className="flex items-baseline justify-between gap-4 text-sm">
              <span className="font-semibold">Capture times</span>
              <span className="text-xs text-muted">{stats.hasTimestamps ? "Recorded" : "None recorded yet"}</span>
            </li>
          </ul>
        </Panel>

        {can(user, PERMISSIONS.auditRead) ? (
          <Panel>
            <PanelHeader
              title="Recent changes"
              actions={
                <Link href="/admin/audit" className="text-xs font-bold text-sky hover:underline">
                  Full log
                </Link>
              }
            />
            {recent.length === 0 ? (
              <EmptyState
                icon={<ClipboardList size={20} />}
                title="Nothing changed yet"
                description="Every edit made here will be recorded, with what it changed and who made it."
              />
            ) : (
              <ul className="divide-y divide-line">
                {recent.map((entry) => {
                  const entity = auditEntityLabel(entry.entityId);
                  return (
                    <li key={entry.id} className="px-5 py-3.5 text-sm">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <p className="font-semibold">
                          {auditActionLabel(entry.action)}
                          {entity ? <span className="ml-2 font-mono text-[.8rem] font-normal text-muted">{entity}</span> : null}
                        </p>
                        <time dateTime={entry.createdAt} className="text-xs text-muted">
                          {formatDate(entry.createdAt, true)}
                        </time>
                      </div>
                      <p className="mt-1 break-words text-xs text-muted">
                        {entry.actor.email ?? "System"}
                        {entry.changed.length > 0 ? ` changed ${entry.changed.map(auditFieldLabel).join(", ")}` : ""}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>
        ) : null}
      </div>
    </div>
  );
}

/** A whole percentage that only reads 100 when nothing is left to do. */
function percent(done: number, total: number) {
  return total > 0 ? Math.floor((done / total) * 100) : 0;
}

function Completeness({
  label,
  done,
  total,
  unit,
}: {
  label: string;
  done: number;
  total: number;
  unit: string;
}) {
  const share = percent(done, total);
  return (
    <li>
      <div className="flex items-baseline justify-between gap-4 text-sm">
        <span className="font-semibold">{label}</span>
        <span className="tabular text-xs text-muted">
          {done.toLocaleString()} of {total.toLocaleString()} {unit} · {share}%
        </span>
      </div>
      {/* Decorative: the line above already says the same thing in words. */}
      <div aria-hidden="true" className="mt-2 h-2 overflow-hidden rounded-full bg-line-soft">
        <div className="h-full rounded-full bg-sky" style={{ width: `${share}%` }} />
      </div>
    </li>
  );
}

function Stat({
  icon,
  label,
  value,
  note,
  tone = "calm",
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  note: string;
  tone?: "calm" | "attention";
}) {
  return (
    <Panel as="div" className="p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-semibold text-muted">{label}</p>
        <span
          aria-hidden="true"
          className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${
            tone === "attention" ? "bg-sky text-white" : "bg-sky-pale text-sky"
          }`}
        >
          {icon}
        </span>
      </div>
      <p className="tabular mt-2 text-3xl font-bold leading-none tracking-tight">{value}</p>
      <p className="mt-2.5 text-xs leading-5 text-muted">{note}</p>
    </Panel>
  );
}
