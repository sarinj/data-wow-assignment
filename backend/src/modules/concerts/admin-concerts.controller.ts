import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { ApiEndpointDocs } from '../../common/decorators/api-envelope.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { ApiResponseDto } from '../../common/dto/api-response.dto';
import { Role } from '../../common/enums/role.enum';
import { ConcertsService } from './concerts.service';
import { ConcertResponseDto } from './dto/concert-response.dto';
import { CreateConcertDto } from './dto/create-concert.dto';

@ApiTags('Admin Concerts')
@Controller('admin/concerts')
@Roles(Role.ADMIN)
export class AdminConcertsController {
  constructor(private readonly concertsService: ConcertsService) {}

  @Post()
  @ApiEndpointDocs({
    summary: 'Create a concert listing',
    bearerAuth: true,
    body: CreateConcertDto,
    response: {
      status: 'created',
      type: ConcertResponseDto,
      description: 'Concert created.',
    },
    errors: [400, 401, 403, 500],
  })
  async create(@Body() dto: CreateConcertDto): Promise<ApiResponseDto<ConcertResponseDto>> {
    return ApiResponseDto.success(await this.concertsService.create(dto));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiEndpointDocs({
    summary: 'Soft delete a concert listing',
    bearerAuth: true,
    params: [
      {
        name: 'id',
        format: 'uuid',
        example: '6a4cf35f-4573-4c6f-8917-82f67db16e19',
      },
    ],
    response: {
      status: 'empty',
      description: 'Concert deleted.',
    },
    errors: [400, 401, 403, 404, 500],
  })
  delete(@Param('id', new ParseUUIDPipe()) id: string): Promise<void> {
    return this.concertsService.delete(id);
  }
}
