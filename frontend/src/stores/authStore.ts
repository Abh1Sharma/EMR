import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { User, AuthResponse, UserRole } from '@/types'
import { authApi } from '@/api/auth'

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  selectedDepartment: string | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  refreshUser: () => Promise<void>
  selectDepartment: (department: string) => void
  clearDepartment: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      selectedDepartment: null,

      login: async (email: string, password: string) => {
        try {
          const response = await authApi.login({ email, password })
          
          const user: User = {
            id: '', // Will be populated from /me endpoint
            email,
            displayName: response.displayName,
            role: response.role,
            isActive: true,
            createdAt: new Date().toISOString(),
          }

          set({
            user,
            token: response.token,
            isAuthenticated: true,
            selectedDepartment: null, // Reset department selection on login
          })

          // Fetch full user details
          await get().refreshUser()
        } catch (error) {
          throw error
        }
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          selectedDepartment: null,
        })
      },

      refreshUser: async () => {
        try {
          const user = await authApi.me()
          set({ user })
        } catch (error) {
          // If refresh fails, logout
          get().logout()
          throw error
        }
      },

      selectDepartment: (department: string) => {
        set({ selectedDepartment: department })
      },

      clearDepartment: () => {
        set({ selectedDepartment: null })
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        selectedDepartment: state.selectedDepartment,
      }),
    }
  )
)