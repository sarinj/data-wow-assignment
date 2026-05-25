import * as dotenv from 'dotenv';
import { DataSource } from 'typeorm';

dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env', override: false });

const isTsNode = __filename.endsWith('.ts');

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  entities: [isTsNode ? 'src/**/*.entity.ts' : 'dist/**/*.entity.js'],
  migrations: [isTsNode ? 'src/migrations/*.ts' : 'dist/migrations/*.js'],
  synchronize: false,
  migrationsRun: false,
});
