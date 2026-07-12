import axios from 'axios'
import type { UserInfo } from '@/types'
import { store } from '@/store'

const request = axios.create({
  baseURL: '/api',
  timeout: 10000
})

request.interceptors.request.use(
  (config) => {
    const token = store.getState().token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

request.interceptors.response.use(
  (response) => {
    const data = response.data as { code: number; msg: string; data: unknown }
    if (data.code !== 200) {
      return Promise.reject(new Error(data.msg || '请求失败'))
    }
    return data.data
  },
  (error) => {
    if (error.response?.status === 401) {
      store.getState().logout()
    }
    return Promise.reject(error)
  }
)

export { request }