import { getRepositoryToken } from '@nestjs/typeorm';
import { Test } from '@nestjs/testing';
import { Repository, SelectQueryBuilder } from 'typeorm';

import { ReservationLogAction } from '../../../src/common/enums/reservation-log-action.enum';
import { Concert } from '../../../src/modules/concerts/entities/concert.entity';
import { DashboardService } from '../../../src/modules/dashboard/dashboard.service';
import { ReservationLog } from '../../../src/modules/reservations/entities/reservation-log.entity';

describe('DashboardService', () => {
  let service: DashboardService;
  let concertsRepository: jest.Mocked<Repository<Concert>>;
  let reservationLogsRepository: jest.Mocked<Repository<ReservationLog>>;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        DashboardService,
        {
          provide: getRepositoryToken(Concert),
          useValue: {
            sum: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(ReservationLog),
          useValue: {
            createQueryBuilder: jest.fn(),
          },
        },
      ],
    }).compile();

    service = moduleRef.get(DashboardService);
    concertsRepository = moduleRef.get(getRepositoryToken(Concert));
    reservationLogsRepository = moduleRef.get(getRepositoryToken(ReservationLog));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('counts cancellations only for non-deleted concerts', async () => {
    const queryBuilder = createQueryBuilder(3);
    concertsRepository.sum
      .mockResolvedValueOnce(100)
      .mockResolvedValueOnce(40);
    reservationLogsRepository.createQueryBuilder.mockReturnValue(
      queryBuilder as unknown as SelectQueryBuilder<ReservationLog>,
    );

    const result = await service.getStats();

    expect(result).toEqual({
      totalSeats: 100,
      reservedSeats: 40,
      cancelledCount: 3,
    });
    expect(reservationLogsRepository.createQueryBuilder).toHaveBeenCalledWith('log');
    expect(queryBuilder.innerJoin).toHaveBeenCalledWith('log.concert', 'concert');
    expect(queryBuilder.where).toHaveBeenCalledWith('log.action = :action', {
      action: ReservationLogAction.CANCEL,
    });
    expect(queryBuilder.andWhere).toHaveBeenCalledWith('concert.deleted_at IS NULL');
  });

  function createQueryBuilder(count: number) {
    return {
      innerJoin: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getCount: jest.fn().mockResolvedValue(count),
    };
  }
});
