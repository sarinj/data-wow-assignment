import { MigrationInterface, QueryRunner } from 'typeorm';

export class UseTimestamptzForAuditColumns1779693695728 implements MigrationInterface {
  name = 'UseTimestamptzForAuditColumns1779693695728';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await this.toTimestamptz(queryRunner, 'users', 'created_at');
    await this.toTimestamptz(queryRunner, 'users', 'updated_at');
    await this.toTimestamptz(queryRunner, 'concerts', 'created_at');
    await this.toTimestamptz(queryRunner, 'concerts', 'updated_at');
    await this.toTimestamptz(queryRunner, 'concerts', 'deleted_at');
    await this.toTimestamptz(queryRunner, 'reservations', 'created_at');
    await this.toTimestamptz(queryRunner, 'reservations', 'updated_at');
    await this.toTimestamptz(queryRunner, 'reservation_logs', 'created_at');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await this.toTimestamp(queryRunner, 'reservation_logs', 'created_at');
    await this.toTimestamp(queryRunner, 'reservations', 'updated_at');
    await this.toTimestamp(queryRunner, 'reservations', 'created_at');
    await this.toTimestamp(queryRunner, 'concerts', 'deleted_at');
    await this.toTimestamp(queryRunner, 'concerts', 'updated_at');
    await this.toTimestamp(queryRunner, 'concerts', 'created_at');
    await this.toTimestamp(queryRunner, 'users', 'updated_at');
    await this.toTimestamp(queryRunner, 'users', 'created_at');
  }

  private async toTimestamptz(
    queryRunner: QueryRunner,
    tableName: string,
    columnName: string,
  ): Promise<void> {
    if (!(await queryRunner.hasTable(tableName))) {
      return;
    }

    return queryRunner.query(`
      ALTER TABLE "${tableName}"
      ALTER COLUMN "${columnName}" TYPE TIMESTAMP WITH TIME ZONE
      USING "${columnName}" AT TIME ZONE 'UTC'
    `);
  }

  private async toTimestamp(
    queryRunner: QueryRunner,
    tableName: string,
    columnName: string,
  ): Promise<void> {
    if (!(await queryRunner.hasTable(tableName))) {
      return;
    }

    return queryRunner.query(`
      ALTER TABLE "${tableName}"
      ALTER COLUMN "${columnName}" TYPE TIMESTAMP
      USING "${columnName}" AT TIME ZONE 'UTC'
    `);
  }
}
