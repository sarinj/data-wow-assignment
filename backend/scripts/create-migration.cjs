const fs = require('node:fs');
const path = require('node:path');

const migrationName = process.argv[2];

if (!migrationName) {
  console.error('Usage: npm run migration:create -- MigrationName');
  process.exit(1);
}

const safeName = migrationName
  .replace(/[^a-zA-Z0-9]+/g, ' ')
  .trim()
  .split(/\s+/)
  .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
  .join('');

if (!safeName) {
  console.error('Migration name must contain at least one letter or number.');
  process.exit(1);
}

const migrationsDir = path.resolve(__dirname, '..', 'src', 'migrations');
const timestamp = Date.now();
const fileName = `${timestamp}-${safeName}.ts`;
const filePath = path.join(migrationsDir, fileName);
const className = `${safeName}${timestamp}`;

const content = `import { MigrationInterface, QueryRunner } from 'typeorm';

export class ${className} implements MigrationInterface {
  name = '${className}';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(\`\`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(\`\`);
  }
}
`;

fs.mkdirSync(migrationsDir, { recursive: true });
fs.writeFileSync(filePath, content, { flag: 'wx' });

console.log(`Created migration: ${path.relative(process.cwd(), filePath)}`);
