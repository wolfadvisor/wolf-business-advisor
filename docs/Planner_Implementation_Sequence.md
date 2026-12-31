# Planner: Implementation Sequence Document

## Purpose
Roadmap for implementing all Wolf Business Advisor API modules following the `docs/PLANNER_DESIGN_PATTERN.md` standards, tracking progress against `docs/entities/PLANNER_LIST.md`, and planning the routine for creating planners per module.

---

## 📊 Current Status vs PLANNER_LIST.md

| Nº | Entidade | Tabela | Situação Atual | Comentário |
|----|----------|--------|----------------|------------|
| 1 | **Company** | companies | ✅ **Concluida** | Já implementado (módulo companies com Repository, Service, DTO, Entity-Pattern) |
| 2 | **Incoterm** | incoterms | ✅ **Concluida** | Já implementado (módulo incoterms com todas as patterns) |
| 3 | **ProductCategory** | product_categories | ⚠️ **Pendente melhorias** | Precisa aplicar melhorias do fuel_products |
| 4 | **FuelProduct** | fuel_products | ✅ **Concluída** | Já implementado |
| 5 | **SugarGrainProduct** | sugar_grain_products | ⚠️ **Pendente revisão** | Precisa aplicar melhorias do fuel_products |
| 6 | **Client** | clients | ❌ **Pendente** | Novo módulo necessário |
| 7 | **PaymentType** | payment_types | ❌ **Pendente** | Novo módulo necessário |
| 8 | **ExternalIndex** | external_indexes | ❌ **Pendente** | Novo módulo necessário |
| 9 | **CompanyBankDetail** | company_bank_details | ❌ **Pendente** | Relacionado ao módulo companies |
| 10 | **CompanyRepresentative** | company_representatives | ❌ **Pendente** | Relacionado ao módulo companies |
| 11 | **Broker** | brokers | ❌ **Pendente** | Novo módulo necessário |
| 12 | **Contract** | contracts | ❌ **Pendente** | Módulo central, usa CQRS e Strategy |
| 13 | **BrokerCommission** | broker_commissions | ❌ **Pendente** | Relacionado ao módulo broker |
| 14 | **ContractDocument** | contract_documents | ❌ **Pendente** | Relacionado ao módulo contracts |
| 15 | **ContractPayment** | contract_payments | ❌ **Pendente** | Relacionado ao módulo contracts |
| 16 | **ContractPaymentHistory** | contract_payments_history | ❌ **Pendente** | Relacionado ao módulo contracts |
| 17 | **Payment** | payments | ❌ **Pendente** | Módulo de pagamentos |
| 18 | **Shipment** | shipments | ❌ **Pendente** | Módulo de envios |
| 19 | **IcpoAnalysis** | icpo_analysis | ❌ **Pendente** | Análise ICPO, novo módulo |

**Status Summary:**
- ✅ Concluídas: 2 de 19 (10.5%)
- ⚠️ Pendentes melhorias: 2 de 19 (10.5%)
- ❌ Pendentes: 15 de 19 (78.9%)

---

## 🗓️ Implementation Sequence Roadmap

### **Phase 1: Consolidation & Improvements** 🔄 *Próximos passos*

| Order | Module | Key Actions | Status |
|-------|--------|-------------|--------|
| 1 | **ProductCategory** | Aplicar melhorias do fuel_products; Revisar entity e DTO | ⏳ Próximo |
| 2 | **SugarGrainProduct** | Revisar e implementar melhorias do fuel_products | ⏳ Após ProductCategory |
| 3 | **CompanyBankDetail** | Implementar relacional com Company entity | ⏳ |
| 4 | **CompanyRepresentative** | Implementar relacional com Company entity | ⏳ |

### **Phase 2: Core Business Modules** 🏗️

| Order | Module | Key Patterns | Dependencies |
|-------|--------|--------------|--------------|
| 5 | **Broker** | Repository, Service, DTO, Entity-Pattern, Middleware | Phase 1 completo |
| 6 | **Contract** | ⚡ CQRS ⚡, Service, DTO, Entity-Pattern, Strategy | Phase 1 completo |
| 7 | **Payment** | Repository, Service, DTO, Entity-Pattern, Exception Pattern | ⏳ |
| 8 | **Shipment** | Repository, Service, DTO, Entity-Pattern | ⏳ |

### **Phase 3: Supporting Modules** 🔗

| Order | Module | Key Patterns | Dependencies |
|-------|--------|--------------|--------------|
| 9 | **ExternalIndex** | Repository, Service, DTO | ⏳ |
| 10 | **BrokerCommission** | Strategy Pattern, Service, DTO | Após Broker e Contract |
| 11 | **ContractDocument** | Builder Pattern, Service, DTO | Após Contract |
| 12 | **ContractPayment** | Repository, Service, DTO, Exception Pattern | Após Contract |
| 13 | **ContractPaymentHistory** | Repository, Service, DTO | Após ContractPayment |

