/**
 * Global CLIENT state (Zustand)
 * =============================
 *
 * Only for UI state that many unrelated components share and that the server
 * does not own: sidebar open/collapsed, command palette open, recently
 * visited pages, table density. See docs/state-management.md for when to use
 * Zustand vs TanStack Query vs the URL vs React state.
 *
 * Why Zustand over Context: components subscribe to SLICES
 * (`useUiStore((s) => s.sidebarCollapsed)`), so toggling the palette does not
 * re-render the sidebar. No provider needed.
 *
 * `persist` keeps preferences across reloads (localStorage). `skipHydration`
 * + rehydrate on mount avoids server/client mismatches in Next.js.
 */
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface UiState {
  sidebarCollapsed: boolean; // desktop: icons only
  mobileNavOpen: boolean; // phone: drawer
  commandPaletteOpen: boolean;
  density: "comfortable" | "compact";
  recentPages: { href: string; label: string }[];

  toggleSidebar: () => void;
  setMobileNavOpen: (open: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setDensity: (density: UiState["density"]) => void;
  addRecentPage: (page: { href: string; label: string }) => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      mobileNavOpen: false,
      commandPaletteOpen: false,
      density: "comfortable",
      recentPages: [],

      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setMobileNavOpen: (open) => set({ mobileNavOpen: open }),
      setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
      setDensity: (density) => set({ density }),
      addRecentPage: (page) =>
        set((s) => ({
          recentPages: [page, ...s.recentPages.filter((p) => p.href !== page.href)].slice(0, 5),
        })),
    }),
    {
      name: "ui-preferences",
      storage: createJSONStorage(() => localStorage),
      // Persist preferences only, not transient open/closed flags.
      partialize: (s) => ({ sidebarCollapsed: s.sidebarCollapsed, density: s.density, recentPages: s.recentPages }),
      skipHydration: true,
    },
  ),
);

/** Call once on the client (AppShell does) to load persisted preferences. */
export const rehydrateUiStore = () => useUiStore.persist.rehydrate();
