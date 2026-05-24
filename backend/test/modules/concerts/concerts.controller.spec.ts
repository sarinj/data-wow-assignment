import { Test } from '@nestjs/testing';

import { ApiResponseDto } from '../../../src/common/dto/api-response.dto';
import { ConcertResponseDto } from '../../../src/modules/concerts/dto/concert-response.dto';
import { ConcertsController } from '../../../src/modules/concerts/concerts.controller';
import { ConcertsService } from '../../../src/modules/concerts/concerts.service';

describe('ConcertsController', () => {
  let controller: ConcertsController;
  let service: jest.Mocked<ConcertsService>;

  const concert: ConcertResponseDto = {
    id: '6a4cf35f-4573-4c6f-8917-82f67db16e19',
    name: 'Free Night Live',
    description: 'A free concert night with local artists.',
    totalSeats: 100,
    reservedSeats: 42,
    availableSeats: 58,
    createdAt: new Date('2026-05-20T00:00:00.000Z'),
    updatedAt: new Date('2026-05-20T00:00:00.000Z'),
  };

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [ConcertsController],
      providers: [
        {
          provide: ConcertsService,
          useValue: {
            findAll: jest.fn(),
            findOne: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = moduleRef.get(ConcertsController);
    service = moduleRef.get(ConcertsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('lists concerts with pagination query', async () => {
    const response = ApiResponseDto.paginated([concert], {
      page: 2,
      limit: 5,
      totalCount: 1,
    });
    service.findAll.mockResolvedValue(response);

    const result = await controller.findAll({ page: 2, limit: 5 });

    expect(result).toBe(response);
    expect(service.findAll).toHaveBeenCalledWith({ page: 2, limit: 5 });
  });

  it('wraps a concert lookup in the API response envelope', async () => {
    service.findOne.mockResolvedValue(concert);

    const result = await controller.findOne(concert.id);

    expect(result).toEqual(ApiResponseDto.success(concert));
    expect(service.findOne).toHaveBeenCalledWith(concert.id);
  });
});

