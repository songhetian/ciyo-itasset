import { request } from '@/lib/request'
import type { UserInfo } from '@/types'

export interface LoginParams {
  userName: string
  password: string
}

export interface LoginResult {
  user: UserInfo
  token: string
}

export async function login(params: LoginParams): Promise<LoginResult> {
  return request.post('/auth/login', params)
}

export async function getMe(): Promise<UserInfo> {
  return request.get('/auth/me')
}