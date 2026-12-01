import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Primary call to action: sharp corners, red fill, animated sweeping border and
 * light sweep on hover (matches the animated card edges used on the site).
 */
export function CtaButton({
  children,
  href,
  type = "button",
  size = "md",
  className,
  disabled,
  onClick,
  trailing,
  ariaLabel,
  tone = "red",
}: {
  children: ReactNode;
  href?: string;
  type?: "button" | "submit";
  size?: "md" | "sm";
  className?: string;
  disabled?: boolean;
  onClick?: () => void;
  trailing?: ReactNode;
  ariaLabel?: string;
  tone?: "red" | "blue";
}) {
  const classes = cn("cta-red", tone === "blue" && "cta-blue", size === "sm" && "cta-red--sm", className);
  const inner = (
    <>
      {children}
      {trailing}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={classes} aria-label={ariaLabel}>
        {inner}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} disabled={disabled} onClick={onClick} aria-label={ariaLabel}>
      {inner}
    </button>
  );
}
