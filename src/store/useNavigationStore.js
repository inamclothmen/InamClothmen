import { create } from "zustand";
import { fetchNavigationTree } from "../services/navigationService";

export const useNavigationStore = create((set, get) => ({
  tree: null,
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
      const tree = await fetchNavigationTree(forceRefresh);
      set({ tree, loading: false, hasFetched: true });
    } catch (error) {
      set({ error: error.message, loading: false });
    }
  }
}));
