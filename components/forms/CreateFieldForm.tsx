"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslations } from "next-intl";
import { useCreateField } from "@/external_api/features/Fields/hooks";
import { applyServerErrors, extractServerErrors } from "@/lib/forms/server-errors";
import { toast } from "@/components/ui/toast";

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  company: z.array(z.string()).default([]),
});
type Values = z.infer<typeof schema>;

/**
 * Client-side mutation path (TanStack Query + axios), the counterpart of the
 * server-action path in app/[locale]/(dashboard)/fields.
 *
 * Try it: create a field named "Engineering" twice. The second time .NET
 * answers 422 { errors: { "Name": ["A field with this name already exists"] } }
 * and the message appears under the input, exactly like a client error.
 */
export function CreateFieldForm() {
  const t = useTranslations("Fields");
  const mutation = useCreateField();
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: "", company: [] } });
  const { register, handleSubmit, setError, reset, formState } = form;

  const onSubmit = handleSubmit((values) =>
    mutation.mutate(values, {
      onSuccess: (created) => {
        toast.success(t("created", { name: created.name }));
        reset();
      },
      onError: (error) => {
        const serverErrors = extractServerErrors(error);
        // Validation errors are shown inline; anything else falls through to
        // the global error modal configured in external_api/queryClient.ts.
        if (serverErrors) applyServerErrors(setError, serverErrors, { knownFields: ["name", "company"] });
      },
    }),
  );

  const nameError = formState.errors.name?.message;
  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-wrap items-start gap-2">
      <div className="flex-1 space-y-1">
        <label htmlFor="field-name" className="sr-only">{t("name")}</label>
        <input
          id="field-name"
          placeholder={t("name")}
          aria-invalid={!!nameError}
          aria-describedby={nameError ? "field-name-error" : undefined}
          className="w-full rounded-md border border-input bg-background px-3 py-2 aria-invalid:border-destructive"
          {...register("name")}
        />
        {nameError && <p id="field-name-error" className="text-sm text-destructive">{nameError}</p>}
        {formState.errors.root?.serverError && (
          <p role="alert" className="text-sm text-destructive">{formState.errors.root.serverError.message}</p>
        )}
      </div>
      <button
        type="submit"
        disabled={mutation.isPending}
        className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
      >
        {t("create")}
      </button>
    </form>
  );
}
