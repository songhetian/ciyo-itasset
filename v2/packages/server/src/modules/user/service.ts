import type { UserListQuery, UserListResponse, UserResponse, CreateUserInput, UpdateUserInput } from './schema.js'
import { UserRepository } from './repository.js'
import { prisma } from '../../lib/prisma.js'
import bcrypt from 'bcryptjs'

export class UserService {
  private userRepository: UserRepository

  constructor() {
    this.userRepository = new UserRepository(prisma)
  }

  async getList(params: UserListQuery): Promise<UserListResponse> {
    const { list, total } = await this.userRepository.findAll(params)

    return {
      list: list.map(u => this.toResponse(u)),
      total,
      pageNum: params.pageNum,
      pageSize: params.pageSize
    }
  }

  async getById(id: number): Promise<UserResponse | null> {
    const user = await this.userRepository.findById(id)
    return user ? this.toResponse(user) : null
  }

  async create(input: CreateUserInput): Promise<UserResponse> {
    const hashedPassword = await bcrypt.hash(input.password, 10)
    const user = await this.userRepository.create({
      ...input,
      password: hashedPassword
    })
    return this.toResponse(user)
  }

  async update(id: number, input: UpdateUserInput): Promise<UserResponse | null> {
    const user = await this.userRepository.update(id, input)
    return user ? this.toResponse(user) : null
  }

  async remove(id: number): Promise<boolean> {
    return this.userRepository.remove(id)
  }

  private toResponse(user: any): UserResponse {
    return {
      id: user.id,
      userName: user.userName,
      nickName: user.nickName,
      email: user.email ?? null,
      phone: user.phone ?? null,
      status: user.status,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    }
  }
}
