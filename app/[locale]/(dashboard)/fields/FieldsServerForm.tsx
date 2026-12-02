"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { applyServerErrors } from "@/lib/forms/server-errors";
import { toast } from "@/components/ui/toast";
import { announce } from "@/components/a11y/LiveAnnouncer";
import { createFieldAction } from "./actions";
import { createFieldSchema } from "./schema";

/** Server-action mutation with react-hook-form + server error mapping. */
export function FieldsServerForm() {
  const t = useTranslations("Fields");
  const [isPending, startTransition] = useTransition();
  const { register, handleSubmit, setError, reset, formState } = useForm({
    resolver: zodResolver(createFieldSchema),
    defaultValues: { name: "" },
  });

  const onSubmit = handleSubmit((values) =>
    startTransition(async () => {
      const result = await createFieldAction(values);
      if (result.ok) {
        reset();
        toast.success(t("created", { name: result.field.name }));
        announce(t("created", { name: result.field.name }));
      } else {
        applyServerErrors(setError, result.errors, { knownFields: ["name"] });
        if (result.message && !result.errors) setError("root.serverError", { message: result.message });
      }
    }),
  );

  const error = formState.errors.name?.message ?? formState.errors.root?.serverError?.message;
  return (
    <form onSubmit={onSubmit} noValidate className="flex items-start gap-2">
      <div className="flex-1">
        <label htmlFor="new-field" className="sr-only">{t("name")}</label>
        <input
          id="new-field"
          placeholder={t("name")}
          aria-invalid={!!error}
          aria-describedby={error ? "new-field-error" : undefined}
          className="w-full rounded-md border border-input bg-background px-3 py-2"
          {...register("name")}
        />
        {error && <p id="new-field-error" className="mt-1 text-sm text-destructive">{error}</p>}
      </div>
      <button type="submit" disabled={isPending} className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50">
        {t("create")}
      </button>
    </form>
  );
}
