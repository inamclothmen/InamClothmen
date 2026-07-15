import { create } from 'zustand';

export const useCollectionImagesStore = create((set, get) => ({
  collections: [],
  setCollections: (collections) => set({ collections }),
  getCollectionByHandle: (handle) => {
    return get().collections.find(c => c.handle === handle) || null;
  },
  getCollectionByTitle: (title) => {
    return get().collections.find(c => c.title.toLowerCase() === title.toLowerCase()) || null;
  }
}));
