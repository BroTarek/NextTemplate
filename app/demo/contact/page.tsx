import type { Metadata } from "next";
import { ContactForm } from "@/components/contact/ContactForm";

export const metadata: Metadata = {
  title: "Contact (demo)",
  description: "Demo form used to show Claude Code + Playwright CLI UI testing.",
};

/** Demo target for the `ui-tester` skill. See docs/UI-AUTOMATION.md. */
export default function ContactPage() {
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-12">
      <h1 className="mb-2 text-2xl font-bold">Contact us</h1>
      <p className="mb-8 text-zinc-600 dark:text-zinc-400">
        We usually reply within one working day.
      </p>
      <ContactForm />
    </main>
  );
}
