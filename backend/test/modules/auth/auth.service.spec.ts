import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcryptjs';

import { Role } from '../../../src/common/enums/role.enum';
import { User } from '../../../src/modules/users/entities/user.entity';
import { UsersService } from '../../../src/modules/users/users.service';
import { AuthService } from '../../../src/modules/auth/auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let usersService: jest.Mocked<UsersService>;
  let jwtService: jest.Mocked<JwtService>;

  const user: User = {
    id: '6a4cf35f-4573-4c6f-8917-82f67db16e19',
    fullName: 'Sara John',
    email: 'user@example.com',
    passwordHash: 'hashed-password',
    role: Role.USER,
    reservations: [],
    createdAt: new Date('2026-05-20T00:00:00.000Z'),
    updatedAt: new Date('2026-05-20T00:00:00.000Z'),
  };

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: {
            create: jest.fn(),
            findByEmail: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: {
            signAsync: jest.fn(),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            getOrThrow: jest.fn((key: string) => {
              if (key === 'jwt.accessTokenExpiresInSeconds') {
                return 900;
              }

              throw new Error(`Unexpected config key: ${key}`);
            }),
          },
        },
      ],
    }).compile();

    service = moduleRef.get(AuthService);
    usersService = moduleRef.get(UsersService);
    jwtService = moduleRef.get(JwtService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('registers users as USER and returns a JWT response', async () => {
    usersService.create.mockResolvedValue(user);
    jwtService.signAsync.mockResolvedValue('access-token');

    const result = await service.register({
      fullName: 'Sara John',
      email: 'USER@example.com',
      password: 'Password1',
    });

    expect(result.accessToken).toBe('access-token');
    expect(result.user.fullName).toBe('Sara John');
    expect(result.user.role).toBe(Role.USER);
    expect(result.user.availableRoles).toEqual([Role.USER, Role.ADMIN]);
    expect(usersService.create).toHaveBeenCalledWith({
      fullName: 'Sara John',
      email: 'USER@example.com',
      passwordHash: expect.any(String),
      role: Role.USER,
    });
  });

  it('includes the user role in the signed JWT payload', async () => {
    jwtService.signAsync.mockResolvedValue('access-token');

    await service.createAuthResponse(user);

    expect(jwtService.signAsync).toHaveBeenCalledWith({
      sub: user.id,
      email: user.email,
      role: Role.USER,
    });
  });

  it('logs in with valid credentials', async () => {
    const passwordHash = await bcrypt.hash('Password1', 4);
    usersService.findByEmail.mockResolvedValue({ ...user, passwordHash });
    jwtService.signAsync.mockResolvedValue('access-token');

    const result = await service.login({
      email: user.email,
      password: 'Password1',
    });

    expect(result.accessToken).toBe('access-token');
  });

  it('logs in with the requested active role', async () => {
    const passwordHash = await bcrypt.hash('Password1', 4);
    usersService.findByEmail.mockResolvedValue({ ...user, passwordHash });
    jwtService.signAsync.mockResolvedValue('access-token');

    const result = await service.login({
      email: user.email,
      password: 'Password1',
      role: Role.ADMIN,
    });

    expect(result.user.role).toBe(Role.ADMIN);
    expect(jwtService.signAsync).toHaveBeenCalledWith({
      sub: user.id,
      email: user.email,
      role: Role.ADMIN,
    });
  });

  it('switches the active role for an authenticated user', async () => {
    jwtService.signAsync.mockResolvedValue('access-token');

    const result = await service.switchRole(
      {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: Role.USER,
        availableRoles: [Role.USER, Role.ADMIN],
      },
      Role.ADMIN,
    );

    expect(result.user.role).toBe(Role.ADMIN);
    expect(result.user.availableRoles).toEqual([Role.USER, Role.ADMIN]);
  });

  it('rejects invalid credentials', async () => {
    usersService.findByEmail.mockResolvedValue(null);

    await expect(
      service.login({
        email: user.email,
        password: 'Password1',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
