# Planner: Design Patterns

## Purpose
Document the design patterns used throughout the Wolf Business Advisor API project, focusing on TypeORM, NestJS, and general architectural patterns that ensure maintainability, testability, and consistency across the codebase.

## 1. Repository Pattern

### Overview
Abstracts database operations behind a repository interface, separating the data access layer from the business logic layer.

### Benefits
- Decouples business logic from database specifics
- Enables easier unit testing with mock repositories
- Centralizes query logic and prevents duplication
- Supports multiple database backends in the future

### Implementation Example

```typescript
// src/database/repositories/CompanyRepository.ts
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
```

### Usage in Services

```typescript
// src/modules/companies/companies.service.ts
import { Injectable } from '@nestjs/common';
import { ICompanyRepository } from '../database/repositories/CompanyRepository';

@Injectable()
export class CompaniesService {
  constructor(
    private readonly companyRepository: ICompanyRepository,
  ) {}

  async findOne(id: string) {
    return this.companyRepository.findById(id);
  }

  async create(createCompanyDto: CreateCompanyDto) {
    // Validation...
    return this.companyRepository.create({
      name: createCompanyDto.name,
      // other fields...
    });
  }
}
```

## 2. Service Pattern

### Overview
Encapsulates business logic in services, keeping controllers thin and focused on HTTP concerns only.

### Benefits
- Single responsibility principle
- Reusable business logic across endpoints
- Easy to test services independently
- Clear separation of concerns

### Implementation

```typescript
// src/modules/companies/companies.service.ts
@Injectable()
export class CompaniesService {
  private readonly companies: CompanyEntity[] = [];

  async findAll(): Promise<CompanyEntity[]> {
    return this.companiesRepository.findAll();
  }

  async findOne(id: string): Promise<CompanyEntity | null> {
    return this.companiesRepository.findById(id);
  }

  async create(data: CreateCompanyDto): Promise<CompanyEntity> {
    // Business validation
    if (await this.companiesRepository.findByName(data.name)) {
      throw new ConflictException('Company name already exists');
    }
    
    return this.companiesRepository.create({
      ...data,
      createdAt: new Date(),
    });
  }

  async update(id: string, data: UpdateCompanyDto): Promise<CompanyEntity> {
    const existing = await this.companiesRepository.findById(id);
    if (!existing) {
      throw new NotFoundException('Company not found');
    }
    
    return this.companiesRepository.update(id, data);
  }

  async remove(id: string): Promise<void> {
    const existing = await this.companiesRepository.findById(id);
    if (!existing) {
      throw new NotFoundException('Company not found');
    }
    
    // Check for related records before deletion
    if (existing.clients.length > 0) {
      throw new ConflictException('Cannot delete company with associated clients');
    }
    
    await this.companiesRepository.delete(id);
  }
}
```

## 3. DTO Pattern

### Overview
Data Transfer Objects define the shape of data going to/from API endpoints, providing validation and normalization.

### Benefits
- Input validation using class-validator
- Output transformation using class-transformer
- Clear API contract
- Prevents transferring unnecessary data

### Implementation

```typescript
// src/modules/companies/dto/create-company.dto.ts
import { IsString, IsOptional, IsUUID, IsNotEmpty } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateCompanyDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsOptional()
  @Transform(({ value }) => value?.trim())
  address?: string;

  @IsString()
  @IsOptional()
  @Transform(({ value }) => value?.trim())
  country?: string;

  @IsString()
  @IsOptional()
  @Transform(({ value }) => value?.trim())
  companyRegistrationNumber?: string;

  @IsString()
  @IsOptional()
  @Transform(({ value }) => value?.trim())
  taxNumber?: string;

  @IsString()
  @IsOptional()
  @IsEmail()
  email?: string;

  @IsString()
  @IsOptional()
  @Transform(({ value }) => value?.trim())
  phone?: string;
}
```

### Validation Decorators

```typescript
// src/resources/validators/email-eh-unico.validator.ts
import { validate, ValidationError } from 'class-validator';
import { getRepository } from 'typeorm';
import { CompanyEntity } from '../database/entities/CompanyEntity';

export class EmailEhUnicoValidator {
  async validate(value: string): Promise<boolean> {
    const companyRepository = getRepository(CompanyEntity);
    const existingCompany = await companyRepository.findOne({
      where: { email: value },
    });
    return !existingCompany;
  }

  defaultMessage(): string {
    return 'Email already exists';
  }
}
```

