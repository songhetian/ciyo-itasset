import { create } from 'zustand'
import type { UserInfo } from '@/types'

interface AuthState {
  user: UserInfo | null
  token: string | null
  login: (user: UserInfo, token: string) => void
  logout: () => void
}

export const store = create<AuthState>((set) => ({
  user: null,
  token: null,
  login: (user, token) => set({ user, token }),
  logout: () => set({ user: null, token: null })
}))