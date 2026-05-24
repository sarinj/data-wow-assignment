import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { ApiEndpointDocs } from '../../common/decorators/api-envelope.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { ApiResponseDto } from '../../common/dto/api-response.dto';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { Role } from '../../common/enums/role.enum';
import { ConcertResponseDto } from './dto/concert-response.dto';
import { ConcertsService } from './concerts.service';

@ApiTags('Concerts')
@Controller('concerts')
@Roles(Role.USER, Role.ADMIN)
export class ConcertsController {
  constructor(private readonly concertsService: ConcertsService) {}

  @Get()
  @ApiEndpointDocs({
    summary: 'List concerts, including fully booked concerts',
    bearerAuth: true,
    pagination: true,
    response: {
      type: ConcertResponseDto,
      description: 'Paginated concert list.',
      paginated: true,
    },
    errors: [400, 401, 403, 500],
  })
  async findAll(
    @Query() query: PaginationQueryDto,
  ): Promise<ApiResponseDto<ConcertResponseDto[]>> {
    return this.concertsService.findAll(query);
  }

  @Get(':id')
  @ApiEndpointDocs({
    summary: 'Get a concert by id',
    bearerAuth: true,
    params: [
      {
        name: 'id',
        format: 'uuid',
        example: '6a4cf35f-4573-4c6f-8917-82f67db16e19',
      },
    ],
    response: {
      type: ConcertResponseDto,
      description: 'Concert details.',
    },
    errors: [400, 401, 403, 404, 500],
  })
  async findOne(
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<ApiResponseDto<ConcertResponseDto>> {
    return ApiResponseDto.success(await this.concertsService.findOne(id));
  }
}
