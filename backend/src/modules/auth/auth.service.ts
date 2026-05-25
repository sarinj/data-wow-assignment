import { Injectable, UnauthorizedException } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { JwtService } from "@nestjs/jwt"
import * as bcrypt from "bcryptjs"

import { AVAILABLE_ROLES, Role } from "../../common/enums/role.enum"
import { AuthenticatedUser } from "../../common/interfaces/authenticated-user.interface"
import { User } from "../users/entities/user.entity"
import { UsersService } from "../users/users.service"
import { AuthResponseDto } from "./dto/auth-response.dto"
import { LoginDto } from "./dto/login.dto"
import { RegisterDto } from "./dto/register.dto"
import { JwtPayload } from "./interfaces/jwt-payload.interface"

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResponseDto> {
    const passwordHash = await bcrypt.hash(dto.password, 12)
    const user = await this.usersService.create({
      fullName: dto.fullName,
      email: dto.email,
      passwordHash,
      role: dto.role ?? Role.USER,
    })

    return this.createAuthResponse(user, dto.role)
  }

  async login(dto: LoginDto): Promise<AuthResponseDto> {
    const user = await this.usersService.findByEmail(dto.email)

    if (!user) {
      throw new UnauthorizedException("Invalid email or password")
    }

    const passwordMatches = await bcrypt.compare(
      dto.password,
      user.passwordHash,
    )

    if (!passwordMatches) {
      throw new UnauthorizedException("Invalid email or password")
    }

    return this.createAuthResponse(user, dto.role ?? Role.USER)
  }

  async switchRole(
    user: AuthenticatedUser,
    role: Role,
  ): Promise<AuthResponseDto> {
    return this.createAuthResponse(user, role)
  }

  async createAuthResponse(
    user: User | AuthenticatedUser,
    activeRole = user.role,
  ): Promise<AuthResponseDto> {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: activeRole,
    }

    return {
      accessToken: await this.jwtService.signAsync(payload),
      tokenType: "Bearer",
      expiresIn: this.configService.getOrThrow<number>(
        "jwt.accessTokenExpiresInSeconds",
      ),
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: activeRole,
        availableRoles: [...AVAILABLE_ROLES],
      },
    }
  }
}
