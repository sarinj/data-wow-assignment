import { Test } from '@nestjs/testing';

import { ApiResponseDto } from '../../../src/common/dto/api-response.dto';
import { ReservationLogAction } from '../../../src/common/enums/reservation-log-action.enum';
import { ReservationStatus } from '../../../src/common/enums/reservation-status.enum';
import { Role } from '../../../src/common/enums/role.enum';
import { AuthenticatedUser } from '../../../src/common/interfaces/authenticated-user.interface';
import { AdminReservationsController } from '../../../src/modules/reservations/admin-reservations.controller';
import { ReservationLogResponseDto } from '../../../src/modules/reservations/dto/reservation-log-response.dto';
import { ReservationResponseDto } from '../../../src/modules/reservations/dto/reservation-response.dto';
import { MyReservationsController } from '../../../src/modules/reservations/my-reservations.controller';
import { ReservationsController } from '../../../src/modules/reservations/reservations.controller';
import { ReservationsService } from '../../../src/modules/reservations/reservations.service';

describe('Reservation controllers', () => {
  let reservationsController: ReservationsController;
  let myReservationsController: MyReservationsController;
  let adminReservationsController: AdminReservationsController;
  let service: jest.Mocked<ReservationsService>;

  const user: AuthenticatedUser = {
    id: 'b88f25c0-82aa-487d-a624-6339175c79e8',
    fullName: 'Sara John',
    email: 'user@example.com',
    role: Role.USER,
    availableRoles: [Role.USER, Role.ADMIN],
  };

  const concertId = '6a4cf35f-4573-4c6f-8917-82f67db16e19';
  const reservation: ReservationResponseDto = {
    id: '85264bec-7dbf-4a69-b971-006a04216c54',
    userId: user.id,
    concertId,
    status: ReservationStatus.RESERVED,
    userEmail: user.email,
    userFullName: user.fullName,
    concertName: 'Free Night Live',
    createdAt: new Date('2026-05-20T00:00:00.000Z'),
    updatedAt: new Date('2026-05-20T00:00:00.000Z'),
    cancelledAt: null,
  };
  const log: ReservationLogResponseDto = {
    id: '45444739-e87c-49a2-ad1a-75a9fabd2467',
    reservationId: reservation.id,
    userId: user.id,
    concertId,
    userFullName: user.fullName,
    userEmail: user.email,
    concertName: reservation.concertName!,
    action: ReservationLogAction.RESERVE,
    createdAt: new Date('2026-05-20T00:00:00.000Z'),
  };

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [
        ReservationsController,
        MyReservationsController,
        AdminReservationsController,
      ],
      providers: [
        {
          provide: ReservationsService,
          useValue: {
            reserve: jest.fn(),
            cancel: jest.fn(),
            findMine: jest.fn(),
            findActiveConcertIds: jest.fn(),
            findAllHistory: jest.fn(),
          },
        },
      ],
    }).compile();

    reservationsController = moduleRef.get(ReservationsController);
    myReservationsController = moduleRef.get(MyReservationsController);
    adminReservationsController = moduleRef.get(AdminReservationsController);
    service = moduleRef.get(ReservationsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('reserves a concert for the current user', async () => {
    service.reserve.mockResolvedValue(reservation);

    const result = await reservationsController.reserve(concertId, user);

    expect(result).toEqual(ApiResponseDto.success(reservation));
    expect(service.reserve).toHaveBeenCalledWith(concertId, user);
  });

  it('cancels the current user reservation', async () => {
    const cancelledReservation = {
      ...reservation,
      status: ReservationStatus.CANCELLED,
      cancelledAt: new Date('2026-05-21T00:00:00.000Z'),
    };
    service.cancel.mockResolvedValue(cancelledReservation);

    const result = await reservationsController.cancel(concertId, user);

    expect(result).toEqual(ApiResponseDto.success(cancelledReservation));
    expect(service.cancel).toHaveBeenCalledWith(concertId, user);
  });

  it('lists the current user reservation history', async () => {
    const response = ApiResponseDto.paginated([reservation], {
      page: 1,
      limit: 10,
      totalCount: 1,
    });
    service.findMine.mockResolvedValue(response);

    const result = await myReservationsController.findMine(user, { page: 1, limit: 10 });

    expect(result).toBe(response);
    expect(service.findMine).toHaveBeenCalledWith(user, { page: 1, limit: 10 });
  });

  it('lists active reserved concert IDs for the current user', async () => {
    service.findActiveConcertIds.mockResolvedValue([concertId]);

    const result = await myReservationsController.findActiveConcertIds(user);

    expect(result).toEqual(ApiResponseDto.success([concertId]));
    expect(service.findActiveConcertIds).toHaveBeenCalledWith(user);
  });

  it('lists admin reservation audit history', async () => {
    const response = ApiResponseDto.paginated([log], {
      page: 2,
      limit: 5,
      totalCount: 1,
    });
    service.findAllHistory.mockResolvedValue(response);

    const result = await adminReservationsController.findAllHistory({ page: 2, limit: 5 });

    expect(result).toBe(response);
    expect(service.findAllHistory).toHaveBeenCalledWith({ page: 2, limit: 5 });
  });
});