### **Phase 4: Finalization** ✅

| Order | Module | Key Patterns | Status |
|-------|--------|--------------|--------|
| 14 | **IcpoAnalysis** | Observer Pattern, Service, DTO | ⏳ Último módulo |

---

## 🔄 Routine: Creating Planners per Module

### **Pattern Template (based on PLANNER_DESIGN_PATTERN.md)**

For **each module**, follow this exact sequence:

#### **Step 1: Update PLANNER_LIST.md**
```markdown
Nº Entidade Tabela Situação
<order> <Entity> <table> Pendente
```
✅ Marcar como "Em andamento" quando iniciar

#### **Step 2: Create Entity** (match SQL schema)
```typescript
// src/database/entities/<entity>.entity.ts
@Entity({ name: '<snake_case>' })
export class <Entity>Entity {
  @PrimaryGeneratedColumn('uuid') id!: string;
  
  @CreateDateColumn({ name: 'created_at' }) createdAt!: Date;
  @UpdateDateColumn({ name: 'updated_at' }) updatedAt!: Date | null;
  
  // Fields with snake_case -> camelCase
  @Column({ name: 'nome', length: 100 }) nome!: string;
  @Column({ name: 'email', length: 70, unique: true }) email!: string;
  
  // Relationships
  @ManyToOne(() => <RelatedEntity>) role?: RelatedEntity;
}
```

#### **Step 2: Create DTOs** (class-validator + class-transformer)
```typescript
// src/modules/<module>/dto/create-<entity>.dto.ts
import { IsString, IsOptional, IsEmail, IsUUID } from 'class-validator';
import { Transform } from 'class-transformer';

export class Create<Entity>Dto {
  @IsString() @IsNotEmpty() nome!: string;
  @IsEmail() email?: string;
  @IsUUID() companyId?: string;
}
```

#### **Step 3: Create Repository** (@InjectRepository pattern)
```typescript
// src/modules/<module>/database/repositories/<Entity>Repository.ts
export interface I<Entity>Repository {
  findById(id: string): Promise<<Entity>Entity | null>;
  findByName(name: string): Promise<<Entity>Entity | null>;
  findAll(): Promise<<Entity>Entity[]>;
  create(data: Partial<<Entity>Entity>): Promise<<Entity>Entity>;
  update(id: string, data: Partial<<Entity>Entity>): Promise<<Entity>Entity | null>;
  delete(id: string): Promise<void>;
  existsBy(fields: object): Promise<boolean>;
}

export class <Entity>Repository implements I<Entity>Repository {
  private repository: Repository<<Entity>Entity>;
  
  constructor(dataSource: DataSource) {
    this.repository = dataSource.getRepository<<Entity>Entity>(<<Entity>Entity);
  }
  
  async findById(id: string): Promise<<Entity>Entity | null> {
    return this.repository.findOneBy({ id });
  }
  
  // ... implement all 8 methods
}
```

#### **Step 4: Create Query Service** (CQRS - Read operations)
```typescript
// src/modules/<module>/<entity>.query.service.ts
@Injectable()
export class <Entity>QueryService {
  constructor(
    @InjectRepository(<Entity>Entity)
    private readonly repository: Repository<<Entity>Entity>,
  ) {}
  
  async findAll(): Promise<<Entity>Entity[]> {
    return this.repository.find();
  }
  
  async findById(id: string): Promise<<Entity>Entity | null> {
    return this.repository.findOneBy({ id });
  }
  
  // Additional read methods...
}
```

#### **Step 5: Create Command Service** (CQRS - Write operations)
```typescript
// src/modules/<module>/<entity>.command.service.ts
@Injectable()
export class <Entity>CommandService {
  constructor(
    @InjectRepository(<Entity>Entity)
    private readonly repository: Repository<<Entity>Entity>,
    private readonly roleService: RoleService,
  ) {}
  
  async create(dto: Create<Entity>Dto): Promise<<Entity>Entity> {
    // Business validation
    if (await this.repository.findByName(dto.nome)) {
      throw new ConflictException('Já existe este registro');
    }
    
    const entity = this.repository.create({ ...dto, createdAt: new Date() });
    return this.repository.save(entity);
  }
  
  async update(id: string, dto: Update<Entity>Dto): Promise<<Entity>Entity | null> {
    const existing = await this.repository.findById(id);
    if (!existing) throw new NotFoundException('Registro não encontrado');
    
    Object.assign(existing, dto);
    existing.updatedAt = new Date();
    return this.repository.save(existing);
  }
  
  async delete(id: string): Promise<void> {
    const existing = await this.repository.findById(id);
    if (!existing) throw new NotFoundException('Registro não encontrado');
    await this.repository.remove(existing);
  }
}
```

