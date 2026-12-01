import { cn } from "@/lib/utils";

/**
 * Official DanielsMrP lockup: red ring, layered "D" monogram and navy/blue
 * wordmark. The descriptor sits flush with the wordmark so both lines share the
 * same width. Names come from the admin brand settings.
 */
export function BrandLogo({
  className,
  showWordmark = true,
  showDescriptor = false,
  size = "md",
  name = "DanielsMrP",
  descriptor = "Tech-Knowledge",
  framed = true,
}: {
  className?: string;
  showWordmark?: boolean;
  showDescriptor?: boolean;
  size?: "sm" | "md" | "lg";
  name?: string;
  descriptor?: string;
  /** Draw hairlines either side of the descriptor. Off for the footer. */
  framed?: boolean;
}) {
  const markSize = size === "lg" ? "h-14 w-14" : size === "sm" ? "h-7 w-7" : "h-10 w-10";
  // Split "DanielsMrP" so the product suffix keeps the accent colour.
  const splitIndex = name.toLowerCase().lastIndexOf("mrp");
  const head = splitIndex > 0 ? name.slice(0, splitIndex) : name;
  const tail = splitIndex > 0 ? name.slice(splitIndex) : "";

  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <BrandMark className={markSize} />
      {showWordmark ? (
        <span className="inline-flex flex-col leading-none">
          <span
            className={cn(
              "block whitespace-nowrap font-display font-extrabold tracking-[-0.045em]",
              size === "lg" ? "text-2xl" : size === "sm" ? "text-[13px]" : "text-[17px]",
            )}
          >
            <span className="text-ink">{head}</span>
            <span className="text-accent">{tail}</span>
          </span>
          {/* Framed: hairlines either side so the descriptor spans the wordmark.
              Unframed (footer): plain descriptor, no dash decoration. */}
          {framed ? (
            <span
              className={cn(
                "mt-1 flex w-full items-center gap-1.5 text-muted",
                size === "lg" ? "text-[9px]" : "text-[7.5px]",
              )}
            >
              <span className="h-px flex-1 bg-current opacity-45" aria-hidden="true" />
              <span className="whitespace-nowrap uppercase tracking-[0.14em]">{descriptor}</span>
              <span className="h-px flex-1 bg-current opacity-45" aria-hidden="true" />
              <span className="h-1 w-1 shrink-0 rounded-full bg-brand-cyan" aria-hidden="true" />
            </span>
          ) : (
            <span
              className={cn(
                "mt-1 block font-medium uppercase text-muted",
                size === "lg" ? "text-[10px]" : "text-[8px]",
                size === "lg" ? "tracking-[0.24em]" : "tracking-[0.2em]",
              )}
            >
              {descriptor}
            </span>
          )}
          {showDescriptor ? (
            <span className="mt-1.5 block text-[10px] uppercase tracking-[0.16em] text-muted">
              Networking · Security · Software
            </span>
          ) : null}
        </span>
      ) : null}
    </span>
  );
}

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={cn("shrink-0", className)} role="img" aria-label="DanielsMrP monogram">
      <defs>
        <linearGradient id="dmp-cyan" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#34C6F4" />
          <stop offset="1" stopColor="#0FA8E0" />
        </linearGradient>
        <linearGradient id="dmp-blue" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0B4BC8" />
          <stop offset="1" stopColor="#1268E8" />
        </linearGradient>
      </defs>
      <circle cx="100" cy="100" r="88" fill="none" stroke="#E5242A" strokeWidth="11" />
      <path d="M62 44h26c34 0 56 22 56 56s-22 56-56 56H62V44Z" fill="#0A1A3C" />
      <path d="M78 58h24c26 0 44 17 44 42s-18 42-44 42H78V58Z" fill="url(#dmp-blue)" />
      <path d="M96 70h20c19 0 32 12 32 30s-13 30-32 30H96V70Z" fill="url(#dmp-cyan)" />
      <rect x="56" y="120" width="86" height="4" rx="2" fill="#DCE7F7" opacity="0.85" />
    </svg>
  );
}
