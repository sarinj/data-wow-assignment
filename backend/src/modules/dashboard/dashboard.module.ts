import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Concert } from '../concerts/entities/concert.entity';
import { ReservationLog } from '../reservations/entities/reservation-log.entity';
import { AdminDashboardController } from './admin-dashboard.controller';
import { DashboardService } from './dashboard.service';

@Module({
  imports: [TypeOrmModule.forFeature([Concert, ReservationLog])],
  controllers: [AdminDashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
