import { ApiProperty } from '@nestjs/swagger';

export class DashboardStatsResponseDto {
  @ApiProperty({ example: 1200 })
  totalSeats: number;

  @ApiProperty({ example: 340 })
  reservedSeats: number;

  @ApiProperty({ example: 12 })
  cancelledCount: number;
}
