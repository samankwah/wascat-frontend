import type { Metadata } from "next";
import { AdminNav } from "@/components/admin/nav";
import { ScrollToTop } from "@/components/scroll-to-top";
import { listDataRequests } from "@/lib/admin/data";
import { PERMISSIONS, can, getSession } from "@/lib/admin/session";

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s · WASCAT dashboard" },
  // The dashboard has nothing to offer a crawler and should not appear in
  // search results.
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Read once here and pass down, rather than each page asking. The session
  // check that actually *decides* lives in the pages and in the API; this is
  // for rendering the shell.
  const user = await getSession();

  // The sign-in page renders inside this layout too, and has no user. Giving
  // it the bare shell keeps the route tree simple and avoids a second layout
  // whose only job is to not show navigation.
  if (!user) return <>{children}</>;

  // A failed count must not take the dashboard down with it.
  const pending = can(user, PERMISSIONS.requestReview)
    ? await listDataRequests("PENDING").then((result) => result.pending).catch(() => 0)
    : 0;

  return (
    <div className="admin-shell min-h-screen bg-paper">
      {/* `items-start` keeps the sidebar from being stretched to the height of
          the content: a stretched flex child has no room to move, which is
          what stops `position: sticky` from doing anything. */}
      <div className="flex w-full flex-col items-start lg:flex-row">
        <AdminNav user={user} counts={{ "/admin/requests": pending }} />
        <div className="w-full min-w-0 flex-1 px-5 py-7 sm:px-7 lg:px-10 lg:py-10">
          <div className="mx-auto max-w-[88rem]">{children}</div>
        </div>
      </div>
      <ScrollToTop />
    </div>
  );
}
