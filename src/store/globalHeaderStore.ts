import { create } from "zustand";

interface GlobalHeaderState {
  activeText: string | null;
  loading: boolean;
  fetched: boolean;
  fetchActiveHeader: () => Promise<void>;
}

export const useGlobalHeaderStore = create<GlobalHeaderState>((set, get) => ({
  activeText: null,
  loading: false,
  fetched: false,
  fetchActiveHeader: async () => {
    if (get().fetched || get().loading) return;
    set({ loading: true });
    try {
      const res = await fetch("/api/global-header");
      if (res.ok) {
        const data = await res.json();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const active = data.headers.find((h: any) => h.isActive);
        set({ activeText: active ? active.text : null, fetched: true });
      }
    } catch (error) {
      console.error("Failed to fetch global header:", error);
    } finally {
      set({ loading: false });
    }
  },
}));
