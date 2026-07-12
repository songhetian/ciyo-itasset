import type { FastifyInstance } from 'fastify'
import bcrypt from 'bcryptjs'
import { UserRepository } from '../user/repository.js'
import { prisma } from '../../lib/prisma.js'
import type { MeResponse } from './schema.js'

export class AuthService {
  private userRepository: UserRepository

  constructor(private app: FastifyInstance) {
    this.userRepository = new UserRepository(prisma)
  }

  async login(username: string, password: string): Promise<{ token: string } | null> {
    const user = await this.userRepository.findByUsername(username)

    if (!user || user.status !== '0') {
      return null
    }

    const valid = await bcrypt.compare(password, user.password)
    if (!valid) {
      return null
    }

    const token = await this.app.jwt.sign({
      userId: user.id,
      username: user.userName,
      deptId: user.deptId,
      dataScope: (user as any).dataScope ?? undefined
    })

    return { token }
  }

  async getMe(userId: number): Promise<MeResponse | null> {
    const user = await this.userRepository.findById(userId)
    if (!user) {
      return null
    }

    return {
      id: user.id,
      userName: user.userName,
      nickName: user.nickName,
      email: user.email,
      phonenumber: user.phonenumber,
      status: user.status
    }
  }
}
