"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { TOPICS, contactSchema, toFieldErrors, type FieldErrors } from "./contactSchema";

type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success" }
  | { kind: "error"; message: string };

const inputClass =
  "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 " +
  "focus:outline-none focus:ring-2 focus:ring-blue-500 aria-[invalid=true]:border-red-600 " +
  "dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100";

export function ContactForm() {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const inFlight = useRef(false); // blocks double submit even before React re-renders
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const fieldId = (name: string) => `${id}-${name}`;
  const errorId = (name: keyof FieldErrors) => `${id}-${name}-error`;

  function focusFirstInvalid(fieldErrors: FieldErrors) {
    const first = Object.keys(fieldErrors)[0];
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const input = {
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      topic: String(data.get("topic") ?? ""),
      message: String(data.get("message") ?? ""),
      consent: data.get("consent") === "on",
    };

    const parsed = contactSchema.safeParse(input);
    if (!parsed.success) {
      const fieldErrors = toFieldErrors(parsed.error);
      setErrors(fieldErrors);
      setStatus({ kind: "idle" });
      focusFirstInvalid(fieldErrors);
      return;
    }

    setErrors({});
    setStatus({ kind: "submitting" });
    inFlight.current = true;
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      if (res.status === 422) {
        const body = (await res.json()) as { errors?: FieldErrors };
        const fieldErrors = body.errors ?? {};
        setErrors(fieldErrors);
        setStatus({ kind: "idle" });
        focusFirstInvalid(fieldErrors);
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      form.reset();
      setStatus({ kind: "success" });
    } catch {
      // Keep what the user typed; just tell them it failed.
      setStatus({ kind: "error", message: "Something went wrong. Please try again." });
    } finally {
      inFlight.current = false;
    }
  }

  const describedBy = (name: keyof FieldErrors) => (errors[name] ? errorId(name) : undefined);
  const fieldError = (name: keyof FieldErrors) =>
    errors[name] ? (
      <p id={errorId(name)} className="mt-1 text-sm text-red-600 dark:text-red-400">
        {errors[name]}
      </p>
    ) : null;

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
      <div>
        <label htmlFor={fieldId("name")} className="mb-1 block font-medium">
          Name
        </label>
        <input
          id={fieldId("name")}
          name="name"
          autoComplete="name"
          className={inputClass}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={describedBy("name")}
        />
        {fieldError("name")}
      </div>

      <div>
        <label htmlFor={fieldId("email")} className="mb-1 block font-medium">
          Email
        </label>
        <input
          id={fieldId("email")}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          className={inputClass}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={describedBy("email")}
        />
        {fieldError("email")}
      </div>

      <div>
        <label htmlFor={fieldId("topic")} className="mb-1 block font-medium">
          Topic
        </label>
        <select
          id={fieldId("topic")}
          name="topic"
          defaultValue=""
          className={inputClass}
          aria-invalid={Boolean(errors.topic)}
          aria-describedby={describedBy("topic")}
        >
          <option value="" disabled>
            Choose a topic
          </option>
          {TOPICS.map((t) => (
            <option key={t} value={t}>
              {t[0]?.toUpperCase() + t.slice(1)}
            </option>
          ))}
        </select>
        {fieldError("topic")}
      </div>

      <div>
        <label htmlFor={fieldId("message")} className="mb-1 block font-medium">
          Message
        </label>
        <textarea
          id={fieldId("message")}
          name="message"
          rows={5}
          className={inputClass}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={describedBy("message")}
        />
        {fieldError("message")}
      </div>

      <div>
        <label className="flex items-center gap-2">
          <input
            name="consent"
            type="checkbox"
            className="h-4 w-4"
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={describedBy("consent")}
          />
          I agree to be contacted about this message
        </label>
        {fieldError("consent")}
      </div>

      <button
        type="submit"
        disabled={status.kind === "submitting"}
        className="rounded-md bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
      >
        {status.kind === "submitting" ? "Sending…" : "Send message"}
      </button>

      <div aria-live="polite">
        {status.kind === "success" && (
          <p role="status" className="text-green-700 dark:text-green-400">
            Thanks! Your message has been sent.
          </p>
        )}
        {status.kind === "error" && (
          <p role="alert" className="text-red-600 dark:text-red-400">
            {status.message}
          </p>
        )}
      </div>
    </form>
  );
}
