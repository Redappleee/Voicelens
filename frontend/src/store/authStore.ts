import { create } from "zustand";
import axios from "axios";
import type { User } from "../types";
import { authApi } from "../services/api";

interface AuthState {
  user: User | null;
  token: string | null;
  hydrate: () => void;
  signUp: (payload: { name: string; email: string; password: string }) => Promise<void>;
  login: (payload: { email: string; password: string }) => Promise<void>;
  googleLogin: (credential: string) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem("voicelens.token"),
  hydrate: () => {
    const token = localStorage.getItem("voicelens.token");
    const rawUser = localStorage.getItem("voicelens.user");
    set({ token, user: rawUser ? JSON.parse(rawUser) : null });
  },
  signUp: async (payload) => {
    const response = await authApi.signUp(payload).catch((error) => {
      if (axios.isAxiosError(error) && error.response?.status === 409) {
        return authApi.login({ email: payload.email, password: payload.password });
      }
      throw error;
    });
    localStorage.setItem("voicelens.token", response.token);
    localStorage.setItem("voicelens.user", JSON.stringify(response.user));
    set(response);
  },
  login: async (payload) => {
    const response = await authApi.login(payload);
    localStorage.setItem("voicelens.token", response.token);
    localStorage.setItem("voicelens.user", JSON.stringify(response.user));
    set(response);
  },
  googleLogin: async (credential) => {
    const response = await authApi.google(credential);
    localStorage.setItem("voicelens.token", response.token);
    localStorage.setItem("voicelens.user", JSON.stringify(response.user));
    set(response);
  },
  logout: () => {
    localStorage.removeItem("voicelens.token");
    localStorage.removeItem("voicelens.user");
    window.speechSynthesis.cancel();
    set({ user: null, token: null });
  }
}));
