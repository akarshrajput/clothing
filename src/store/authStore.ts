"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AuthState {
  user: {
    id: string;
    name: string;
    email: string;
    role: "customer" | "admin";
  } | null;
  isLoading: boolean;

  setUser: (
    user: { id: string; name: string; email: string; role: "customer" | "admin" } | null
  ) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isLoading: false,

      setUser: (user) => set({ user }),
      setLoading: (isLoading) => set({ isLoading }),
      logout: () => set({ user: null }),
    }),
    {
      name: "drape-auth",
    }
  )
);
