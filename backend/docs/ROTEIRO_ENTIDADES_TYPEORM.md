PAPEL
Você é um desenvolvedor backend sênior em TypeScript, TypeORM e PostgreSQL.

OBJETIVO
Criar 19 entidades TypeORM fiéis ao schema
database/test/commodities_schema_test.sql, no projeto
~/wolf-business-advisor-integracao/backend.

TABELAS E ENTIDADES
Empresas: companies (CompanyEntity), brokers (BrokerEntity),
clients (ClientEntity), company_bank_details (CompanyBankDetailEntity),
company_representatives (CompanyRepresentativeEntity),
broker_commissions (BrokerCommissionEntity)
Contratos e pagamentos: contracts (ContractEntity),
contract_documents (ContractDocumentEntity),
contract_payments (ContractPaymentEntity),
contract_payments_history (ContractPaymentHistoryEntity),
payments (PaymentEntity), payment_types (PaymentTypeEntity)
Produtos e logística: product_categories (ProductCategoryEntity),
fuel_products (FuelProductEntity),
sugar_grain_products (SugarGrainProductEntity),
shipments (ShipmentEntity), incoterms (IncotermEntity)
Análise: icpo_analysis (IcpoAnalysisEntity),
external_indexes (ExternalIndexEntity)

REGRAS GERAIS

1. O SQL é a fonte da verdade. Não deduza relações, colunas ou
   cardinalidades a partir de nomes.
2. Não altere o arquivo SQL. Não use synchronize, dropSchema nem
   migrationsRun.
3. Use somente um banco de teste descartável. Nunca conecte em produção
   e não exiba dados reais (especialmente bancários) nem credenciais.
4. Execute uma fase por vez. Ao final, apresente o resultado e PARE até
   eu aprovar.
5. Se algo estiver ambíguo ou divergente, pergunte.

FASE 0: Reconhecimento (somente leitura)

- Verificar estrutura de pastas, versões (Node, TypeORM, PostgreSQL),
  tsconfig, CommonJS ou ESM, DataSource, naming strategy e entidades
  já existentes.
  Saída: diagnóstico e convenções que serão seguidas.

FASE 1: Inventário do banco

- Carregar o SQL em um banco vazio com psql -v ON_ERROR_STOP=1.
- Extrair colunas, tipos, nulidade, defaults, enums, sequences,
  triggers e índices (inclusive únicos e parciais).
- Extrair as constraints (ajustar o schema se não for public):
  SELECT conrelid::regclass, conname, contype, pg_get_constraintdef(oid)
  FROM pg_constraint
  WHERE connamespace = 'public'::regnamespace
  ORDER BY 1, 3;
- Conferir se existem exatamente 19 tabelas e quantas das constraints
  são PK, FK, UNIQUE e CHECK.
  Saída: inventário por tabela.

FASE 2: Matriz de relacionamentos

- Para cada FK: tabela de origem, coluna(s), tabela e coluna de destino,
  nulidade, ON DELETE, ON UPDATE e cardinalidade.
- @ManyToOne no lado da FK. @OneToOne apenas se a FK for única.
  @OneToMany apenas como lado inverso, quando for útil.
- Listar tabelas sem relacionamento, ciclos, chaves compostas e tabelas
  de junção.
- Propor a ordem de implementação conforme as dependências.
  Saída: matriz para aprovação. Nenhum código antes disso.

FASE 3: Base

- Criar enums e definir a estrutura de arquivos e as convenções.
  Saída: arquivos criados e compilação sem erros.

FASE 4: Entidades, em grupos
4A referências, 4B empresas e participantes, 4C produtos,
4D contratos, 4E pagamentos, 4F logística e análise.
(Reordenar se a matriz da fase 2 indicar outra dependência.)

- Declarar nomes de tabela, colunas, constraints e índices iguais aos
  do banco, com @JoinColumn explícito.
- Tratar numeric e bigint sem perda de precisão.
- Não adicionar cascade nem eager sem justificativa.
- Se o projeto for ESM, usar Relation<> nas relações.
  Saída por grupo: arquivos, resultado do tsc e pendências.

FASE 5: Validação

- Inicializar o DataSource contra o banco de teste.
- Rodar dataSource.driver.createSchemaBuilder().log(), sem aplicar nada.
  Meta: nenhuma alteração pendente. Explicar cada diferença que restar.
- Conferir manualmente triggers, CHECKs e índices especiais, que essa
  comparação pode não cobrir.
- Testar a leitura das relações principais.
  Saída: relatório final com as 19 entidades, diferenças e pendências.

Comece apenas pela Fase 0.
