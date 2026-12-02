"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Button } from "./button";
import { Dialog } from "./dialog";

interface ConfirmOptions {
  title: ReactNode;
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFn | null>(null);

/**
 * Promise-based confirmation, so call sites read top to bottom:
 *
 *   const confirm = useConfirm();
 *   if (!(await confirm({ title: t("deleteConfirmTitle", { name }), destructive: true }))) return;
 *   deleteUser.mutate(id);
 *
 * One dialog instance for the whole app (mounted by <ConfirmProvider>).
 * The cancel button gets initial focus for destructive actions, so a stray
 * Enter press never deletes anything.
 */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const t = useTranslations("Common");
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<(value: boolean) => void>(undefined);

  const confirm = useCallback<ConfirmFn>((opts) => {
    setOptions(opts);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const settle = (value: boolean) => {
    resolver.current?.(value);
    setOptions(null);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Dialog
        open={!!options}
        onClose={() => settle(false)}
        role={options?.destructive ? "alertdialog" : "dialog"}
        title={options?.title}
        description={options?.description}
        footer={
          <>
            <Button variant="outline" onClick={() => settle(false)} autoFocus={options?.destructive}>
              {options?.cancelLabel ?? t("cancel")}
            </Button>
            <Button
              variant={options?.destructive ? "destructive" : "default"}
              onClick={() => settle(true)}
              autoFocus={!options?.destructive}
            >
              {options?.confirmLabel ?? t("confirm")}
            </Button>
          </>
        }
      />
    </ConfirmContext.Provider>
  );
}

export function useConfirm(): ConfirmFn {
  const confirm = useContext(ConfirmContext);
  if (!confirm) throw new Error("useConfirm must be used inside <ConfirmProvider>");
  return confirm;
}
