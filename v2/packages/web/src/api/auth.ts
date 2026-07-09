import request from './request'

export interface LoginParams {
  userName: string
  password: string
}

export interface LoginResult {
  token: string
  user: {
    id: number
    userName: string
    nickName: string
  }
}

export const loginApi = (data: LoginParams): Promise<LoginResult> => {
  return request.post('/auth/login', data)
}

export const getUserInfo = (): Promise<any> => {
  return request.get('/auth/me')
}
