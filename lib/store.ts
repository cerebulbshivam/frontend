import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface User {
    id: number;
    email: string;
    full_name?: string;
    role: string;
}

interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    setAuth: (user: User, token: string) => void;
    logout: () => void;
    hydrate: () => void;  // NEW: Manual hydration
}

export const useAuthStore = create<AuthState>()(persist(
    (set, get) => ({
        user: null,
        token: null,
        isAuthenticated: false,
        setAuth: (user, token) => {
            localStorage.setItem('access_token', token);
            localStorage.setItem('user', JSON.stringify(user));
            set({ user, token, isAuthenticated: true });
        },
        logout: () => {
            localStorage.removeItem('access_token');
            localStorage.removeItem('user');
            set({ user: null, token: null, isAuthenticated: false });
        },
        hydrate: () => {
            if (typeof window !== 'undefined') {
                const token = localStorage.getItem('access_token');
                const userStr = localStorage.getItem('user');

                if (token && userStr) {
                    try {
                        const user = JSON.parse(userStr);
                        set({ user, token, isAuthenticated: true });
                    } catch (e) {
                        console.error('Failed to parse user from localStorage', e);
                        get().logout();
                    }
                } else {
                    set({ user: null, token: null, isAuthenticated: false });
                }
            }
        },
    }),
    {
        name: 'auth-storage',
        storage: createJSONStorage(() => localStorage),
    }
));

interface ThemeState {
    theme: 'light' | 'dark' | 'system';
    setTheme: (theme: 'light' | 'dark' | 'system') => void;
}

export const useThemeStore = create<ThemeState>()(
    persist(
        (set) => ({
            theme: 'system',
            setTheme: (theme) => set({ theme }),
        }),
        {
            name: 'theme-storage',
        }
    )
);
