import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

import { AVAILABLE_ROLES } from '../../../common/enums/role.enum';
import { UsersService } from '../../users/users.service';
import { JwtPayload } from '../interfaces/jwt-payload.interface';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: configService.getOrThrow<string>('jwt.secret'),
      ignoreExpiration: false,
    });
  }

  async validate(payload: JwtPayload) {
    const user = await this.usersService.findAuthenticatedUserById(payload.sub);

    if (!user || user.email !== payload.email || !AVAILABLE_ROLES.includes(payload.role)) {
      throw new UnauthorizedException('Invalid token');
    }

    return {
      ...user,
      role: payload.role,
      availableRoles: [...AVAILABLE_ROLES],
    };
  }
}
