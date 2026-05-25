import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { DataSource, EntityManager, QueryFailedError } from 'typeorm';

import { ReservationLogAction } from '../../../src/common/enums/reservation-log-action.enum';
import { ReservationStatus } from '../../../src/common/enums/reservation-status.enum';
import { Role } from '../../../src/common/enums/role.enum';
import { AuthenticatedUser } from '../../../src/common/interfaces/authenticated-user.interface';
import { Concert } from '../../../src/modules/concerts/entities/concert.entity';
import { ReservationLog } from '../../../src/modules/reservations/entities/reservation-log.entity';
import { Reservation } from '../../../src/modules/reservations/entities/reservation.entity';
import { ReservationsRepository } from '../../../src/modules/reservations/reservations.repository';
import { ReservationsService } from '../../../src/modules/reservations/reservations.service';

describe('ReservationsService', () => {
  let service: ReservationsService;
  let dataSource: jest.Mocked<DataSource>;
  let repository: jest.Mocked<ReservationsRepository>;

  const user: AuthenticatedUser = {
    id: 'b88f25c0-82aa-487d-a624-6339175c79e8',
    fullName: 'Sara John',
    email: 'user@example.com',
    role: Role.USER,
    availableRoles: [Role.USER, Role.ADMIN],
  };

  const concertId = '6a4cf35f-4573-4c6f-8917-82f67db16e19';

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        ReservationsService,
        {
          provide: DataSource,
          useValue: {
            transaction: jest.fn(),
          },
        },
        {
          provide: ReservationsRepository,
          useValue: {
            findUserHistory: jest.fn(),
            findActiveConcertIdsByUser: jest.fn(),
            findAllHistory: jest.fn(),
          },
        },
      ],
    }).compile();

    service = moduleRef.get(ReservationsService);
    dataSource = moduleRef.get(DataSource);
    repository = moduleRef.get(ReservationsRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('reserves a seat with a pessimistic write lock', async () => {
    const concert = createConcert({ totalSeats: 10, reservedSeats: 0 });
    const manager = createManager({
      concert,
      activeReservation: null,
    });
    mockTransaction(manager);

    const result = await service.reserve(concertId, user);

    expect(result.status).toBe(ReservationStatus.RESERVED);
    expect(concert.reservedSeats).toBe(1);
    expect(manager.save).toHaveBeenCalledWith(
      ReservationLog,
      expect.objectContaining({
        action: ReservationLogAction.RESERVE,
        userFullName: user.fullName,
        userEmail: user.email,
        concertName: concert.name,
      }),
    );
    expect(manager.findOne).toHaveBeenCalledWith(Concert, {
      where: { id: concertId },
      lock: { mode: 'pessimistic_write' },
    });
    expect(manager.save).toHaveBeenCalledWith(
      Reservation,
      expect.objectContaining({
        concertId,
        userId: user.id,
        status: ReservationStatus.RESERVED,
      }),
    );
    expect(manager.save).toHaveBeenCalledWith(
      Concert,
      expect.objectContaining({
        reservedSeats: 1,
      }),
    );
  });

  it('rejects duplicate active reservations', async () => {
    const manager = createManager({
      concert: createConcert({ totalSeats: 10, reservedSeats: 1 }),
      activeReservation: createReservation(),
    });
    mockTransaction(manager);

    await expect(service.reserve(concertId, user)).rejects.toThrow(ConflictException);
  });

  it('throws when reserving a missing concert', async () => {
    const manager = createManager({
      concert: null,
      activeReservation: null,
    });
    mockTransaction(manager);

    await expect(service.reserve(concertId, user)).rejects.toThrow(NotFoundException);
  });

  it('rejects booking when the concert is full', async () => {
    const manager = createManager({
      concert: createConcert({ totalSeats: 1, reservedSeats: 1 }),
      activeReservation: null,
    });
    mockTransaction(manager);

    await expect(service.reserve(concertId, user)).rejects.toThrow(ConflictException);
  });

  it('maps unique reservation constraint violations to ConflictException', async () => {
    dataSource.transaction.mockRejectedValue(
      new QueryFailedError(
        'INSERT INTO reservations',
        [],
        { code: '23505' } as unknown as Error,
      ),
    );

    await expect(service.reserve(concertId, user)).rejects.toThrow(ConflictException);
  });

  it('cancels an active reservation and decrements reserved seats', async () => {
    const concert = createConcert({ totalSeats: 10, reservedSeats: 1 });
    const activeReservation = createReservation();
    const manager = createManager({ concert, activeReservation });
    mockTransaction(manager);

    const result = await service.cancel(concertId, user);

    expect(result.status).toBe(ReservationStatus.CANCELLED);
    expect(concert.reservedSeats).toBe(0);
    expect(activeReservation.cancelledAt).toBeInstanceOf(Date);
    expect(manager.save).toHaveBeenCalledWith(
      ReservationLog,
      expect.objectContaining({
        action: ReservationLogAction.CANCEL,
        userFullName: user.fullName,
        userEmail: user.email,
        concertName: concert.name,
      }),
    );
    expect(manager.save).toHaveBeenCalledWith(
      Reservation,
      expect.objectContaining({
        status: ReservationStatus.CANCELLED,
        cancelledAt: expect.any(Date),
      }),
    );
    expect(manager.save).toHaveBeenCalledWith(
      Concert,
      expect.objectContaining({
        reservedSeats: 0,
      }),
    );
  });

  it('does not decrement reserved seats below zero when cancelling', async () => {
    const concert = createConcert({ totalSeats: 10, reservedSeats: 0 });
    const activeReservation = createReservation();
    const manager = createManager({ concert, activeReservation });
    mockTransaction(manager);

    await service.cancel(concertId, user);

    expect(concert.reservedSeats).toBe(0);
    expect(manager.save).toHaveBeenCalledWith(
      Concert,
      expect.objectContaining({
        reservedSeats: 0,
      }),
    );
  });

  it('throws when cancelling a reservation for a missing concert', async () => {
    const manager = createManager({
      concert: null,
      activeReservation: createReservation(),
    });
    mockTransaction(manager);

    await expect(service.cancel(concertId, user)).rejects.toThrow(NotFoundException);
  });

  it('throws when cancelling a missing active reservation', async () => {
    const manager = createManager({
      concert: createConcert({ totalSeats: 10, reservedSeats: 0 }),
      activeReservation: null,
    });
    mockTransaction(manager);

    await expect(service.cancel(concertId, user)).rejects.toThrow(NotFoundException);
  });

  it('maps personal reservation history', async () => {
    repository.findUserHistory.mockResolvedValue([[createReservation()], 1]);

    const result = await service.findMine(user, { page: 1, limit: 10 });

    expect(result.data).toHaveLength(1);
    expect(result.meta).toEqual({
      page: 1,
      limit: 10,
      totalPage: 1,
      totalCount: 1,
    });
    expect(repository.findUserHistory).toHaveBeenCalledWith(user.id, {
      page: 1,
      limit: 10,
      skip: 0,
    });
  });

  it('loads active concert IDs for the current user', async () => {
    repository.findActiveConcertIdsByUser.mockResolvedValue([concertId]);

    const result = await service.findActiveConcertIds(user);

    expect(result).toEqual([concertId]);
    expect(repository.findActiveConcertIdsByUser).toHaveBeenCalledWith(user.id);
  });

  it('maps admin reservation history with pagination', async () => {
    repository.findAllHistory.mockResolvedValue([[createReservationLog()], 1]);

    const result = await service.findAllHistory({ page: 3, limit: 20 });

    expect(result.data).toHaveLength(1);
    expect(result.data[0].userFullName).toBe(user.fullName);
    expect(result.data[0].action).toBe(ReservationLogAction.RESERVE);
    expect(result.meta).toEqual({
      page: 3,
      limit: 20,
      totalPage: 1,
      totalCount: 1,
    });
    expect(repository.findAllHistory).toHaveBeenCalledWith({
      page: 3,
      limit: 20,
      skip: 40,
    });
  });

  function mockTransaction(manager: jest.Mocked<EntityManager>) {
    dataSource.transaction.mockImplementation(async (callbackOrIsolation, callbackMaybe) => {
      const callback =
        typeof callbackOrIsolation === 'function' ? callbackOrIsolation : callbackMaybe;

      if (!callback) {
        throw new Error('Missing transaction callback');
      }

      return callback(manager);
    });
  }

  function createManager(input: {
    concert: Concert | null;
    activeReservation: Reservation | null;
  }): jest.Mocked<EntityManager> {
    return {
      findOne: jest.fn((entity) => {
        if (entity === Concert) {
          return Promise.resolve(input.concert);
        }

        if (entity === Reservation) {
          return Promise.resolve(input.activeReservation);
        }

        return Promise.resolve(null);
      }),
      create: jest.fn((_entity, data) => ({
        id: '85264bec-7dbf-4a69-b971-006a04216c54',
        ...data,
        createdAt: new Date('2026-05-20T00:00:00.000Z'),
        updatedAt: new Date('2026-05-20T00:00:00.000Z'),
      })),
      save: jest.fn((_entity, data) => Promise.resolve(data)),
    } as unknown as jest.Mocked<EntityManager>;
  }

  function createConcert(input: { totalSeats: number; reservedSeats: number }): Concert {
    return {
      id: concertId,
      name: 'Free Night Live',
      description: 'A free concert night with local artists.',
      totalSeats: input.totalSeats,
      reservedSeats: input.reservedSeats,
      reservations: [],
      createdAt: new Date('2026-05-20T00:00:00.000Z'),
      updatedAt: new Date('2026-05-20T00:00:00.000Z'),
      deletedAt: null,
    };
  }

  function createReservation(): Reservation {
    return {
      id: '85264bec-7dbf-4a69-b971-006a04216c54',
      userId: user.id,
      concertId,
      status: ReservationStatus.RESERVED,
      cancelledAt: null,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        passwordHash: 'hashed-password',
        role: user.role,
        reservations: [],
        createdAt: new Date('2026-05-20T00:00:00.000Z'),
        updatedAt: new Date('2026-05-20T00:00:00.000Z'),
      },
      concert: createConcert({ totalSeats: 10, reservedSeats: 1 }),
      createdAt: new Date('2026-05-20T00:00:00.000Z'),
      updatedAt: new Date('2026-05-20T00:00:00.000Z'),
    };
  }

  function createReservationLog(): ReservationLog {
    return {
      id: '45444739-e87c-49a2-ad1a-75a9fabd2467',
      reservationId: '85264bec-7dbf-4a69-b971-006a04216c54',
      userId: user.id,
      concertId,
      userFullName: user.fullName,
      userEmail: user.email,
      concertName: 'Free Night Live',
      action: ReservationLogAction.RESERVE,
      reservation: createReservation(),
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        passwordHash: 'hashed-password',
        role: user.role,
        reservations: [],
        createdAt: new Date('2026-05-20T00:00:00.000Z'),
        updatedAt: new Date('2026-05-20T00:00:00.000Z'),
      },
      concert: createConcert({ totalSeats: 10, reservedSeats: 1 }),
      createdAt: new Date('2026-05-20T00:00:00.000Z'),
    };
  }
});
