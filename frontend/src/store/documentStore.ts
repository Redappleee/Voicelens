import { create } from "zustand";
import type { DocumentRecord } from "../types";
import { documentApi } from "../services/api";

interface DocumentState {
  documents: DocumentRecord[];
  loading: boolean;
  fetchDocuments: () => Promise<void>;
  addDocument: (document: Partial<DocumentRecord>) => Promise<DocumentRecord>;
  updateDocument: (id: string, document: Partial<DocumentRecord>) => Promise<void>;
  deleteDocument: (id: string) => Promise<void>;
}

export const useDocumentStore = create<DocumentState>((set) => ({
  documents: [],
  loading: false,
  fetchDocuments: async () => {
    set({ loading: true });
    try {
      const documents = await documentApi.list();
      set({ documents });
    } finally {
      set({ loading: false });
    }
  },
  addDocument: async (document) => {
    const created = await documentApi.create(document);
    set((state) => ({ documents: [created, ...state.documents] }));
    return created;
  },
  updateDocument: async (id, document) => {
    const updated = await documentApi.update(id, document);
    set((state) => ({ documents: state.documents.map((item) => (item.id === id ? updated : item)) }));
  },
  deleteDocument: async (id) => {
    await documentApi.remove(id);
    set((state) => ({ documents: state.documents.filter((item) => item.id !== id) }));
  }
}));
