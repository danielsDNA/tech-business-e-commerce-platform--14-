import type { ReactNode } from "react";

/** Dashboard style loading state: sidebar + header + content blocks. */
export default function Loading() {
  return (
    <div className="shell py-10">
      <div className="dash-skeleton">
        <div className="flex flex-wrap items-center gap-3">
          <div className="sk-block h-9 w-9 rounded-full" />
          <div className="sk-line w-40" />
          <div className="sk-block ml-auto h-8 w-24" />
        </div>
        <div className="grid gap-4 lg:grid-cols-[1.4fr_0.6fr]">
          <div className="space-y-3">
            <div className="sk-block h-28 w-full" />
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sk-block h-40 w-full" />
              <div className="sk-block h-40 w-full" />
              <div className="sk-block h-40 w-full" />
              <div className="sk-block h-40 w-full" />
            </div>
          </div>
          <div className="space-y-3">
            <div className="sk-block h-24 w-full" />
            <div className="sk-block h-24 w-full" />
            <div className="sk-block h-24 w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
