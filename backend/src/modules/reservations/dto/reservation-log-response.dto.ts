import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

import { ReservationLogAction } from '../../../common/enums/reservation-log-action.enum';

export class ReservationLogResponseDto {
  @ApiProperty({ example: '45444739-e87c-49a2-ad1a-75a9fabd2467' })
  @Expose()
  id: string;

  @ApiProperty({ example: '85264bec-7dbf-4a69-b971-006a04216c54' })
  @Expose()
  reservationId: string;

  @ApiProperty({ example: 'b88f25c0-82aa-487d-a624-6339175c79e8' })
  @Expose()
  userId: string;

  @ApiProperty({ example: '6a4cf35f-4573-4c6f-8917-82f67db16e19' })
  @Expose()
  concertId: string;

  @ApiProperty({ example: 'Sara John' })
  @Expose()
  userFullName: string;

  @ApiProperty({ example: 'sara@example.com' })
  @Expose()
  userEmail: string;

  @ApiProperty({ example: 'Free Night Live' })
  @Expose()
  concertName: string;

  @ApiProperty({ enum: ReservationLogAction, example: ReservationLogAction.RESERVE })
  @Expose()
  action: ReservationLogAction;

  @ApiProperty({ example: '2026-05-20T00:00:00.000Z' })
  @Expose()
  createdAt: Date;
}
