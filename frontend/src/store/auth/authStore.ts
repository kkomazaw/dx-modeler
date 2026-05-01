import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import api from '@/services/api'
import type { User, LoginRequest, RegisterRequest, TokenResponse } from '@/types'

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null

  login: (credentials: LoginRequest) => Promise<void>
  register: (data: RegisterRequest) => Promise<void>
  logout: () => void
  getCurrentUser: () => Promise<void>
  clearError: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (credentials: LoginRequest) => {
        set({ isLoading: true, error: null })

        try {
          const tokens = await api.post<TokenResponse>('/api/v1/auth/login', credentials)

          localStorage.setItem('access_token', tokens.access_token)
          localStorage.setItem('refresh_token', tokens.refresh_token)

          // Get user profile
          await get().getCurrentUser()

          set({ isAuthenticated: true, isLoading: false })
        } catch (error: any) {
          const errorMessage = error.response?.data?.error?.message || 'Login failed'
          set({ error: errorMessage, isLoading: false })
          throw error
        }
      },

      register: async (data: RegisterRequest) => {
        set({ isLoading: true, error: null })

        try {
          await api.post<User>('/api/v1/auth/register', data)

          // Auto-login after registration
          await get().login({ email: data.email, password: data.password })
        } catch (error: any) {
          const errorMessage = error.response?.data?.error?.message || 'Registration failed'
          set({ error: errorMessage, isLoading: false })
          throw error
        }
      },

      logout: () => {
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        set({ user: null, isAuthenticated: false })
      },

      getCurrentUser: async () => {
        set({ isLoading: true, error: null })

        try {
          const user = await api.get<User>('/api/v1/auth/me')
          set({ user, isAuthenticated: true, isLoading: false })
        } catch (error: any) {
          const errorMessage = error.response?.data?.error?.message || 'Failed to get user info'
          set({ error: errorMessage, isLoading: false, isAuthenticated: false })
          throw error
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)
