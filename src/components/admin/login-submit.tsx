"use client";

import { useFormStatus } from "react-dom";
import { Loader2, LogIn } from "lucide-react";

export function LoginSubmit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn btn-primary w-full">
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
      {pending ? "Verifying…" : "Sign in"}
    </button>
  );
}
