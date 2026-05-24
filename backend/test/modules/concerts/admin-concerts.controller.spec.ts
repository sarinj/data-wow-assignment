import { Test } from '@nestjs/testing';

import { ApiResponseDto } from '../../../src/common/dto/api-response.dto';
import { AdminConcertsController } from '../../../src/modules/concerts/admin-concerts.controller';
import { ConcertsService } from '../../../src/modules/concerts/concerts.service';
import { ConcertResponseDto } from '../../../src/modules/concerts/dto/concert-response.dto';

describe('AdminConcertsController', () => {
  let controller: AdminConcertsController;
  let service: jest.Mocked<ConcertsService>;

  const concert: ConcertResponseDto = {
    id: '6a4cf35f-4573-4c6f-8917-82f67db16e19',
    name: 'Free Night Live',
    description: 'A free concert night with local artists.',
    totalSeats: 100,
    reservedSeats: 0,
    availableSeats: 100,
    createdAt: new Date('2026-05-20T00:00:00.000Z'),
    updatedAt: new Date('2026-05-20T00:00:00.000Z'),
  };

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [AdminConcertsController],
      providers: [
        {
          provide: ConcertsService,
          useValue: {
            create: jest.fn(),
            delete: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = moduleRef.get(AdminConcertsController);
    service = moduleRef.get(ConcertsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('creates a concert and wraps it in the API response envelope', async () => {
    const dto = {
      name: concert.name,
      description: concert.description,
      totalSeats: concert.totalSeats,
    };
    service.create.mockResolvedValue(concert);

    const result = await controller.create(dto);

    expect(result).toEqual(ApiResponseDto.success(concert));
    expect(service.create).toHaveBeenCalledWith(dto);
  });

  it('deletes a concert by id', async () => {
    service.delete.mockResolvedValue(undefined);

    await expect(controller.delete(concert.id)).resolves.toBeUndefined();
    expect(service.delete).toHaveBeenCalledWith(concert.id);
  });
});

