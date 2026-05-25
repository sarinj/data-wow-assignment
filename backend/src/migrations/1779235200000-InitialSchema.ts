import { MigrationInterface, QueryRunner } from "typeorm"

export class InitialSchema1779235200000 implements MigrationInterface {
  name = "InitialSchema1779235200000"

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`)

    await queryRunner.query(
      `CREATE TYPE "public"."users_role_enum" AS ENUM('ADMIN', 'USER')`,
    )
    await queryRunner.query(
      `CREATE TYPE "public"."reservations_status_enum" AS ENUM('RESERVED', 'CANCELLED')`,
    )
    await queryRunner.query(
      `CREATE TYPE "public"."reservation_logs_action_enum" AS ENUM('RESERVE', 'CANCEL')`,
    )

    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "full_name" character varying(160) NOT NULL,
        "email" character varying NOT NULL,
        "password_hash" character varying NOT NULL,
        "role" "public"."users_role_enum" NOT NULL DEFAULT 'USER',
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_users_email" UNIQUE ("email"),
        CONSTRAINT "PK_users_id" PRIMARY KEY ("id")
      )
    `)

    await queryRunner.query(`
      CREATE TABLE "concerts" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "name" character varying(160) NOT NULL,
        "description" text NOT NULL,
        "total_seats" integer NOT NULL,
        "reserved_seats" integer NOT NULL DEFAULT 0,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "deleted_at" TIMESTAMP WITH TIME ZONE,
        CONSTRAINT "CHK_concerts_total_seats_positive" CHECK ("total_seats" > 0),
        CONSTRAINT "CHK_concerts_reserved_seats_valid" CHECK ("reserved_seats" >= 0 AND "reserved_seats" <= "total_seats"),
        CONSTRAINT "PK_concerts_id" PRIMARY KEY ("id")
      )
    `)

    await queryRunner.query(`
      CREATE TABLE "reservations" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "concert_id" uuid NOT NULL,
        "status" "public"."reservations_status_enum" NOT NULL DEFAULT 'RESERVED',
        "cancelled_at" TIMESTAMP WITH TIME ZONE,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_reservations_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_reservations_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
        CONSTRAINT "FK_reservations_concert" FOREIGN KEY ("concert_id") REFERENCES "concerts"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
      )
    `)

    await queryRunner.query(`
      CREATE TABLE "reservation_logs" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "reservation_id" uuid NOT NULL,
        "user_id" uuid NOT NULL,
        "concert_id" uuid NOT NULL,
        "user_full_name" character varying(160) NOT NULL,
        "user_email" character varying NOT NULL,
        "concert_name" character varying(160) NOT NULL,
        "action" "public"."reservation_logs_action_enum" NOT NULL,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_reservation_logs_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_reservation_logs_reservation" FOREIGN KEY ("reservation_id") REFERENCES "reservations"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
        CONSTRAINT "FK_reservation_logs_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
        CONSTRAINT "FK_reservation_logs_concert" FOREIGN KEY ("concert_id") REFERENCES "concerts"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
      )
    `)

    await queryRunner.query(
      `CREATE INDEX "IDX_reservations_user_id" ON "reservations" ("user_id")`,
    )
    await queryRunner.query(
      `CREATE INDEX "IDX_reservations_concert_id" ON "reservations" ("concert_id")`,
    )
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_reservations_active_user_concert" ON "reservations" ("user_id", "concert_id") WHERE "status" = 'RESERVED'`,
    )
    await queryRunner.query(
      `CREATE INDEX "IDX_reservation_logs_created_at_id" ON "reservation_logs" ("created_at", "id")`,
    )
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "public"."IDX_reservation_logs_created_at_id"`,
    )
    await queryRunner.query(`DROP TABLE "reservation_logs"`)
    await queryRunner.query(
      `DROP INDEX "public"."UQ_reservations_active_user_concert"`,
    )
    await queryRunner.query(`DROP INDEX "public"."IDX_reservations_concert_id"`)
    await queryRunner.query(`DROP INDEX "public"."IDX_reservations_user_id"`)
    await queryRunner.query(`DROP TABLE "reservations"`)
    await queryRunner.query(`DROP TABLE "concerts"`)
    await queryRunner.query(`DROP TABLE "users"`)
    await queryRunner.query(`DROP TYPE "public"."reservation_logs_action_enum"`)
    await queryRunner.query(`DROP TYPE "public"."reservations_status_enum"`)
    await queryRunner.query(`DROP TYPE "public"."users_role_enum"`)
  }
}
