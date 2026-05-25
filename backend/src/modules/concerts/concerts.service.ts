import { Injectable, NotFoundException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { DataSource, EntityManager } from 'typeorm';

import { ApiResponseDto } from '../../common/dto/api-response.dto';
import { PaginationQueryDto, toPaginationOptions } from '../../common/dto/pagination-query.dto';
import { ReservationLogAction } from '../../common/enums/reservation-log-action.enum';
import { ReservationStatus } from '../../common/enums/reservation-status.enum';
import { ReservationLog } from '../reservations/entities/reservation-log.entity';
import { Reservation } from '../reservations/entities/reservation.entity';
import { ConcertResponseDto } from './dto/concert-response.dto';
import { CreateConcertDto } from './dto/create-concert.dto';
import { ConcertsRepository } from './concerts.repository';
import { Concert } from './entities/concert.entity';

@Injectable()
export class ConcertsService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly concertsRepository: ConcertsRepository,
  ) {}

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
    await this.dataSource.transaction((manager) =>
      this.deleteWithReservationCancellations(manager, id),
    );
  }

  private async deleteWithReservationCancellations(
    manager: EntityManager,
    id: string,
  ): Promise<void> {
    const concert = await manager.findOne(Concert, {
      where: { id },
      lock: {
        mode: 'pessimistic_write',
      },
    });

    if (!concert) {
      throw new NotFoundException('Concert not found');
    }

    const activeReservations = await manager
      .getRepository(Reservation)
      .createQueryBuilder('reservation')
      .setLock('pessimistic_write')
      .innerJoinAndSelect('reservation.user', 'user')
      .where('reservation.concert_id = :concertId', { concertId: id })
      .andWhere('reservation.status = :status', {
        status: ReservationStatus.RESERVED,
      })
      .andWhere('reservation.cancelled_at IS NULL')
      .getMany();

    if (activeReservations.length) {
      const cancelledAt = new Date();

      activeReservations.forEach((reservation) => {
        reservation.status = ReservationStatus.CANCELLED;
        reservation.cancelledAt = cancelledAt;
      });

      await manager.save(Reservation, activeReservations);
      await manager.save(
        ReservationLog,
        activeReservations.map((reservation) =>
          manager.create(ReservationLog, {
            reservationId: reservation.id,
            userId: reservation.userId,
            concertId: concert.id,
            userFullName: reservation.user.fullName,
            userEmail: reservation.user.email,
            concertName: concert.name,
            action: ReservationLogAction.CANCEL,
          }),
        ),
      );
    }

    concert.reservedSeats = 0;
    await manager.save(Concert, concert);
    await manager.softDelete(Concert, id);
  }

  private toResponse(concert: object): ConcertResponseDto {
    return plainToInstance(ConcertResponseDto, concert, {
      excludeExtraneousValues: true,
    });
  }
}
