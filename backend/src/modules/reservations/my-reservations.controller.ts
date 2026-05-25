import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';

import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ApiEndpointDocs } from '../../common/decorators/api-envelope.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { ApiResponseDto } from '../../common/dto/api-response.dto';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { Role } from '../../common/enums/role.enum';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { ReservationResponseDto } from './dto/reservation-response.dto';
import { ReservationsService } from './reservations.service';

@ApiTags('Reservations')
@Controller('me/reservations')
@Roles(Role.USER)
export class MyReservationsController {
  constructor(private readonly reservationsService: ReservationsService) {}

  @Get('active-concert-ids')
  @ApiEndpointDocs({
    summary: 'List active concert IDs reserved by the authenticated user',
    bearerAuth: true,
    errors: [401, 403, 500],
  })
  @ApiOkResponse({
    description: 'Active reserved concert IDs.',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: { type: 'string', format: 'uuid' },
        },
      },
    },
  })
  async findActiveConcertIds(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<ApiResponseDto<string[]>> {
    return ApiResponseDto.success(
      await this.reservationsService.findActiveConcertIds(user),
    );
  }

  @Get()
  @ApiEndpointDocs({
    summary: 'List the authenticated user reservation history',
    bearerAuth: true,
    pagination: true,
    response: {
      type: ReservationResponseDto,
      description: 'Paginated personal reservation history.',
      paginated: true,
    },
    errors: [400, 401, 403, 500],
  })
  findMine(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationQueryDto,
  ): Promise<ApiResponseDto<ReservationResponseDto[]>> {
    return this.reservationsService.findMine(user, query);
  }
}
