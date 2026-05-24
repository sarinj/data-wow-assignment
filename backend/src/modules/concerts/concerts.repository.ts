import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { PaginationOptions } from '../../common/dto/pagination-query.dto';
import { Concert } from './entities/concert.entity';

interface CreateConcertData {
  name: string;
  description: string;
  totalSeats: number;
}

@Injectable()
export class ConcertsRepository {
  constructor(
    @InjectRepository(Concert)
    private readonly repository: Repository<Concert>,
  ) {}

  create(data: CreateConcertData): Concert {
    return this.repository.create({
      ...data,
      reservedSeats: 0,
    });
  }

  save(concert: Concert): Promise<Concert> {
    return this.repository.save(concert);
  }

  findAll(pagination: PaginationOptions): Promise<[Concert[], number]> {
    return this.repository.findAndCount({
      order: {
        createdAt: 'DESC',
      },
      skip: pagination.skip,
      take: pagination.limit,
    });
  }

  findById(id: string): Promise<Concert | null> {
    return this.repository.findOne({ where: { id } });
  }

  async softDelete(id: string): Promise<boolean> {
    const result = await this.repository.softDelete(id);
    return Boolean(result.affected);
  }
}
