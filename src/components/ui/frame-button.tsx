/**
 * From Uiverse.io by adamgiebl - https://uiverse.io/adamgiebl/curly-wombat-58
 * MIT License, Copyright (c) adamgiebl (Adam Giebl)
 *
 * Adapted to React: the outer element is a link or button, class names are
 * namespaced with `uv-` and the colours read from the site's design tokens so
 * the same element works in dark and light themes.
 */
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type CommonProps = {
  children: ReactNode;
  className?: string;
  size?: "md" | "sm";
  trailing?: ReactNode;
};

export function FrameButton({
  children,
  className,
  size = "md",
  trailing,
  href,
  type = "button",
  disabled,
  onClick,
  ariaLabel,
}: CommonProps & {
  href?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
}) {
  const classes = cn("uv-frame", size === "sm" && "uv-frame--sm", className);
  const inner = (
    <>
      <span className="uv-frame__border" aria-hidden="true" />
      <span className="relative z-10 inline-flex items-center gap-2">
        {children}
        {trailing}
      </span>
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
