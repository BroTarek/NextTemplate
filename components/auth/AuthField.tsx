import type { ComponentProps } from "react";

/**
 * Label + input + error message wired for accessibility (aria-invalid,
 * aria-describedby). Shared by the login, register, forgot and reset forms.
 */
export function AuthField({
  name,
  label,
  error,
  hint,
  ...input
}: ComponentProps<"input"> & { name: string; label: string; error?: string | undefined; hint?: string | undefined }) {
  const errorId = `${name}-error`;
  const hintId = `${name}-hint`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className="space-y-1">
      <label htmlFor={name} className="text-sm font-medium">{label}</label>
      <input
        id={name}
        name={name}
        aria-invalid={!!error}
        aria-describedby={describedBy}
        className="w-full rounded-md border border-input bg-background px-3 py-2 aria-invalid:border-destructive"
        {...input}
      />
      {hint && <p id={hintId} className="text-xs text-muted-foreground">{hint}</p>}
      {error && <p id={errorId} className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

export function FormMessage({ state }: { state: { error?: string | undefined; success?: string | undefined } | null }) {
  if (state?.error) return <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{state.error}</p>;
  if (state?.success) return <p role="status" className="rounded-md bg-success/10 p-3 text-sm">{state.success}</p>;
  return null;
}
