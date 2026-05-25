import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { ReservationLogAction } from '../../../common/enums/reservation-log-action.enum';
import { Concert } from '../../concerts/entities/concert.entity';
import { User } from '../../users/entities/user.entity';
import { Reservation } from './reservation.entity';

@Entity({ name: 'reservation_logs' })
export class ReservationLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'reservation_id', type: 'uuid' })
  reservationId: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({ name: 'concert_id', type: 'uuid' })
  concertId: string;

  @Column({ name: 'user_full_name', length: 160 })
  userFullName: string;

  @Column({ name: 'user_email' })
  userEmail: string;

  @Column({ name: 'concert_name', length: 160 })
  concertName: string;

  @Column({
    type: 'enum',
    enum: ReservationLogAction,
  })
  action: ReservationLogAction;

  @ManyToOne(() => Reservation, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'reservation_id' })
  reservation: Reservation;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Concert, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'concert_id' })
  concert: Concert;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
