import axios from "axios";
import type { DocumentRecord, User } from "../types";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:4000/api"
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("voicelens.token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      localStorage.removeItem("voicelens.token");
      localStorage.removeItem("voicelens.user");
      if (!window.location.pathname.startsWith("/auth")) {
        window.location.assign("/auth");
      }
    }
    return Promise.reject(error);
  }
);

export interface AuthResponse {
  user: User;
  token: string;
}

export const authApi = {
  signUp: (payload: { name: string; email: string; password: string }) =>
    api.post<AuthResponse>("/auth/signup", payload).then((res) => res.data),
  login: (payload: { email: string; password: string }) =>
    api.post<AuthResponse>("/auth/login", payload).then((res) => res.data),
  google: (credential: string) => api.post<AuthResponse>("/auth/google", { credential }).then((res) => res.data),
  forgotPassword: (email: string) => api.post("/auth/forgot-password", { email }),
  me: () => api.get<{ user: User }>("/auth/me").then((res) => res.data.user)
};

export const documentApi = {
  list: () => api.get<{ documents: DocumentRecord[] }>("/documents").then((res) => res.data.documents),
  create: (payload: Partial<DocumentRecord>) => api.post<{ document: DocumentRecord }>("/documents", payload).then((res) => res.data.document),
  update: (id: string, payload: Partial<DocumentRecord>) =>
    api.patch<{ document: DocumentRecord }>(`/documents/${id}`, payload).then((res) => res.data.document),
  remove: (id: string) => api.delete(`/documents/${id}`)
};

export const audioApi = {
  narrate: async (payload: { text: string; languageCode?: string }) => {
    try {
      const response = await api.post<Blob>("/audio/narrate", payload, { responseType: "blob" });
      if (response.data instanceof Blob && response.data.type.includes("application/json")) {
        const errorPayload = JSON.parse(await response.data.text()) as { message?: string };
        throw new Error(errorPayload.message ?? "Human voice generation failed.");
      }
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.data instanceof Blob) {
        const text = await error.response.data.text();
        try {
          const payload = JSON.parse(text) as { message?: string };
          return Promise.reject(new Error(payload.message ?? "Human voice generation failed."));
        } catch {
          throw new Error(text || "Human voice generation failed.");
        }
      }
      throw error;
    }
  }
};

export default api;
