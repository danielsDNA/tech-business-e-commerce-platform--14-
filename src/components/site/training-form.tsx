"use client";

import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { CtaButton } from "@/components/ui/cta-button";

type Course = { id: string; title: string };

export function TrainingForm({ courses, defaultCourseId = "" }: { courses: Course[]; defaultCourseId?: string }) {
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const response = await fetch("/api/training-registration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const payload = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !payload.ok) {
        setError(payload.error || "Something went wrong. Please try again.");
        return;
      }
      form.reset();
      setDone(true);
    } catch {
      setError("Network error. Please try again or WhatsApp us.");
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return (
      <div className="card flex flex-col items-center gap-3 p-8 text-center">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-success/15 text-success"><CheckCircle2 className="h-6 w-6" /></span>
        <h3 className="font-display text-xl">Seat request received</h3>
        <p className="max-w-sm text-sm text-muted">We will contact you with the timetable and payment details. Keep an eye on WhatsApp.</p>
        <button type="button" className="btn btn-outline btn-sm mt-2" onClick={() => setDone(false)}>Register someone else</button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2">
      <div>
        <label className="label" htmlFor="courseId">Course</label>
        <select id="courseId" name="courseId" defaultValue={defaultCourseId} className="select">
          <option value="">Not sure yet</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>{course.title}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="mode">Preferred mode</label>
        <select id="mode" name="mode" className="select">
          <option value="online">Online</option>
          <option value="physical">Physical</option>
          <option value="hybrid">Hybrid</option>
        </select>
      </div>
      <div>
        <label className="label" htmlFor="name">Full name</label>
        <input id="name" name="name" required minLength={2} className="input" autoComplete="name" />
      </div>
      <div>
        <label className="label" htmlFor="phone">Phone / WhatsApp</label>
        <input id="phone" name="phone" required minLength={7} className="input" placeholder="+256 7xx xxx xxx" autoComplete="tel" />
      </div>
      <div className="md:col-span-2">
        <label className="label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" className="input" autoComplete="email" />
      </div>
      <div className="md:col-span-2">
        <label className="label" htmlFor="message">Anything we should know?</label>
        <textarea id="message" name="message" className="textarea" placeholder="Your current level, preferred days, or a question about the course." />
      </div>
      {error ? <p className="md:col-span-2 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-xs text-danger">{error}</p> : null}
      <div className="md:col-span-2">
        <CtaButton type="submit" disabled={pending}>{pending ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending</> : "Reserve my seat"}</CtaButton>
        <p className="mt-2 text-[11px] text-muted">Limited seats per intake. Registration is confirmed after payment.</p>
      </div>
    </form>
  );
}
