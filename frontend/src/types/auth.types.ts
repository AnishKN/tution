export interface AuthState {
    user: User | null
    accessToken: string | null
    isAuthenticated: boolean

    setAuth: (token: string, user: User) => void
    setToken: (token: string) => void
    setUser: (user: User) => void
    clearAuth: () => void
}

export interface User {
    userId: number;
    role: string;
    email: string;
    name: string;
}

export interface AdminLoginData {
    username: string;
    password: string;
}

export interface AdminLoginResponse {
    success: boolean
    message: string
    data: {
        token: string
        admin: {
            admin_id: number
            username: string
            email: string
            full_name: string
            created_at: string
            updated_at: string
        }
    }
}