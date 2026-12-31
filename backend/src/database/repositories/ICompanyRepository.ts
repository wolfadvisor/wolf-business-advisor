import { Repository, DataSource } from 'typeorm';
import { CompanyEntity } from '../entities/CompanyEntity';

export interface ICompanyRepository {
  findById(id: string): Promise<CompanyEntity | null>;
  findByName(name: string): Promise<CompanyEntity | null>;
  findAll(): Promise<CompanyEntity[]>;
  create(company: Partial<CompanyEntity>): Promise<CompanyEntity>;
  update(id: string, updates: Partial<CompanyEntity>): Promise<CompanyEntity | null>;
  delete(id: string): Promise<void>;
  existsBy(fields: object): Promise<boolean>;
}

export class CompanyRepository implements ICompanyRepository {
  private repository: Repository<CompanyEntity>;

  constructor(dataSource: DataSource) {
    this.repository = dataSource.getRepository(CompanyEntity);
  }

  async findById(id: string): Promise<CompanyEntity | null> {
    return this.repository.findOneBy({ id });
  }

  async findByName(name: string): Promise<CompanyEntity | null> {
    return this.repository.findOneBy({ name });
  }

  async findAll(): Promise<CompanyEntity[]> {
    return this.repository.find();
  }

  async create(company: Partial<CompanyEntity>): Promise<CompanyEntity> {
    const newCompany = this.repository.create(company);
    return this.repository.save(newCompany);
  }

  async update(id: string, updates: Partial<CompanyEntity>): Promise<CompanyEntity | null> {
    await this.repository.update(id, updates);
    return this.repository.findOneBy({ id });
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  async existsBy(fields: object): Promise<boolean> {
    const existing = await this.repository.existsBy(fields);
    return !!existing;
  }
}