## 4. Entity-Pattern (TypeORM)

### Overview
TypeORM entities map directly to database tables, following the active record pattern with some repository-like characteristics.

### Key Conventions in This Project

1. **UUID Primary Keys**: All entities use `@PrimaryGeneratedColumn('uuid')` with `gen_random_uuid()`
2. **Snake Case to Camel Case**: Columns use snake_case in DB, accessed as camelCase in TypeScript
3. **Explicit @JoinColumn**: All foreign keys have explicit join columns
4. **Enum Mapping**: PostgreSQL enums mapped using `@Column({ type: 'enum', enum: [...] })`
5. **Numeric Precision**: `numeric(15,2)` preserved as `string` to avoid floating point issues
6. **Timestamps**: `created_at` and `updated_at` managed via `@CreateDateColumn` and `@UpdateDateColumn`

### Example Entity Pattern

```typescript
@Entity({ name: 'contracts' })
export class ContractEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'total_volume', type: 'numeric', precision: 15, scale: 2 })
  totalVolume!: string;

  @Column({ name: 'contract_type', type: 'enum', enum: ['Sugar/Grain', 'Fuel'] })
  contractType!: string;

  @Column({
    name: 'incoterm_id',
    type: 'uuid',
    nullable: true,
  })
  incotermId!: string | null;

  @ManyToOne(() => IncotermEntity, (incoterm) => incoterm.contracts)
  @JoinColumn({ name: 'incoterm_id' })
  incoterm!: IncotermEntity | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz', nullable: true })
  updatedAt!: Date | null;
}
```

## 5. CQRS Pattern (Command Query Responsibility Segregation)

### Overview
Separates read and write operations into different classes/methods, optimizing each side independently.

### Benefits
- Read models can be optimized for specific queries
- Write models enforce business rules strictly
- Better performance for complex queries
- Clear separation of concerns

### Implementation

```typescript
// Command - Write operations
async createContract(createContractDto: CreateContractDto): Promise<ContractEntity> {
  // Validate business rules
  // Persist to database
  return this.contractRepository.create({ ...createContractDto, status: 'Draft' });
}

// Query - Read operations
async findContractsByClient(clientId: string): Promise<ContractEntity[]> {
  return this.contractRepository.findBy({
    client: { id: clientId },
    status: 'Active',
  });
}
```

## 6. Middleware Pattern

### Overview
NestJS middleware for cross-cutting concerns like authentication, logging, validation, and error handling.

### Benefits
- Reusable concerns across routes
- Centralized error handling
- Request/response transformation
- Logging and monitoring

### Implementation

```typescript
// src/middlewares/logger.middleware.ts
import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  use(request: Request, response: Response, next: NextFunction) {
    console.log(`[${new Date().toISOString()}] ${request.method} ${request.url}`);
    console.log('Body:', request.body);
    
    response.on('finish', () => {
      console.log(`[Response] Status: ${response.statusCode}`);
    });
    
    next();
  }
}
```

### Global Middleware Registration

```typescript
// src/main.ts
const app = await NestFactory.create(AppModule);
app.use(app.get(LoggerMiddleware));
app.enableCors();
await app.listen(3000);
```

### Currently Implemented
- **LoggerMiddleware**: Registered globally in `src/main.ts`, logs all incoming requests with method, URL, and timestamp, plus response status code on completion.

## 7. Factory Pattern

### Overview
Creates objects without specifying the exact class of object that will be created, useful for creating entity instances with default values.

### Benefits
- Centralized object creation
- Default values and invariants
- Easy to change creation logic
- Testability

### Implementation

```typescript
// src/database/factories/CompanyFactory.ts
import { CompanyEntity } from '../entities/CompanyEntity';

export class CompanyFactory {
  static create(overrides: Partial<CompanyEntity> = {}): CompanyEntity {
    return {
      id: overrides.id || randomUUID(),
      name: overrides.name || 'Default Company',
      address: overrides.address || null,
      country: overrides.country || null,
      companyRegistrationNumber: overrides.companyRegistrationNumber || null,
      taxNumber: overrides.taxNumber || null,
      email: overrides.email || null,
      phone: overrides.phone || null,
      createdAt: overrides.createdAt || new Date(),
      ...overrides,
    } as CompanyEntity;
  }
}
```