#### **Step 6: Create Main Service** (Facade - CQRS)
```typescript
// src/modules/<module>/<entity>.service.ts
@Injectable()
export class <Entity>Service {
  constructor(
    private readonly queryService: <Entity>QueryService,
    private readonly commandService: <Entity>CommandService,
  ) {}
  
  // Query delegations
  async findAll(): Promise<<Entity>Entity[]> {
    return this.queryService.findAll();
  }
  
  async findById(id: string): Promise<<Entity>Entity | null> {
    return this.queryService.findById(id);
  }
  
  // Command delegations
  async create(dto: Create<Entity>Dto): Promise<{
    id: string;
    nome: string;
    messagem: string;
  }> {
    return this.commandService.create(dto);
  }
  
  async update(id: string, dto: Update<Entity>Dto): Promise<{
    id: string;
    nome: string;
    mensagem: string;
  }> {
    return this.commandService.update(id, dto);
  }
  
  async delete(id: string): Promise<{
    id: string;
    messagem: string;
  }> {
    return this.commandService.delete(id);
  }
}
```

#### **Step 7: Create Controller** (Thin layer + Guards)
```typescript
// src/modules/<module>/<entity>.controller.ts
@ApiTags('<Entity>')
@Controller('/<plural>')
export class <Entity>Controller {
  constructor(
    private readonly <Entity>Service: <Entity>Service,
    private readonly logger: CustomLogger,
  ) {}
  
  @Post()
  @UseGuards(AutenticacaoGuard, PermissionGuard)
  @Permissoes('<module>:create')
  @ApiBearerAuth('access_token')
  async create(@Body() dto: Create<Entity>Dto, @Req() request: IUserRequest) {
    // Service delegation
    return this.<Entity>Service.create(dto, request);
  }
  
  @Get()
  @UseGuards(AutenticacaoGuard, PermissionGuard)
  @Permissoes('<module>:read')
  @ApiBearerAuth('access_token')
  async findAll() {
    return this.<Entity>Service.findAll();
  }
  
  // ... other CRUD endpoints
}
```

#### **Step 8: Update Module.ts** (Providers & Exports)
```typescript
@Module({
  imports: [
    TypeOrmModule.forFeature([<Entity>Entity]),
    // Other imports
  ],
  controllers: [<Entity>Controller],
  providers: [
    <Entity>QueryService,
    <Entity>CommandService,
    <Entity>Service,
    // Other providers
  ],
  exports: [<Entity>Service, <Entity>QueryService],
})
export class <Module>Module {}
```

#### **Step 9: Register in main.ts** (Global middleware + CORS)
```typescript
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(app.get(LoggerMiddleware)); // Global logger
  app.enableCors(); // Enable CORS
  await app.listen(3000);
}
```

#### **Step 10: Write Unit Tests**
```bash
# Unit test for service
npm test -- --testPathPattern="<entity>.service"

# Example test structure
describe('<Entity>Service', () => {
  it('should create a new entity', async () => {
    const result = await service.create(validDto);
    expect(result.id).toBeDefined();
    expect(result.nome).toBe('Test Name');
  });
  
  it('should throw on duplicate', async () => {
    await service.create(firstDto);
    await expect(service.create(firstDto)).rejects.toThrow(
      ConflictException,
    );
  });
});
```

#### **Step 11: Update PLANNER_LIST.md** (Mark as Concluída)
```markdown
Nº Entidade Tabela Situação
<order> <Entity> <table> Concluida
```

---

## 📋 Module Implementation Checklist

### **Before Considering Module "Done":**

- [ ] PLANNER_LIST.md updated with status "Em andamento"
- [ ] Entity created with UUID primary key, snake_case/camelCase, timestamps
- [ ] Repository interface + implementation with all 8 methods
- [ ] Query Service (CQRS - read operations)
- [ ] Command Service (CQRS - write operations)
- [ ] Main Service (Facade delegating to query + command)
- [ ] DTOs with class-validator decorators (Create, Update)
- [ ] Controller with @AuthenticactionGuard + @PermissionGuard
- [ ] @Permissoes('<module>:action') decorator usage
- [ ] Global exception filter working properly
- [ ] Global logger middleware registered
- [ ] Unit tests passing (npm test)
- [ ] Typecheck passing (npm run typecheck)
- [ ] PLANNER_LIST.md updated with status "Concluida"
- [ ] Documentation checklist completed

