import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface AuthState {
  token: string
  userInfo: any | null
  setToken: (token: string) => void
  setUserInfo: (user: any) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: '',
      userInfo: null,
      setToken: (token) => set({ token }),
      setUserInfo: (user) => set({ userInfo: user }),
      logout: () => set({ token: '', userInfo: null })
    }),
    {
      name: 'ciyo-auth-storage'
    }
  )
)
