"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  ClipboardList,
  FolderTree,
  GraduationCap,
  Images,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircleQuestion,
  Package,
  Palette,
  Quote,
  Settings,
  ShoppingCart,
  Users,
  Wrench,
  X,
  ExternalLink,
  FileText,
  Award,
  Mail,
} from "lucide-react";
import { logoutAction } from "@/lib/auth-actions";
import { ADMIN_NAV } from "@/lib/admin-config";
import { BrandMark } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

const ICONS: Record<string, typeof LayoutDashboard> = {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Palette,
  FileText,
  Award,
  Mail,
  FolderTree,
  GraduationCap,
  MessageCircleQuestion,
  Wrench,
  ClipboardList,
  Images,
  Quote,
  Users,
  Inbox,
  Settings,
};

export function AdminShell({
  children,
  adminName,
  adminEmail,
}: {
  children: ReactNode;
  adminName: string;
  adminEmail: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const nav = (
    <nav className="mt-6 space-y-1">
      {ADMIN_NAV.map((item) => {
        const Icon = ICONS[item.icon] ?? LayoutDashboard;
        const active = item.href === "/control-room" ? pathname === item.href : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] transition-colors",
              active ? "bg-accent text-accent-contrast" : "text-muted hover:bg-surface-2 hover:text-ink",
            )}
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-canvas-deep">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col border-r border-line bg-surface/60 p-4 lg:flex">
        <Link href="/control-room" className="flex items-center gap-2.5 px-2 py-1">
          <BrandMark className="h-9 w-9" />
          <span>
            <span className="block font-display text-sm tracking-tight">Control room</span>
            <span className="block text-[10px] uppercase tracking-[0.16em] text-muted">Administration</span>
          </span>
        </Link>
        {nav}
        <div className="mt-auto space-y-2 border-t border-line pt-4">
          <Link href="/" target="_blank" className="flex items-center gap-2 rounded-xl px-3 py-2 text-[12px] text-muted hover:text-ink">
            <ExternalLink className="h-3.5 w-3.5" /> View live website
          </Link>
          <div className="rounded-xl border border-line bg-surface-2/60 p-3">
            <p className="truncate text-[12px] text-ink">{adminName}</p>
            <p className="truncate text-[10px] text-muted">{adminEmail}</p>
            <form action={logoutAction} className="mt-2">
              <button type="submit" className="flex items-center gap-1.5 text-[11px] text-muted transition-colors hover:text-danger">
                <LogOut className="h-3.5 w-3.5" /> Sign out
              </button>
            </form>
          </div>
        </div>
      </aside>

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-line bg-canvas-deep/80 px-4 py-3 backdrop-blur lg:hidden">
          <button type="button" onClick={() => setOpen(true)} aria-label="Open admin menu" className="grid h-9 w-9 place-items-center rounded-full border border-line">
            <Menu className="h-4 w-4" />
          </button>
          <span className="font-display text-sm">Control room</span>
          <form action={logoutAction}>
            <button type="submit" aria-label="Sign out" className="grid h-9 w-9 place-items-center rounded-full border border-line text-muted">
              <LogOut className="h-4 w-4" />
            </button>
          </form>
        </header>

        {open ? (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div className="absolute inset-0 bg-canvas-deep/80 backdrop-blur" onClick={() => setOpen(false)} />
            <div className="absolute inset-y-0 left-0 w-[270px] overflow-y-auto border-r border-line bg-surface p-4">
              <div className="flex items-center justify-between">
                <span className="font-display text-sm">Control room</span>
                <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="grid h-8 w-8 place-items-center rounded-full border border-line">
                  <X className="h-4 w-4" />
                </button>
              </div>
              {nav}
            </div>
          </div>
        ) : null}

        <main className="mx-auto w-full max-w-[1400px] p-4 md:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
