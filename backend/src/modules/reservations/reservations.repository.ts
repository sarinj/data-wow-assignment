import { Injectable } from "@nestjs/common"
import { InjectRepository } from "@nestjs/typeorm"
import { Repository } from "typeorm"

import { PaginationOptions } from "../../common/dto/pagination-query.dto"
import { ReservationStatus } from "../../common/enums/reservation-status.enum"
import { ReservationLog } from "./entities/reservation-log.entity"
import { Reservation } from "./entities/reservation.entity"

@Injectable()
export class ReservationsRepository {
  constructor(
    @InjectRepository(Reservation)
    private readonly repository: Repository<Reservation>,
    @InjectRepository(ReservationLog)
    private readonly logsRepository: Repository<ReservationLog>,
  ) {}

  findUserHistory(
    userId: string,
    pagination: PaginationOptions,
  ): Promise<[Reservation[], number]> {
    return this.repository
      .createQueryBuilder("reservation")
      .withDeleted()
      .leftJoinAndSelect("reservation.concert", "concert")
      .where("reservation.user_id = :userId", { userId })
      .orderBy("reservation.createdAt", "DESC")
      .addOrderBy("reservation.id", "DESC")
      .skip(pagination.skip)
      .take(pagination.limit)
      .getManyAndCount()
  }

  async findActiveConcertIdsByUser(userId: string): Promise<string[]> {
    const rows = await this.repository
      .createQueryBuilder("reservation")
      .select("reservation.concert_id", "concertId")
      .innerJoin("reservation.concert", "concert")
      .where("reservation.user_id = :userId", { userId })
      .andWhere("reservation.status = :status", {
        status: ReservationStatus.RESERVED,
      })
      .andWhere("reservation.cancelled_at IS NULL")
      .andWhere("concert.deleted_at IS NULL")
      .getRawMany<{ concertId: string }>()

    return rows.map((row) => row.concertId)
  }

  findAllHistory(
    pagination: PaginationOptions,
  ): Promise<[ReservationLog[], number]> {
    return this.logsRepository
      .createQueryBuilder("log")
      .orderBy("log.createdAt", "DESC")
      .skip(pagination.skip)
      .take(pagination.limit)
      .getManyAndCount()
  }

  findActiveByUserAndConcert(
    userId: string,
    concertId: string,
  ): Promise<Reservation | null> {
    return this.repository.findOne({
      where: {
        userId,
        concertId,
        status: ReservationStatus.RESERVED,
      },
    })
  }
}
