import { create } from "zustand";
import { fetchNavigationTree } from "../services/navigationService";

export const useNavigationStore = create((set, get) => ({
  navItems: null,
  loading: false,
  error: null,
  hasFetched: false,

  fetchNavigation: async (forceRefresh = false) => {
    // Prevent multiple simultaneous fetches or redundant fetches
    if ((get().hasFetched && !forceRefresh) || get().loading) {
      return;
    }

    set({ loading: true, error: null });
    try {
      const navItems = await fetchNavigationTree(forceRefresh);
      set({ navItems, loading: false, hasFetched: true });
    } catch (error) {
      set({ error: error.message, loading: false });
    }
  },
}));
