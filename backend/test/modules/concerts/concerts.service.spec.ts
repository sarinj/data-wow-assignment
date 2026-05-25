import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { DataSource, EntityManager, SelectQueryBuilder } from 'typeorm';

import { ReservationLogAction } from '../../../src/common/enums/reservation-log-action.enum';
import { ReservationStatus } from '../../../src/common/enums/reservation-status.enum';
import { Role } from '../../../src/common/enums/role.enum';
import { ConcertsRepository } from '../../../src/modules/concerts/concerts.repository';
import { ConcertsService } from '../../../src/modules/concerts/concerts.service';
import { Concert } from '../../../src/modules/concerts/entities/concert.entity';
import { ReservationLog } from '../../../src/modules/reservations/entities/reservation-log.entity';
import { Reservation } from '../../../src/modules/reservations/entities/reservation.entity';

describe('ConcertsService', () => {
  let service: ConcertsService;
  let dataSource: jest.Mocked<DataSource>;
  let repository: jest.Mocked<ConcertsRepository>;

  const concert: Concert = {
    id: '6a4cf35f-4573-4c6f-8917-82f67db16e19',
    name: 'Free Night Live',
    description: 'A free concert night with local artists.',
    totalSeats: 100,
    reservedSeats: 0,
    reservations: [],
    createdAt: new Date('2026-05-20T00:00:00.000Z'),
    updatedAt: new Date('2026-05-20T00:00:00.000Z'),
    deletedAt: null,
  };

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        ConcertsService,
        {
          provide: DataSource,
          useValue: {
            transaction: jest.fn(),
          },
        },
        {
          provide: ConcertsRepository,
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            findAll: jest.fn(),
            findById: jest.fn(),
          },
        },
      ],
    }).compile();

    service = moduleRef.get(ConcertsService);
    dataSource = moduleRef.get(DataSource);
    repository = moduleRef.get(ConcertsRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('creates a concert and returns availability', async () => {
    repository.create.mockReturnValue(concert);
    repository.save.mockResolvedValue(concert);

    const result = await service.create({
      name: concert.name,
      description: concert.description,
      totalSeats: concert.totalSeats,
    });

    expect(result.availableSeats).toBe(100);
    expect(repository.create).toHaveBeenCalledWith({
      name: concert.name,
      description: concert.description,
      totalSeats: concert.totalSeats,
    });
  });

  it('returns paginated concerts', async () => {
    repository.findAll.mockResolvedValue([[concert], 1]);

    const result = await service.findAll({ page: 2, limit: 5 });

    expect(result.data).toHaveLength(1);
    expect(result.meta).toEqual({
      page: 2,
      limit: 5,
      totalPage: 1,
      totalCount: 1,
    });
    expect(repository.findAll).toHaveBeenCalledWith({
      page: 2,
      limit: 5,
      skip: 5,
    });
  });

  it('finds one concert by id', async () => {
    repository.findById.mockResolvedValue(concert);

    const result = await service.findOne(concert.id);

    expect(result.id).toBe(concert.id);
    expect(result.availableSeats).toBe(100);
    expect(repository.findById).toHaveBeenCalledWith(concert.id);
  });

  it('throws NotFoundException when finding a missing concert', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(service.findOne(concert.id)).rejects.toThrow(NotFoundException);
  });

  it('deletes an existing concert and cancels active reservations', async () => {
    const concertWithSeats = { ...concert, reservedSeats: 1 };
    const activeReservation = createReservation();
    const { manager } = createManager({
      concert: concertWithSeats,
      activeReservations: [activeReservation],
    });
    mockTransaction(manager);

    await expect(service.delete(concert.id)).resolves.toBeUndefined();
    expect(manager.findOne).toHaveBeenCalledWith(Concert, {
      where: { id: concert.id },
      lock: {
        mode: 'pessimistic_write',
      },
    });
    expect(activeReservation.status).toBe(ReservationStatus.CANCELLED);
    expect(activeReservation.cancelledAt).toBeInstanceOf(Date);
    expect(concertWithSeats.reservedSeats).toBe(0);
    expect(manager.save).toHaveBeenCalledWith(Reservation, [activeReservation]);
    expect(manager.save).toHaveBeenCalledWith(
      ReservationLog,
      expect.arrayContaining([
        expect.objectContaining({
          reservationId: activeReservation.id,
          userId: activeReservation.userId,
          concertId: concert.id,
          userFullName: activeReservation.user.fullName,
          userEmail: activeReservation.user.email,
          concertName: concert.name,
          action: ReservationLogAction.CANCEL,
        }),
      ]),
    );
    expect(manager.save).toHaveBeenCalledWith(
      Concert,
      expect.objectContaining({ reservedSeats: 0 }),
    );
    expect(manager.softDelete).toHaveBeenCalledWith(Concert, concert.id);
  });

  it('throws NotFoundException when deleting a missing concert', async () => {
    const { manager } = createManager({
      concert: null,
      activeReservations: [],
    });
    mockTransaction(manager);

    await expect(service.delete(concert.id)).rejects.toThrow(NotFoundException);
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
    activeReservations: Reservation[];
  }): { manager: jest.Mocked<EntityManager>; queryBuilder: SelectQueryBuilder<Reservation> } {
    const queryBuilder = {
      setLock: jest.fn().mockReturnThis(),
      innerJoinAndSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getMany: jest.fn().mockResolvedValue(input.activeReservations),
    } as unknown as SelectQueryBuilder<Reservation>;

    const manager = {
      findOne: jest.fn().mockResolvedValue(input.concert),
      getRepository: jest.fn().mockReturnValue({
        createQueryBuilder: jest.fn().mockReturnValue(queryBuilder),
      }),
      create: jest.fn((_entity, data) => data),
      save: jest.fn((_entity, data) => Promise.resolve(data)),
      softDelete: jest.fn().mockResolvedValue({ affected: input.concert ? 1 : 0 }),
    } as unknown as jest.Mocked<EntityManager>;

    return { manager, queryBuilder };
  }

  function createReservation(): Reservation {
    return {
      id: '85264bec-7dbf-4a69-b971-006a04216c54',
      userId: 'b88f25c0-82aa-487d-a624-6339175c79e8',
      concertId: concert.id,
      status: ReservationStatus.RESERVED,
      cancelledAt: null,
      user: {
        id: 'b88f25c0-82aa-487d-a624-6339175c79e8',
        fullName: 'Sara John',
        email: 'user@example.com',
        passwordHash: 'hashed-password',
        role: Role.USER,
        reservations: [],
        createdAt: new Date('2026-05-20T00:00:00.000Z'),
        updatedAt: new Date('2026-05-20T00:00:00.000Z'),
      },
      concert,
      createdAt: new Date('2026-05-20T00:00:00.000Z'),
      updatedAt: new Date('2026-05-20T00:00:00.000Z'),
    };
  }
});
