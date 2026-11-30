import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-3 px-2" aria-label="TrackFlow People & Talent, inicio">
      <span className="grid h-11 w-11 place-items-center rounded-xl border-2 border-ink bg-gold font-display text-sm font-bold shadow-[4px_4px_0_var(--color-teal)]">
        TF
      </span>
      <span className="font-display text-lg font-bold tracking-wide">
        TRACK<span className="text-coral">FLOW</span>
        <span className="ml-1 text-xs font-semibold text-ink/50">P&amp;T</span>
      </span>
    </Link>
  );
}
