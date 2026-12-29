import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { IncotermEntity } from './entities/incoterm.entity';
import { IncotermCategory } from './enums/incoterm-category.enum';

const INCOTERMS_2020 = [
  { code: 'EXW', description: 'Ex Works' },
  { code: 'FCA', description: 'Free Carrier' },
  { code: 'CPT', description: 'Carriage Paid To' },
  { code: 'CIP', description: 'Carriage and Insurance Paid To' },
  { code: 'DAP', description: 'Delivered at Place' },
  { code: 'DPU', description: 'Delivered at Place Unloaded' },
  { code: 'DDP', description: 'Delivered Duty Paid' },
  { code: 'FAS', description: 'Free Alongside Ship' },
  { code: 'FOB', description: 'Free On Board' },
  { code: 'CFR', description: 'Cost and Freight' },
  { code: 'CIF', description: 'Cost, Insurance and Freight' },
];

async function runSeed(dataSource: DataSource): Promise<void> {
  if (dataSource.options.database !== 'commodities_db_testes_dev') {
    throw new Error('Seed permitido somente no banco de testes');
  }

  await dataSource
    .createQueryBuilder()
    .insert()
    .into(IncotermEntity)
    .values(
      INCOTERMS_2020.map((item) => ({
        ...item,
        category: IncotermCategory.GENERAL,
      })),
    )
    .orIgnore()
    .execute();
}

export { runSeed };
