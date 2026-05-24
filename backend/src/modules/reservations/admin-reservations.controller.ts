import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { ApiEndpointDocs } from '../../common/decorators/api-envelope.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { ApiResponseDto } from '../../common/dto/api-response.dto';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { Role } from '../../common/enums/role.enum';
import { ReservationLogResponseDto } from './dto/reservation-log-response.dto';
import { ReservationsService } from './reservations.service';

@ApiTags('Admin Reservations')
@Controller('admin/reservations')
@Roles(Role.ADMIN)
export class AdminReservationsController {
  constructor(private readonly reservationsService: ReservationsService) {}

  @Get()
  @ApiEndpointDocs({
    summary: 'List reservation history for all users',
    bearerAuth: true,
    pagination: true,
    response: {
      type: ReservationLogResponseDto,
      description: 'Paginated reservation audit history.',
      paginated: true,
    },
    errors: [400, 401, 403, 500],
  })
  findAllHistory(
    @Query() query: PaginationQueryDto,
  ): Promise<ApiResponseDto<ReservationLogResponseDto[]>> {
    return this.reservationsService.findAllHistory(query);
  }
}
