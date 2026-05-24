import { Injectable, NotFoundException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';

import { ApiResponseDto } from '../../common/dto/api-response.dto';
import { PaginationQueryDto, toPaginationOptions } from '../../common/dto/pagination-query.dto';
import { ConcertResponseDto } from './dto/concert-response.dto';
import { CreateConcertDto } from './dto/create-concert.dto';
import { ConcertsRepository } from './concerts.repository';

@Injectable()
export class ConcertsService {
  constructor(private readonly concertsRepository: ConcertsRepository) {}

  async create(dto: CreateConcertDto): Promise<ConcertResponseDto> {
    const concert = this.concertsRepository.create(dto);
    const saved = await this.concertsRepository.save(concert);
    return this.toResponse(saved);
  }

  async findAll(query: PaginationQueryDto): Promise<ApiResponseDto<ConcertResponseDto[]>> {
    const pagination = toPaginationOptions(query);
    const [concerts, totalCount] = await this.concertsRepository.findAll(pagination);

    return ApiResponseDto.paginated(
      concerts.map((concert) => this.toResponse(concert)),
      {
        page: pagination.page,
        limit: pagination.limit,
        totalCount,
      },
    );
  }

  async findOne(id: string): Promise<ConcertResponseDto> {
    const concert = await this.concertsRepository.findById(id);

    if (!concert) {
      throw new NotFoundException('Concert not found');
    }

    return this.toResponse(concert);
  }

  async delete(id: string): Promise<void> {
    const deleted = await this.concertsRepository.softDelete(id);

    if (!deleted) {
      throw new NotFoundException('Concert not found');
    }
  }

  private toResponse(concert: object): ConcertResponseDto {
    return plainToInstance(ConcertResponseDto, concert, {
      excludeExtraneousValues: true,
    });
  }
}