### Usage

```typescript
// In tests or seeding
const company = CompanyFactory.create({
  name: 'Test Company',
  email: 'test@test.com',
});
```

## 8. Strategy Pattern

### Overview
Defines a family of algorithms, encapsulates each one, and makes them interchangeable. Useful for handling different contract types, payment methods, or incoterm calculations.

### Benefits
- Open/closed principle compliant
- Easy to add new strategies
- Decouples algorithm selection from usage
- Testable in isolation

### Implementation

```typescript
// src/modules/contracts/strategies/calculation/CommissionStrategy.ts
export interface CommissionCalculationStrategy {
  calculate(contract: ContractEntity): Promise<number>;
}

export class SugarGrainCommissionStrategy implements CommissionCalculationStrategy {
  async calculate(contract: ContractEntity): Promise<number> {
    // Specific calculation for sugar/grain contracts
    return contract.totalVolume * contract.unitPrice * 0.05; // 5% commission
  }
}

export class FuelCommissionStrategy implements CommissionCalculationStrategy {
  async calculate(contract: ContractEntity): Promise<number> {
    // Specific calculation for fuel contracts
    return contract.totalVolume * contract.unitPrice * 0.08; // 8% commission
  }
}

// Usage in service
@Injectable()
export class ContractsService {
  private readonly strategies: Map<string, CommissionCalculationStrategy> = new Map();

  constructor(
    private readonly strategiesProvider: CommissionCalculationStrategy[],
  ) {
    this.strategiesProvider.forEach((strategy) => {
      // Strategy registration based on contract type
      this.strategies.set(strategy.constructor.name, strategy);
    });
  }

  async calculateCommission(contract: ContractEntity): Promise<number> {
    const strategy = this.strategies.get(contract.contractType);
    if (!strategy) {
      throw new Error('No commission strategy for this contract type');
    }
    return strategy.calculate(contract);
  }
}
```

## 9. Observer Pattern

### Overview
Objects called observers are notified when the state of a subject changes. Useful for audit trails, notifications, and side effects.

### Benefits
- Decouples subject from observers
- Dynamic addition/removal of observers
- Broadcast state changes to multiple interested parties
- Supports event-driven architecture

### Implementation

```typescript
// src/database/observers/CompanyObserver.ts
import { EntitySubscriberInterface, EventSubscriber, InsertionEvent } from 'typeorm';
import { CompanyEntity } from '../entities/CompanyEntity';

@EntitySubscriber()
export class CompanyObserver implements EventSubscriber<CompanyEntity> {
  listenTo() {
    return CompanyEntity;
  }

  async afterInsert(event: InsertionEvent<CompanyEntity>) {
    // Log company creation
    console.log(`Company created: ${event.entity.name} (${event.entity.id})`);
    
    // Could trigger email notification, analytics, etc.
  }
}
```

### Registration

```typescript
// data-source.ts
import { CompanyObserver } from './observers/CompanyObserver';

const dataSource = new DataSource({
  // ... configuration
  subscribers: [CompanyObserver],
});
```

## 10. Exception Pattern

### Overview
Custom exceptions for specific error scenarios, providing clear error messages and appropriate HTTP status codes.

### Benefits
- Consistent error responses
- Meaningful error messages
- Easy to handle specific error types
- Better API consumer experience

### Implementation

```typescript
// src/exceptions/custom.exceptions.ts
import { HttpException, HttpStatus } from '@nestjs/common';

export class NotFoundException extends HttpException {
  constructor(message: string, entity?: string) {
    super(
      {
        statusCode: HttpStatus.NOT_FOUND,
        message,
        entity,
      },
      HttpStatus.NOT_FOUND,
    );
  }
}

export class ConflictException extends HttpException {
  constructor(message: string, field?: string) {
    super(
      {
        statusCode: HttpStatus.CONFLICT,
        message,
        field,
      },
      HttpStatus.CONFLICT,
    );
  }
}
```

### Usage in Services

```typescript
// src/modules/companies/companies.service.ts
async remove(id: string) {
  const company = await this.companyRepository.findById(id);
  if (!company) {
    throw new NotFoundException('Company not found');
  }
  
  if (company.clients.length > 0) {
    throw new ConflictException('Company has associated clients', 'companyId');
  }
  
  await this.companyRepository.delete(id);
}
```

### Exception Filter (Global)