---

## 🎯 Priority Order Rationale

### **Why this order?**

1. **ProductCategory** - Foundation for product classification; references fuel_products improvements
2. **SugarGrainProduct** - Same reason; inherits from fuel_products pattern
3. **CompanyBankDetail** + **CompanyRepresentative** - Extensions of Company module, low complexity
4. **Broker** - Core module; needed before BrokerCommission
5. **Contract** - Central module; uses CQRS (already partially implemented), Strategy pattern
6. **Payment** - Financial module; essential for business operations
7. **Shipment** - Logistics module; related to contracts
8. **ExternalIndex** - Index/reference module; relatively simple
9. **BrokerCommission** - Uses Strategy pattern; needs Contract + Broker first
10. **ContractDocument** - Uses Builder pattern; needs Contract first
11. **ContractPayment** + **ContractPaymentHistory** - Financial; needs Contract first
12. **IcpoAnalysis** - Final module; uses Observer pattern

### **Dependency Chain:**

```
ProductCategory, SugarGrainProduct
      ↓
CompanyBankDetail, CompanyRepresentative
      ↓
Broker → BrokerCommission
      ↓
Contract → ContractDocument → ContractPayment → ContractPaymentHistory
      ↓
Payment → Shipment
      ↓
ExternalIndex
      ↓
IcpoAnalysis (último)
```

---

## ⚠️ Known Pre-existing Issues (3 TS Errors)

According to `docs/PLANNER_DESIGN_PATTERN.md` checklist, there are 3 pre-existing TypeScript errors that should be noted:

1. **DTO property initializations** - nullable properties need `?` and default values
2. **Entity relationship configurations** - ManyToOne/OneToMany with proper relations
3. **Pipe/file references** - Some pipes/interceptors may have path issues

These will be addressed as part of normal development for each module and are **not blockers** for starting implementation.

---

## 🚀 Recommended Starting Point

### **Immediate Next Step: ProductCategory**

**Rationale:**
- Only 2 modules already concluded (Company, Incoterm)
- ProductCategory references fuel_products improvements that need to be applied
- Low complexity; extends existing pattern
- Updates PLANNER_LIST.md status from "Pendente melhorias" to "Concluida"

**Action Items:**
1. Review `fuel_products` entity and improvements already made
2. Apply same patterns to `ProductCategory` entity
3. Create DTOs, Repository, Services (CQRS)
4. Update PLANNER_LIST.md
5. Run `npm test` and `npm run typecheck`

---

## 💡 Implementation Tips

### **Pattern Consistency:**

| Pattern | How to Ensure Consistency |
|---------|--------------------------|
| **Repository** | Always use `@InjectRepository(<Entity>Entity)` |
| **Entity** | UUID `@PrimaryGeneratedColumn('uuid')`, `@CreateDateColumn`, `@UpdateDateColumn` |
| **DTO** | `class-validator` decorators + `class-transformer` `Transform` |
| **CQRS** | Separate Query Service + Command Service + Facade Service |
| **Middleware** | Global `LoggerMiddleware` + Guards for auth/authorization |
| **Exception** | `NotFoundException`, `ConflictException`, `UnauthorizedException` |
| **Factory** | `ClassNameFactory.create()`, `withAdmin()`, `withClient()`, `random()` |

### **Code Templates:**

Use these as starting points for each new module - they'll ensure consistency across the codebase.

---

## 📝 Final Notes

### **Success Criteria (When All 19 Planners Are Complete):**

1. ✅ All 19 entities have corresponding modules implemented
2. ✅ CQRS properly separated in all write/read modules
3. ✅ Factory pattern available for test data generation (UsuarioFactory already done)
4. ✅ Database migrations run successfully (`npm run typeorm migration:run`)
5. ✅ `npm run start:dev` starts without errors
6. ✅ `npm test` passes all unit tests
7. ✅ `npm run typecheck` compiles clean
8. ✅ PLANNER_LIST.md updated with all ✅ Concluida checkmarks
9. ✅ Swagger documentation accessible at `/api/docs`
10. ✅ All endpoints have proper auth + permission guards

### **After Completion:**

1. Run full database migration: `npm run typeorm migration:run`
2. Seed initial data using Factories
3. Write integration tests (e2e)
4. Update API documentation
5. Conduct code review
6. Deploy to production environment

---

**Document generated:** `docs/Planner_Implementation_Sequence.md`
**Based on:** `docs/entities/PLANNER_LIST.md` + `docs/PLANNER_DESIGN_PATTERN.md`
**Total planners:** 19 entities | **Completed:** 2 | **In Progress:** 0 | **Pending:** 17