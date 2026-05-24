import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose, Transform } from 'class-transformer';

import { ReservationStatus } from '../../../common/enums/reservation-status.enum';

export class ReservationResponseDto {
  @ApiProperty({ example: '85264bec-7dbf-4a69-b971-006a04216c54' })
  @Expose()
  id: string;

  @ApiProperty({ example: 'b88f25c0-82aa-487d-a624-6339175c79e8' })
  @Expose()
  userId: string;

  @ApiProperty({ example: '6a4cf35f-4573-4c6f-8917-82f67db16e19' })
  @Expose()
  concertId: string;

  @ApiProperty({ enum: ReservationStatus, example: ReservationStatus.RESERVED })
  @Expose()
  status: ReservationStatus;

  @ApiPropertyOptional({ example: 'user@example.com' })
  @Expose()
  @Transform(({ obj }) => obj.user?.email)
  userEmail?: string;

  @ApiPropertyOptional({ example: 'Sara John' })
  @Expose()
  @Transform(({ obj }) => obj.user?.fullName)
  userFullName?: string;

  @ApiPropertyOptional({ example: 'Free Night Live' })
  @Expose()
  @Transform(({ obj }) => obj.concert?.name)
  concertName?: string;

  @ApiProperty({ example: '2026-05-20T00:00:00.000Z' })
  @Expose()
  createdAt: Date;

  @ApiProperty({ example: '2026-05-20T00:00:00.000Z' })
  @Expose()
  updatedAt: Date;

  @ApiPropertyOptional({ example: null, nullable: true })
  @Expose()
  cancelledAt?: Date | null;
}