```typescript
// src/exceptions/exception.filter.ts
import { ExceptionFilter, Catch, ArgumentsHost } from '@nestjs/common';
import { HttpException } from '@nestjs/common';
import { Request, Response } from 'express';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse() as any;

    response.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      ...exceptionResponse,
    });
  }
}
```

## 11. Builder Pattern

### Overview
Separates construction of a complex object from its representation, allowing the same construction process to create various representations.

### Benefits
- Step-by-step object construction
- Immutable objects after construction
- Clear construction process
- Validates at each step

### Implementation

```typescript
// src/database/builders/ContractBuilder.ts
export class ContractBuilder {
  private readonly contract: Partial<ContractEntity> = {};

  withId(id: string): this {
    this.contract.id = id;
    return this;
  }

  withClient(clientId: string): this {
    this.contract.clientId = clientId;
    return this;
  }

  withIncoterm(incotermId: string): this {
    this.contract.incotermId = incotermId;
    return this;
  }

  withTotalVolume(volume: number): this {
    this.contract.totalVolume = volume;
    return this;
  }

  withStatus(status: string): this {
    this.contract.status = status;
    return this;
  }

  build(): ContractEntity {
    // Validation
    if (!this.contract.clientId) {
      throw new Error('Client is required');
    }
    if (!this.contract.totalVolume) {
      throw new Error('Total volume is required');
    }
    
    return new ContractEntity(this.contract);
  }
}
```

### Usage

```typescript
const contract = new ContractBuilder()
  .withId(randomUUID())
  .withClient(clientId)
  .withIncoterm(incotermId)
  .withTotalVolume(1000)
  .withStatus('Draft')
  .build();
```

## 12. Summary of Patterns Used

| Pattern | Purpose | Usage in Project |
|---------|---------|------------------|
| Repository | Data abstraction | Implemented (ICompanyRepository + CompanyRepository); services use @InjectRepository with option to migrate |
| Service | Business logic | All modules (companies, contracts, incoterms) ✅ |
| DTO | Data transfer | API request/response validation ✅ |
| Entity-Pattern | ORM mapping | All TypeORM entities ✅ (CompanyEntity now includes @UpdateDateColumn) |
| CQRS | Read/write separation | Not yet implemented (services handle both commands and queries) |
| Middleware | Cross-cutting concerns | LoggerMiddleware registered globally ✅ |
| Factory | Object creation | Not yet implemented |
| Strategy | Algorithm selection | Not yet implemented |
| Observer | State change notification | Not yet implemented |
| Exception | Error handling | ✅ |
| Builder | Object construction | Not yet implemented |

## 13. Recommended Pattern Order for New Features

1. **Define DTOs** - Input/output shapes with validation
2. **Create Entity** (if new) or use existing - Match SQL schema
3. **Implement Repository** - Abstract database operations
4. **Create Service** - Business logic with validations
5. **Add Strategies** (if applicable) - For polymorphic behavior
6. **Register Middleware** (if needed) - Auth, logging, validation
7. **Create Controller** - Thin layer exposing endpoints
8. **Write Tests** - Unit tests for service, e2e for controller
9. **Update Documentation** - Keep planners and this document current

## 14. Anti-Patterns to Avoid

❌ **Direct repository access from controllers** - Always use services
❌ **Business logic in entities** - Keep entities as data structures
❌ **Hardcoded SQL queries** - Use TypeORM repositories
❌ **Missing validation** - Always use DTOs with class-validator
❌ **Cascade deletes without justification** - Check for related entities first
❌ **N+1 query problems** - Use eager loading sparingly, prefer explicit queries
❌ **Mixing concerns in one file** - Follow module boundaries

## 15. Getting Started Checklist

✅ Create/verify entity matches SQL schema
✅ Add repository interface + implementation (ICompanyRepository + CompanyRepository created; migrate services when ready)
✅ Create DTOs with validation decorators ✅
✅ Implement service with business rules ✅
✅ Add appropriate strategies (if polymorphic behavior needed) - Not yet implemented
✅ Register any new middlewares in main.ts ✅ (LoggerMiddleware registered)
✅ Write unit tests before implementation
✅ Update PLANNER_DESIGN_PATTERN.md with new patterns ✅
✅ Run `npm run typecheck` and `npm run lint` ✅ (3 pre-existing TS errors)
✅ Verify `npm test` passes