import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';

import { Role } from '../../../common/enums/role.enum';

export class AuthUserDto {
  @ApiProperty({ example: '6a4cf35f-4573-4c6f-8917-82f67db16e19' })
  @Expose()
  id: string;

  @ApiProperty({ example: 'Sara John' })
  @Expose()
  fullName: string;

  @ApiProperty({ example: 'user@example.com' })
  @Expose()
  email: string;

  @ApiProperty({ enum: Role, example: Role.USER })
  @Expose()
  role: Role;

  @ApiProperty({ enum: Role, isArray: true, example: [Role.USER, Role.ADMIN] })
  @Expose()
  availableRoles: Role[];
}

export class AuthResponseDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  @Expose()
  accessToken: string;

  @ApiProperty({ example: 'Bearer' })
  @Expose()
  tokenType: 'Bearer';

  @ApiProperty({ example: 900 })
  @Expose()
  expiresIn: number;

  @ApiProperty({ type: AuthUserDto })
  @Expose()
  @Type(() => AuthUserDto)
  user: AuthUserDto;
}
