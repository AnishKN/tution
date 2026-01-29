import type { User } from "@/types/auth.types"
import { create } from "zustand"
import { persist } from "zustand/middleware"

interface AuthState {
    user: User | null
    accessToken: string | null
    isAuthenticated: boolean

    setAuth: (token: string, user: User) => void
    setToken: (token: string) => void
    setUser: (user: User) => void
    clearAuth: () => void
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            accessToken: null,
            isAuthenticated: false,

            setAuth: (token, user) =>
                set({
                    accessToken: token,
                    user,
                    isAuthenticated: true,
                }),

            setToken: (token) =>
                set({
                    accessToken: token,
                    isAuthenticated: true,
                }),

            setUser: (user) =>
                set((state) => ({
                    ...state,
                    user,
                })),

            clearAuth: () =>
                set({
                    user: null,
                    accessToken: null,
                    isAuthenticated: false,
                }),
        }),
        {
            name: "auth-storage",
        }
    )
)