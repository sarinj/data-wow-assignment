import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';

import { ConcertsRepository } from '../../../src/modules/concerts/concerts.repository';
import { ConcertsService } from '../../../src/modules/concerts/concerts.service';
import { Concert } from '../../../src/modules/concerts/entities/concert.entity';

describe('ConcertsService', () => {
  let service: ConcertsService;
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
          provide: ConcertsRepository,
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            findAll: jest.fn(),
            findById: jest.fn(),
            softDelete: jest.fn(),
          },
        },
      ],
    }).compile();

    service = moduleRef.get(ConcertsService);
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

  it('deletes an existing concert', async () => {
    repository.softDelete.mockResolvedValue(true);

    await expect(service.delete(concert.id)).resolves.toBeUndefined();
    expect(repository.softDelete).toHaveBeenCalledWith(concert.id);
  });

  it('throws NotFoundException when deleting a missing concert', async () => {
    repository.softDelete.mockResolvedValue(false);

    await expect(service.delete(concert.id)).rejects.toThrow(NotFoundException);
  });
});
