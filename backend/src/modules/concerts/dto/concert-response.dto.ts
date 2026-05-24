import { ApiProperty } from '@nestjs/swagger';
import { Expose, Transform } from 'class-transformer';

export class ConcertResponseDto {
  @ApiProperty({ example: '6a4cf35f-4573-4c6f-8917-82f67db16e19' })
  @Expose()
  id: string;

  @ApiProperty({ example: 'Free Night Live' })
  @Expose()
  name: string;

  @ApiProperty({ example: 'A free concert night with local artists and limited seats.' })
  @Expose()
  description: string;

  @ApiProperty({ example: 100 })
  @Expose()
  totalSeats: number;

  @ApiProperty({ example: 42 })
  @Expose()
  reservedSeats: number;

  @ApiProperty({ example: 58 })
  @Expose()
  @Transform(({ obj }) => Math.max((obj.totalSeats ?? 0) - (obj.reservedSeats ?? 0), 0))
  availableSeats: number;

  @ApiProperty({ example: '2026-05-20T00:00:00.000Z' })
  @Expose()
  createdAt: Date;

  @ApiProperty({ example: '2026-05-20T00:00:00.000Z' })
  @Expose()
  updatedAt: Date;
}
