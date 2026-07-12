import type {
  UserListQuery,
  UserListResponse,
  UserResponse,
  CreateUserInput,
  UpdateUserInput,
  UpdateProfileInput,
  ChangePasswordInput
} from './schema.js'
import { BaseService } from '../../lib/base-service.js'
import type { UserRepository } from './repository.js'
import { hash, compare } from 'bcryptjs'

export class UserService extends BaseService<any, UserResponse> {
  constructor(repository: UserRepository) {
    super(repository)
  }

  async getList(params: UserListQuery): Promise<UserListResponse> {
    return this.paginate(params, p => (this.repository as UserRepository).findAll(p))
  }

  mapToDTO(user: any): UserResponse {
    return {
      id: user.id,
      userName: user.userName,
      nickName: user.nickName ?? null,
      email: user.email ?? null,
      phoneNumber: user.phoneNumber ?? null,
      sex: user.sex ?? null,
      avatar: user.avatar ?? null,
      status: user.status ?? null,
      remark: user.remark ?? null,
      loginIp: user.loginIp ?? null,
      loginDate: user.loginDate ?? null,
      createTime: user.createTime ?? null,
      updateTime: user.updateTime ?? null
    }
  }

  async create(data: CreateUserInput): Promise<UserResponse> {
    const password = data.password ? await hash(data.password, 10) : ''
    const user = await this.repository.create({
      ...data,
      password,
      delFlag: '0'
    })
    return this.mapToDTO(user)
  }

  async update(id: number, data: UpdateUserInput): Promise<UserResponse | null> {
    const updateData: any = { ...data }
    if (data.password) {
      updateData.password = await hash(data.password, 10)
    }
    const user = await this.repository.update(id, updateData)
    return user ? this.mapToDTO(user) : null
  }

  async resetPassword(id: number, password: string): Promise<void> {
    const hashedPassword = await hash(password, 10)
    await this.repository.update(id, { password: hashedPassword })
  }

  async getProfile(userId: number): Promise<UserResponse | null> {
    const user = await this.repository.findById(userId)
    return user ? this.mapToDTO(user) : null
  }

  async updateProfile(userId: number, data: UpdateProfileInput): Promise<UserResponse | null> {
    const user = await this.repository.update(userId, data)
    return user ? this.mapToDTO(user) : null
  }

  async changePassword(userId: number, oldPassword: string, newPassword: string): Promise<void> {
    const user = await this.repository.findById(userId)
    if (!user) {
      throw new Error('用户不存在')
    }
    const isValid = await compare(oldPassword, user.password)
    if (!isValid) {
      throw new Error('旧密码不正确')
    }
    const hashedPassword = await hash(newPassword, 10)
    await this.repository.update(userId, { password: hashedPassword })
  }
}
