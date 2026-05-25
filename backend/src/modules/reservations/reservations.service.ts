import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { DataSource, EntityManager, QueryFailedError } from 'typeorm';

import { ApiResponseDto } from '../../common/dto/api-response.dto';
import { PaginationQueryDto, toPaginationOptions } from '../../common/dto/pagination-query.dto';
import { ReservationLogAction } from '../../common/enums/reservation-log-action.enum';
import { ReservationStatus } from '../../common/enums/reservation-status.enum';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { Concert } from '../concerts/entities/concert.entity';
import { ReservationLogResponseDto } from './dto/reservation-log-response.dto';
import { ReservationResponseDto } from './dto/reservation-response.dto';
import { ReservationLog } from './entities/reservation-log.entity';
import { Reservation } from './entities/reservation.entity';
import { ReservationsRepository } from './reservations.repository';

@Injectable()
export class ReservationsService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly reservationsRepository: ReservationsRepository,
  ) {}

  async reserve(concertId: string, user: AuthenticatedUser): Promise<ReservationResponseDto> {
    try {
      const reservation = await this.dataSource.transaction((manager) =>
        this.createReservationWithLock(manager, concertId, user),
      );

      return this.toResponse(reservation);
    } catch (error) {
      if (this.isUniqueViolation(error)) {
        throw new ConflictException('You already reserved this concert');
      }

      throw error;
    }
  }

  async cancel(concertId: string, user: AuthenticatedUser): Promise<ReservationResponseDto> {
    const reservation = await this.dataSource.transaction(async (manager) => {
      const concert = await this.findConcertForUpdate(manager, concertId);
      const activeReservation = await manager.findOne(Reservation, {
        where: {
          concertId,
          userId: user.id,
          status: ReservationStatus.RESERVED,
        },
        lock: {
          mode: 'pessimistic_write',
        },
      });

      if (!activeReservation) {
        throw new NotFoundException('Active reservation not found');
      }

      activeReservation.status = ReservationStatus.CANCELLED;
      activeReservation.cancelledAt = new Date();
      await manager.save(Reservation, activeReservation);

      concert.reservedSeats = Math.max(concert.reservedSeats - 1, 0);
      await manager.save(Concert, concert);
      await this.createReservationLog(
        manager,
        activeReservation,
        concert,
        user,
        ReservationLogAction.CANCEL,
      );

      activeReservation.concert = concert;
      activeReservation.user = this.toReservationUser(user);
      return activeReservation;
    });

    return this.toResponse(reservation);
  }

  async findMine(
    user: AuthenticatedUser,
    query: PaginationQueryDto,
  ): Promise<ApiResponseDto<ReservationResponseDto[]>> {
    const pagination = toPaginationOptions(query);
    const [reservations, totalCount] = await this.reservationsRepository.findUserHistory(
      user.id,
      pagination,
    );

    return ApiResponseDto.paginated(
      reservations.map((reservation) => this.toResponse(reservation)),
      {
        page: pagination.page,
        limit: pagination.limit,
        totalCount,
      },
    );
  }

  async findActiveConcertIds(user: AuthenticatedUser): Promise<string[]> {
    return this.reservationsRepository.findActiveConcertIdsByUser(user.id);
  }

  async findAllHistory(
    query: PaginationQueryDto,
  ): Promise<ApiResponseDto<ReservationLogResponseDto[]>> {
    const pagination = toPaginationOptions(query);
    const [logs, totalCount] =
      await this.reservationsRepository.findAllHistory(pagination);

    return ApiResponseDto.paginated(
      logs.map((log) => this.toLogResponse(log)),
      {
        page: pagination.page,
        limit: pagination.limit,
        totalCount,
      },
    );
  }

  private async createReservationWithLock(
    manager: EntityManager,
    concertId: string,
    user: AuthenticatedUser,
  ): Promise<Reservation> {
    const concert = await this.findConcertForUpdate(manager, concertId);
    const existingReservation = await manager.findOne(Reservation, {
      where: {
        concertId,
        userId: user.id,
        status: ReservationStatus.RESERVED,
      },
    });

    if (existingReservation) {
      throw new ConflictException('You already reserved this concert');
    }

    if (concert.reservedSeats >= concert.totalSeats) {
      throw new ConflictException('Concert is fully booked');
    }

    const reservation = manager.create(Reservation, {
      concertId,
      userId: user.id,
      status: ReservationStatus.RESERVED,
    });
    await manager.save(Reservation, reservation);

    concert.reservedSeats += 1;
    await manager.save(Concert, concert);
    await this.createReservationLog(
      manager,
      reservation,
      concert,
      user,
      ReservationLogAction.RESERVE,
    );

    reservation.concert = concert;
    reservation.user = this.toReservationUser(user);
    return reservation;
  }

  private async findConcertForUpdate(manager: EntityManager, concertId: string): Promise<Concert> {
    const concert = await manager.findOne(Concert, {
      where: { id: concertId },
      lock: {
        mode: 'pessimistic_write',
      },
    });

    if (!concert) {
      throw new NotFoundException('Concert not found');
    }

    return concert;
  }

  private toResponse(reservation: object): ReservationResponseDto {
    return plainToInstance(ReservationResponseDto, reservation, {
      excludeExtraneousValues: true,
    });
  }

  private toLogResponse(log: object): ReservationLogResponseDto {
    return plainToInstance(ReservationLogResponseDto, log, {
      excludeExtraneousValues: true,
    });
  }

  private async createReservationLog(
    manager: EntityManager,
    reservation: Reservation,
    concert: Concert,
    user: AuthenticatedUser,
    action: ReservationLogAction,
  ): Promise<void> {
    const log = manager.create(ReservationLog, {
      reservationId: reservation.id,
      userId: user.id,
      concertId: concert.id,
      userFullName: user.fullName,
      userEmail: user.email,
      concertName: concert.name,
      action,
    });

    await manager.save(ReservationLog, log);
  }

  private toReservationUser(user: AuthenticatedUser): Reservation['user'] {
    const now = new Date();

    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      passwordHash: '',
      role: user.role,
      reservations: [],
      createdAt: now,
      updatedAt: now,
    };
  }

  private isUniqueViolation(error: unknown): boolean {
    return error instanceof QueryFailedError && error.driverError?.code === '23505';
  }
}
