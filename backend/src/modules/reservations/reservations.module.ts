import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Concert } from '../concerts/entities/concert.entity';
import { User } from '../users/entities/user.entity';
import { AdminReservationsController } from './admin-reservations.controller';
import { ReservationLog } from './entities/reservation-log.entity';
import { Reservation } from './entities/reservation.entity';
import { MyReservationsController } from './my-reservations.controller';
import { ReservationsController } from './reservations.controller';
import { ReservationsRepository } from './reservations.repository';
import { ReservationsService } from './reservations.service';

@Module({
  imports: [TypeOrmModule.forFeature([Reservation, ReservationLog, Concert, User])],
  controllers: [ReservationsController, MyReservationsController, AdminReservationsController],
  providers: [ReservationsRepository, ReservationsService],
})
export class ReservationsModule {}
