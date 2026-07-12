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
import bcrypt from 'bcryptjs'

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
      phonenumber: user.phonenumber ?? null,
      status: user.status ?? null,
      createTime: user.createTime ?? null,
      updateTime: user.updateTime ?? null
    }
  }

  async create(data: CreateUserInput): Promise<UserResponse> {
    const password = data.password ? await bcrypt.hash(data.password, 10) : ''
    const user = await this.repository.create({
      ...data,
      password,
      delFlag: '0'
    })
    return this.mapToDTO(user)
  }

  async update(id: number, data: UpdateUserInput): Promise<UserResponse | null> {
    const user = await this.repository.update(id, data)
    return user ? this.mapToDTO(user) : null
  }

  async resetPassword(id: number, password: string): Promise<void> {
    const hashedPassword = await bcrypt.hash(password, 10)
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
    const isValid = await bcrypt.compare(oldPassword, user.password)
    if (!isValid) {
      throw new Error('旧密码不正确')
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10)
    await this.repository.update(userId, { password: hashedPassword })
  }
}
