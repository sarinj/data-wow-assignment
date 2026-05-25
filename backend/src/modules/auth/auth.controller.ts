import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { plainToInstance } from 'class-transformer';

import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ApiEndpointDocs } from '../../common/decorators/api-envelope.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { ApiResponseDto } from '../../common/dto/api-response.dto';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { AuthResponseDto, AuthUserDto } from './dto/auth-response.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { SwitchRoleDto } from './dto/switch-role.dto';
import { AuthService } from './auth.service';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register')
  @ApiEndpointDocs({
    summary: 'Register a new user account',
    body: RegisterDto,
    response: {
      status: 'created',
      type: AuthResponseDto,
      description: 'User registered and access token issued.',
    },
    errors: [400, 409, 500],
  })
  async register(@Body() dto: RegisterDto): Promise<ApiResponseDto<AuthResponseDto>> {
    const response = await this.authService.register(dto);
    return ApiResponseDto.success(
      plainToInstance(AuthResponseDto, response, { excludeExtraneousValues: true }),
    );
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiEndpointDocs({
    summary: 'Log in with email and password',
    body: LoginDto,
    response: {
      type: AuthResponseDto,
      description: 'Login succeeded and access token issued.',
    },
    errors: [400, 401, 500],
  })
  async login(@Body() dto: LoginDto): Promise<ApiResponseDto<AuthResponseDto>> {
    const response = await this.authService.login(dto);
    return ApiResponseDto.success(
      plainToInstance(AuthResponseDto, response, { excludeExtraneousValues: true }),
    );
  }

  @Post('switch-role')
  @HttpCode(HttpStatus.OK)
  @ApiEndpointDocs({
    summary: 'Switch the authenticated session active role',
    bearerAuth: true,
    body: SwitchRoleDto,
    response: {
      type: AuthResponseDto,
      description: 'Active role switched and access token issued.',
    },
    errors: [400, 401, 500],
  })
  async switchRole(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: SwitchRoleDto,
  ): Promise<ApiResponseDto<AuthResponseDto>> {
    const response = await this.authService.switchRole(user, dto.role);
    return ApiResponseDto.success(
      plainToInstance(AuthResponseDto, response, { excludeExtraneousValues: true }),
    );
  }

  @Get('me')
  @ApiEndpointDocs({
    summary: 'Get the authenticated user profile',
    bearerAuth: true,
    response: {
      type: AuthUserDto,
      description: 'Authenticated user profile.',
    },
    errors: [401, 500],
  })
  me(@CurrentUser() user: AuthenticatedUser): ApiResponseDto<AuthUserDto> {
    return ApiResponseDto.success(user);
  }
}
