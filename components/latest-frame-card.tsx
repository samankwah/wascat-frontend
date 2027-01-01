import Image from "next/image";
import Link from "next/link";
import { Clock } from "lucide-react";
import { frameLabel } from "@/lib/format";
import type { ImageRecord } from "@/lib/types";

const TIME = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC" });
const DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/**
 * One recent frame, for the "latest" row on the home page.
 *
 * The layout is fixed - the cloud type as the heading, which frame this is,
 * then the date - so a row of cards lines up whatever each record holds. The
 * station and its coordinates are deliberately left off the home page. Time is
 * shown only when the archive actually has it; until then the row says so,
 * rather than being filled with a plausible-looking clock time.
 */
export function LatestFrameCard({
  image,
  cloudType,
  priority = false,
}: {
  image: ImageRecord;
  cloudType?: string;
  priority?: boolean;
}) {
  const captured = image.capturedAt ? new Date(image.capturedAt) : undefined;
  const heading = cloudType ?? frameLabel(image);

  return (
    <article className="group h-full overflow-hidden rounded-xl border border-line bg-white shadow-[0_8px_24px_rgba(16,47,65,.07)] transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-1 hover:border-on-dark hover:shadow-[0_14px_34px_rgba(16,47,65,.13)] focus-within:-translate-y-1 focus-within:shadow-[0_14px_34px_rgba(16,47,65,.13)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <Link href={`/images/${image.id}`} className="flex h-full flex-col">
        <div className="image-zoom relative aspect-square bg-ink-abyss">
          <Image src={image.image} alt={image.alt} fill sizes="(max-width: 1024px) 50vw, 25vw" className="object-cover" priority={priority} />
        </div>
        <div className="flex flex-1 flex-col gap-1.5 p-3 sm:p-4">
          <h3 className="text-sm font-bold leading-snug text-ink sm:text-base">{heading}</h3>
          {cloudType ? (
            <p className="-mt-1 font-mono text-[.62rem] uppercase tracking-wider text-muted-dim sm:text-[.66rem]">
              {frameLabel(image)}
            </p>
          ) : null}
          <p className={`flex items-center gap-1.5 font-mono text-[.73rem] sm:text-xs ${captured ? "text-muted" : "text-muted-soft"}`}>
            <Clock size={13} className="shrink-0" aria-hidden />
            {captured ? `${DATE.format(captured)} · ${TIME.format(captured)} UTC` : "Time not recorded"}
          </p>
        </div>
      </Link>
    </article>
  );
}
