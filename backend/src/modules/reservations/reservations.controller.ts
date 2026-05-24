import { Controller, Delete, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ApiEndpointDocs } from '../../common/decorators/api-envelope.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { ApiResponseDto } from '../../common/dto/api-response.dto';
import { Role } from '../../common/enums/role.enum';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { ReservationResponseDto } from './dto/reservation-response.dto';
import { ReservationsService } from './reservations.service';

@ApiTags('Reservations')
@Controller('concerts/:concertId/reservations')
@Roles(Role.USER)
export class ReservationsController {
  constructor(private readonly reservationsService: ReservationsService) {}

  @Post()
  @ApiEndpointDocs({
    summary: 'Reserve one seat for the authenticated user',
    bearerAuth: true,
    params: [
      {
        name: 'concertId',
        format: 'uuid',
        example: '6a4cf35f-4573-4c6f-8917-82f67db16e19',
      },
    ],
    response: {
      status: 'created',
      type: ReservationResponseDto,
      description: 'Reservation created.',
    },
    errors: [400, 401, 403, 404, 409, 500],
  })
  async reserve(
    @Param('concertId', new ParseUUIDPipe()) concertId: string,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<ApiResponseDto<ReservationResponseDto>> {
    return ApiResponseDto.success(await this.reservationsService.reserve(concertId, user));
  }

  @Delete('me')
  @ApiEndpointDocs({
    summary: 'Cancel the authenticated user reservation for a concert',
    bearerAuth: true,
    params: [
      {
        name: 'concertId',
        format: 'uuid',
        example: '6a4cf35f-4573-4c6f-8917-82f67db16e19',
      },
    ],
    response: {
      type: ReservationResponseDto,
      description: 'Reservation cancelled.',
    },
    errors: [400, 401, 403, 404, 500],
  })
  async cancel(
    @Param('concertId', new ParseUUIDPipe()) concertId: string,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<ApiResponseDto<ReservationResponseDto>> {
    return ApiResponseDto.success(await this.reservationsService.cancel(concertId, user));
  }
}
