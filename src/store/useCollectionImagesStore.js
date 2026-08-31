import { create } from 'zustand';

export const useCollectionImagesStore = create((set, get) => ({
  collections: [],
  setCollections: (collections) => set({ collections }),
  getCollectionByHandle: (handle) => {
    const list = get().collections;
    if (handle === "jj-caps" || handle === "jj-cap" || handle === "koofi-caps" || handle === "caps") {
      return list.find(c => c.handle === "koofi-caps" || c.handle === "jj-caps" || c.title?.toLowerCase().includes("cap")) || null;
    }
    return list.find(c => c.handle === handle) || null;
  },
  getCollectionByTitle: (title) => {
    return get().collections.find(c => c.title.toLowerCase() === title.toLowerCase()) || null;
  }
}));
