import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ReservationLogAction } from '../../common/enums/reservation-log-action.enum';
import { Concert } from '../concerts/entities/concert.entity';
import { ReservationLog } from '../reservations/entities/reservation-log.entity';
import { DashboardStatsResponseDto } from './dashboard-stats-response.dto';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Concert)
    private readonly concertsRepository: Repository<Concert>,
    @InjectRepository(ReservationLog)
    private readonly reservationLogsRepository: Repository<ReservationLog>,
  ) {}

  async getStats(): Promise<DashboardStatsResponseDto> {
    const [totalSeats, reservedSeats, cancelledCount] = await Promise.all([
      this.concertsRepository.sum('totalSeats', {}),
      this.concertsRepository.sum('reservedSeats', {}),
      this.reservationLogsRepository
        .createQueryBuilder('log')
        .innerJoin('log.concert', 'concert')
        .where('log.action = :action', { action: ReservationLogAction.CANCEL })
        .andWhere('concert.deleted_at IS NULL')
        .getCount(),
    ]);

    return {
      totalSeats: totalSeats ?? 0,
      reservedSeats: reservedSeats ?? 0,
      cancelledCount,
    };
  }
}
