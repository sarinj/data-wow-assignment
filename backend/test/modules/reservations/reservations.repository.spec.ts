import { getRepositoryToken } from '@nestjs/typeorm';
import { Test } from '@nestjs/testing';
import { Repository, SelectQueryBuilder } from 'typeorm';

import { ReservationStatus } from '../../../src/common/enums/reservation-status.enum';
import { ReservationLog } from '../../../src/modules/reservations/entities/reservation-log.entity';
import { Reservation } from '../../../src/modules/reservations/entities/reservation.entity';
import { ReservationsRepository } from '../../../src/modules/reservations/reservations.repository';

describe('ReservationsRepository', () => {
  let repository: ReservationsRepository;
  let reservationsRepository: jest.Mocked<Repository<Reservation>>;

  const userId = 'b88f25c0-82aa-487d-a624-6339175c79e8';
  const concertId = '6a4cf35f-4573-4c6f-8917-82f67db16e19';

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        ReservationsRepository,
        {
          provide: getRepositoryToken(Reservation),
          useValue: {
            createQueryBuilder: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(ReservationLog),
          useValue: {},
        },
      ],
    }).compile();

    repository = moduleRef.get(ReservationsRepository);
    reservationsRepository = moduleRef.get(getRepositoryToken(Reservation));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('finds active concert IDs for a user', async () => {
    const queryBuilder = createQueryBuilder([{ concertId }]);
    reservationsRepository.createQueryBuilder.mockReturnValue(
      queryBuilder as unknown as SelectQueryBuilder<Reservation>,
    );

    const result = await repository.findActiveConcertIdsByUser(userId);

    expect(result).toEqual([concertId]);
    expect(reservationsRepository.createQueryBuilder).toHaveBeenCalledWith('reservation');
    expect(queryBuilder.select).toHaveBeenCalledWith(
      'reservation.concert_id',
      'concertId',
    );
    expect(queryBuilder.innerJoin).toHaveBeenCalledWith(
      'reservation.concert',
      'concert',
    );
    expect(queryBuilder.where).toHaveBeenCalledWith(
      'reservation.user_id = :userId',
      { userId },
    );
    expect(queryBuilder.andWhere).toHaveBeenCalledWith(
      'reservation.status = :status',
      { status: ReservationStatus.RESERVED },
    );
    expect(queryBuilder.andWhere).toHaveBeenCalledWith(
      'reservation.cancelled_at IS NULL',
    );
    expect(queryBuilder.andWhere).toHaveBeenCalledWith(
      'concert.deleted_at IS NULL',
    );
  });

  function createQueryBuilder(rows: Array<{ concertId: string }>) {
    const queryBuilder = {
      select: jest.fn().mockReturnThis(),
      innerJoin: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getRawMany: jest.fn().mockResolvedValue(rows),
    };

    return queryBuilder;
  }
});
