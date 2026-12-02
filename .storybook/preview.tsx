import type { Preview } from "@storybook/nextjs-vite";
import { NextIntlClientProvider } from "next-intl";
import { ThemeProvider } from "next-themes";
import en from "../messages/en.json";
import ar from "../messages/ar.json";
import { ConfirmProvider } from "../components/ui/confirm-dialog";
import { Toaster } from "../components/ui/toast";
import "../app/globals.css";

/**
 * Toolbar switches for every story: language (incl. Arabic RTL) and theme.
 * A component is "done" only when it looks right in all four combinations.
 */
const preview: Preview = {
  globalTypes: {
    locale: {
      description: "Language / direction",
      toolbar: { icon: "globe", items: [{ value: "en", title: "English (LTR)" }, { value: "ar", title: "العربية (RTL)" }] },
    },
    theme: {
      description: "Colour theme",
      toolbar: { icon: "mirror", items: ["light", "dark"] },
    },
  },
  initialGlobals: { locale: "en", theme: "light" },
  parameters: {
    a11y: { test: "error" }, // axe violations fail the story test
    layout: "centered",
  },
  decorators: [
    (Story, { globals }) => {
      const locale = globals.locale as "en" | "ar";
      return (
        <NextIntlClientProvider locale={locale} messages={locale === "ar" ? ar : en} timeZone="Africa/Cairo">
          <ThemeProvider attribute="class" forcedTheme={globals.theme as string}>
            <div dir={locale === "ar" ? "rtl" : "ltr"} lang={locale} className="bg-background p-6 text-foreground">
              <ConfirmProvider>
                <Story />
                <Toaster />
              </ConfirmProvider>
            </div>
          </ThemeProvider>
        </NextIntlClientProvider>
      );
    },
  ],
};

export default preview;
