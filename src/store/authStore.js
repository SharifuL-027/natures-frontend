import { create } from "zustand";
import { authApi } from "../api/endpoints";

export const useAuth = create((set) => ({
  user: null,
  loading: true, 

  fetchMe: async () => {
    try {
      const { user } = await authApi.me();
      set({ user, loading: false });
    } catch {
      set({ user: null, loading: false });
    }
  },

  login: async (identifier, password) => {
    const { user } = await authApi.login(identifier, password);
    set({ user });
    return user;
  },

  register: async (body) => {
    const { user } = await authApi.register(body);
    set({ user });
    return user;
  },

  logout: async () => {
    try {
      await authApi.logout();
    } finally {
      set({ user: null });
    }
  },

  clear: () => set({ user: null }),
}));