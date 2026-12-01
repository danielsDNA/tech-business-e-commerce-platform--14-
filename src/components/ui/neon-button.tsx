/**
 * From Uiverse.io by Cornerstone-04 - https://uiverse.io/Cornerstone-04/helpless-cheetah-32
 * MIT License, Copyright (c) Cornerstone-04 (Cornerstone Ephraim)
 *
 * Adapted to React for the "Start a project" call to action. Identical bracket
 * and glow behaviour; sizes are responsive and the neon colour is a token so it
 * stays legible in the light theme.
 */
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function NeonButton({
  children,
  href,
  type = "button",
  className,
  size = "md",
  onClick,
  disabled,
  ariaLabel,
}: {
  children: ReactNode;
  href?: string;
  type?: "button" | "submit";
  className?: string;
  size?: "md" | "sm";
  onClick?: () => void;
  disabled?: boolean;
  ariaLabel?: string;
}) {
  const classes = cn("uv-neon", size === "sm" && "uv-neon--sm", className);
  const label = <span className="uv-neon__label">{children}</span>;

  if (href) {
    return (
      <Link href={href} className={classes} aria-label={ariaLabel}>
        {label}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} onClick={onClick} disabled={disabled} aria-label={ariaLabel}>
      {label}
    </button>
  );
}
