import dotenv from 'dotenv';
import { join } from 'node:path';
import { DataSource, type DataSourceOptions } from 'typeorm';

dotenv.config();

function getRequiredEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Environment variable ${name} is not configured`);
  }

  return value;
}

const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',

  host: getRequiredEnv('DB_HOST'),
  port: Number(getRequiredEnv('DB_PORT')),
  username: getRequiredEnv('DB_USERNAME'),
  password: getRequiredEnv('DB_PASSWORD'),
  database: getRequiredEnv('DB_DATABASE'),

  entities: [
    join(__dirname, 'entities', '**', '*.entity.{js,ts}'),
    join(__dirname, 'entities', '**', 'CompanyEntity.{js,ts}'),
  ],

  migrations: [join(__dirname, 'migrations', '*.{js,ts}')],

  migrationsTableName: 'typeorm_migrations',

  synchronize: false,
  migrationsRun: false,
  logging: false,
};

const dataSource = new DataSource(dataSourceOptions);

export default dataSource;
