# PLANNER_CONTRACT_PAYMENT — Wolf Business Advisor API

Plano de execução do módulo **ContractPayment**, seguindo o padrão dos planners de Incoterm e Product Category, com inspeção obrigatória, Test-First (TDD), cobertura de testes e versionamento por fase.

> **Regra central:** o schema PostgreSQL existente é a fonte da verdade para colunas, tipos, nulabilidade, defaults, constraints e relacionamentos. Os enums TypeScript existentes também devem ser inspecionados antes de qualquer alteração. Não presumir que os valores atuais dos enums correspondem ao banco sem comparação explícita.

## 1. Ficha da entidade

| Campo | Valor |
|---|---|
| Entidade | `ContractPaymentEntity` |
| Nome lógico | `ContractPayment` |
| Módulo / rota | `contract-payments` |
| Tabela | `contract_payments` |
| PK | UUID, confirmar definição completa no schema |
| FK conhecida | `contract_payments.contract_id` → `contracts.id` (confirmar nome, nulabilidade e constraint no schema atual) |
| Enum TypeScript relacionado | `src/database/enums/contract-payment-status.enum.ts` |
| Enum TypeScript relacionado | `src/database/enums/contract-type.enum.ts` |
| Enums PostgreSQL relacionados | `contract_payment_status` e `contract-type` (confirmar nomes, valores e uso no schema atual) |
| Regras de negócio | CRUD validado; integridade da contrato; validação dos enums; preservar precisão de campos numéricos e regras reais do banco |

**Dependência:** `ContractEntity`, já implementada no projeto.

**Entidades que podem depender de ContractPayments:** `ContractEntity`, conforme o mapa de dependências do projeto. A integração com Contracts deve ocorrer somente quando esse módulo estiver sendo implementado, sem criar dependência antecipada ou editar Contracts fora do escopo.

### Atenção aos enums existentes

Os arquivos abaixo já existem e podem ter sido atualizados. Eles são parte do escopo de inspeção, não arquivos a serem recriados automaticamente:

- `src/database/enums/contract-payment-status.enum.ts`
- `src/database/enums/contract-type.enum.ts`

O executor deve:
1. Ler o conteúdo integral dos dois arquivos.
2. Identificar os nomes exportados, valores e convenções de nomenclatura.
3. Localizar todas as referências/importações desses enums no projeto.
4. Comparar os valores com as definições `CREATE TYPE` do schema PostgreSQL atual.
5. Verificar se os DTOs, entidade, testes e dados existentes usam os mesmos valores.
6. Preservar os enums atuais se estiverem corretos.
7. Propor alteração somente se houver divergência comprovada, apresentando antes o impacto nos demais módulos e testes.
8. Não criar enums locais duplicados dentro do módulo `contract-payments`.
9. Não alterar valores do enum PostgreSQL nem executar `ALTER TYPE` como parte deste planner.

**Não presumir** que o nome do enum TypeScript, o nome do tipo PostgreSQL e os valores são idênticos. O mapeamento deve ser explícito e validado.

## 2. Contexto e restrições obrigatórias

- Stack do projeto: NestJS 11, TypeScript, TypeORM 0.3, PostgreSQL, Jest, Supertest, class-validator e class-transformer e Swagger.
- Não usar Sequelize nem SQLite.
- Schema de referência: `database/test/commodities_schema_test.sql`.
- Banco de testes isolado: `commodities_db_testes_dev`.
- Banco principal: `commodities_db` — **PROIBIDO executar testes, migrations, scripts destrutivos ou sincronização contra ele**.
- Manter `synchronize: false` e `migrationsRun: false`.
- Não alterar o schema do banco neste trabalho.
- Não gerar migrations nesta implementação.
- Não habilitar `synchronize`.
- Usar somente dados fictícios nos testes.
- Não registrar credenciais, dados bancários ou dados sensíveis em logs.
- Não usar `any` para contornar erros de tipagem.
- Não adicionar `cascade`, `onDelete: 'CASCADE'` ou `onUpdate` sem correspondência exata no schema e justificativa.
- Não modificar módulos já concluídos (Companies, Incoterms e Product Categories) fora do escopo, salvo necessidade técnica comprovada e previamente apresentada.
- Não sobrescrever arquivos existentes sem inspeção e comparação.
- Preservar todas as alterações preexistentes no Git.
- Nunca usar `git add .` ou `git add -A`.
- Nunca executar commit sem autorização expressa do usuário: `AUTORIZO COMMIT`.
- Cada autorização vale somente para o commit apresentado naquela fase.

## 3. Inspeção obrigatória — Fase 1

Antes de implementar, inspecionar:

1. Estado do Git: branch atual, `git status`, alterações staged/unstaged e arquivos não rastreados.
2. `package.json`, `tsconfig.json`, configurações ESLint, Jest e TypeORM.
3. `src/database/entities/` para identificar entidades existentes e convenções.
4. `src/database/enums/contract-payment-status.enum.ts` e `src/database/enums/contract-type.enum.ts`.
5. Todas as referências aos enums no projeto (`grep`/`rg`).
6. Módulo `contracts`, principalmente `ContractEntity`, DTOs, Service, Controller, Module e testes, como referência de convenção.
7. `src/main.ts`: prefixo global, `ValidationPipe`, filtro global e configuração Swagger.
8. `src/app.module.ts`: registro de módulos e configuração TypeORM.
9. Definição integral de `CREATE TABLE public.contract_payments` no schema atual.
10. Definições `CREATE TYPE` dos enums usados por `contract_payments`.
11. Constraints, índices, defaults, nulabilidade, tipos, tamanhos e FKs de `contract_payments`.
13. Definição de `contracts` e FK que liga as tabelas.
14. Referências de `contracts` a `contract_payments`, se presentes no schema.
15. Configuração de banco de testes e proteção para impedir conexão com `commodities_db`.

### Comandos de inspeção sugeridos

Executar no backend:

```bash
cd ~/wolf-business-advisor-integracao/backend

printf '\n===== GIT =====\n'
git status --short --branch
git branch --show-current

printf '\n===== TABELA CONTRACT_PAYMENTS =====\n'
awk '
  /CREATE TABLE public\.contract_payments/ { show=1 }
  show { print }
  show && /^\);/ { exit }
' database/test/commodities_schema_test.sql

printf '\n===== ENUMS POSTGRESQL =====\n'
rg -n -A 20 -B 3 'TYPE public\.contract_payment_status' database/test/commodities_schema_test.sql

printf '\n===== ENUMS POSTGRESQL EXISTENTES =====\n'
rg -n 'contract-payment-status\|contract-payment-status' database/test/commodities_schema_test.sql

printf '\n===== REFERENCIAS A CONTRACT_PAYMENTS =====\n'
rg -n "contract-payment-status\|contract-payment-status" src tests

printf '\n===== CONTRATOS IMPLEMENTADO =====\n'
find src/modules/contracts src/database/entities -maxdepth 3 -type f -print | sort

printf '\n===== ENUMS POSTGRESQL =====\n'
rg -n -A 20 -B 3 'TYPE public\.(.*)' database/test/commodities_schema_test.sql
```

Se o padrão de formatação do schema não corresponder ao `awk`, adaptar a busca e imprimir o bloco completo. Não aceitar uma inspeção baseada apenas em `grep` de linhas isoladas.

### Ficha de mapeamento a preencher na Fase 1

Registrar no planner ou em relatório complementar:

| Item | Informação obrigatória |
|---|---|
| Colunas | Nome exato de cada coluna |
| Tipos | Tipo PostgreSQL, incluindo tamanho/precisão |
| Nulabilidade | `NULL` / `NOT NULL` |
| Defaults | Expressão exata do banco |
| PK | Nome e tipo |
| Enums | Nome PostgreSQL e todos os valores, na ordem declarada |
| FKs | Coluna, tabela/coluna referenciada e nome da constraint |
| Ações FK | `ON DELETE` e `ON UPDATE` |
| Índices | Nome, colunas e unicidade |
| Regras adicionais | `CHECK`, `UNIQUE`, constraints e comentários relevantes |

A implementação não pode começar enquanto esse mapeamento não estiver completo e os enums TypeScript não tiverem sido comparados com os enums PostgreSQL.

## 4. Relacionamentos

### ContractPayments → Contracts

O mapa de dependências do projeto informa que `contract_payments` referencia `contracts` por uma coluna de contrato conhecida como `contract_id`. Confirmar no schema atual:

- nome exato da coluna;
- se aceita `NULL`;
- nome exato da constraint;
- coluna referenciada;
- ações `ON DELETE` e `ON UPDATE`;
- existência de índice;
- se a relação é compatível com o mapeamento da `ContractEntity` implementada.

Regras:
- `ContractPaymentEntity` é o lado proprietário da relação, se confirmado pela FK.
- Usar `@ManyToOne` e `@JoinColumn` com o nome real da coluna.
- A nulabilidade da relação TypeORM deve refletir o banco.
- Não criar `cascade` automaticamente.
- Não editar `ContractEntity` para adicionar relação inversa sem avaliar o impacto e confirmar a necessidade.
- Se a relação inversa `@OneToMany` for necessária, apresentar a alteração como parte do escopo e testar o módulo já concluído.

### ContractPayments → Contracts

O mapa de dependências do projeto informa que Contracts pode referenciar ContractPayments. Confirmar a coluna e a constraint no schema.

- Não criar `ContractPaymentEntity` fictícia nem relação com classe inexistente.
- Não alterar `ContractEntity` nesta implementação, salvo se já existir e a integração for estritamente necessária para inicializar a relação.
- Registrar a dependência para o planner de Contracts.
- Preservar as ações e a nulabilidade reais da FK.

Representação conceitual:

```text
ContractsEntity
        |
        | 1:N (confirmar no schema)
        |
ContractPaymentEntity
        |
        | referência possível (confirmar no schema)
        |
PaymentsEntity (módulo futuro ou já existente)
```

## 5. Arquivos previstos

Criar somente os arquivos que ainda não existirem e adaptar a nomenclatura às convenções reais do projeto.

```text
src/
├── database/
│   ├── entities/
│   │   └── contract-payment.entity.ts
│   └── enums/
│       ├── contract-payment-status.enum.ts
│       └── contract-type.enum.ts
└── modules/
    └── contract-payments/
        ├── dto/
        │   ├── create-contract-payment.dto.ts
        │   └── response-contract-payment.dto.ts
        ├── contract-payments.controller.ts
        ├── contract-payments.service.ts
        └── contract-payments.module.ts

tests/
└── modules/
    └── contract-payments/
        └── contract-payment.service.spec.ts
        └── contract-payment.e2e-spec.ts
```

A lista é uma previsão. Se o projeto já possuir algum arquivo ou adotar outra convenção, inspecionar e reutilizar. Não duplicar enums nem criar arquivos redundantes.

Registrar `ContractPaymentsModule` no `AppModule` somente após a implementação e os testes da fase correspondente estarem validados. Conferir antes se já existe registro.

## 6. Regras de implementação e qualidade

### Entidade

- Mapear exatamente a tabela `contract_payments`.
- Definir explicitamente o tipo PostgreSQL em cada `@Column` quando necessário, especialmente para enums, tipos numéricos e propriedades opcionais/union.
- Para enums PostgreSQL, configurar `type: 'enum'`, `enum` e `enumName` de acordo com o schema e com os enums TypeScript existentes.
- Não confiar em inferência de tipo para propriedades como `string | null`, `number | null` ou enum opcional.
- Para `numeric`/`decimal`, respeitar precisão e escala do banco. Não converter automaticamente para `number` se isso puder perder precisão; avaliar e documentar a representação usada pela aplicação.
- Preservar nomes reais de colunas com `name` quando a convenção TypeScript for diferente.
- Não inventar `CreateDateColumn`, `UpdateDateColumn` ou timestamps se não existirem no banco.

### DTOs

- `CreateContractPaymentDto`: campos obrigatórios/opcionais exatamente conforme o schema e as regras de negócio aprovadas.
- `UpdateContractPaymentDto`: atualização parcial, normalmente com `PartialType`, se compatível com as convenções instaladas.
- `ResponseContractPaymentDto`: resposta explícita, sem expor campos internos ou dados não destinados à API.
- Validar `contract_id` quando informado.
- Validar `payment_status` com os enums existentes, sem duplicar os valores.
- Aplicar validação numérica, limites e strings conforme tipo/tamanho real da coluna.
- Não tornar obrigatório no DTO um campo nullable no banco sem regra de negócio documentada.
- Não aceitar propriedades desconhecidas se o `ValidationPipe` global estiver configurado com `forbidNonWhitelisted`.

### Service e Controller

- CRUD seguindo o padrão estabelecido no módulo Product Categories.
- Criar usando `repository.create()` e `repository.save()`.
- Buscar por ID: `NotFoundException` quando não existir.
- Listar: retornar `[]` quando não houver registros.
- Atualizar via `PATCH`: alterar somente campos enviados e preservar os omitidos.
- Excluir: manter o status HTTP adotado pelo padrão real do projeto (preferencialmente `204 No Content`, se já estabelecido).
- Contrato inexistente: retornar erro de validação/`NotFoundException` coerente com o padrão da API.
- Pagamento nulo: aceitar somente se a coluna for nullable e a regra de negócio permitir.
- Traduzir violações de FK e constraints apenas quando identificadas pelo código PostgreSQL correto; não mascarar erros inesperados.
- Não inventar regra de unicidade para campos que não tenham `UNIQUE` no banco ou regra de negócio aprovada.
- Não inventar validações de compatibilidade entre contrato e pagamento sem requisito documentado.

### Testes unitários do Service

Cobrir, conforme campos e regras confirmados:

1. Criar pagamento com payload válido.
2. Criar com campos opcionais omitidos.
3. Criar com contrato válido.
4. Criar sem contrato, se nullable.
5. Rejeitar pagamento inexistente, se a regra for validar previamente.
6. Buscar pagamento por UUID.
7. Retornar `NotFoundException` para UUID inexistente.
8. Listar pagamentos.
9. Retornar lista vazia.
10. Atualizar um único campo.
11. Preservar campos omitidos no PATCH.
11. Atualizar status para outro status válido.
13. Remover pagamento (atribuir `null`) somente se permitido.
14. Rejeitar pagamento inexistente, quando aplicável.
16. Excluir pagamento existente.
16. Tratar pagamento inexistente na exclusão.
17. Tratar erros de integridade referencial ao excluir, se houver FK dependente e o banco efetivamente impedir a exclusão.
17. Verificar caminhos de erro de persistência sem transformar falhas desconhecidas em respostas incorretas.

Adicionar cenários específicos para todos os branches reais do Service. Não manter cenários que não correspondam às regras efetivas do schema.

### Testes de DTO / validação

Testar:
- campos obrigatórios;
- campos opcionais e `null`;
- strings vazias e limites de tamanho;
- tipos incorretos;
- valores inválidos para `ContractPaymentStatus`;
- UUID inválido;
- propriedades não permitidas;
- números fora dos limites/precisão aceitos, quando aplicável.

### Testes E2E

- Usar `ContractPaymentsModule` isoladamente sempre que possível.
- Sobrescrever `getRepositoryToken(ContractPaymentEntity)` com mock quando o objetivo for testar HTTP/controller sem banco.
- Se houver teste de integração real, usar exclusivamente `commodities_db_testes_dev`.
- Nunca importar o `AppModule` se isso puder inicializar conexão com banco principal sem salvaguarda.
- Não assumir que `main.ts` é executado pelo teste; configurar explicitamente prefixo `/api`, pipes e filtros necessários.
- Cobrir endpoints de criação, listagem, busca, atualização e exclusão.
- Cobrir respostas de validação, `404`, `409` e demais status que realmente se aplicarem.
- Garantir isolamento e limpeza de dados de teste.
- Não usar dados reais ou credenciais no código de teste.

### Proteção obrigatória do banco

Antes de qualquer teste com conexão real, validar a configuração efetiva em runtime:
- `NODE_ENV` deve indicar teste;
- o banco selecionado deve ser exatamente `commodities_db_testes_dev`;
- se a conexão apontar para `commodities_db`, interromper imediatamente;
- não imprimir valores de senha ou URL completa de conexão.

## 8. Fases de execução e commits

**Fluxo obrigatório:** concluir uma fase, executar suas validações, apresentar arquivos/diff/resultados e propor o commit. Aguardar `AUTORIZO COMMIT` antes de criar o commit daquela fase. Só então avançar.

Não agrupar fases diferentes em um único commit. Não criar commits retroativos para trabalho que já está no histórico sem antes inspecionar o Git.

### Fase 1 — Inspeção e contrato do schema

Atividades:
- executar toda a inspeção da seção 3;
- preencher a ficha de mapeamento;
- comparar enums TypeScript e PostgreSQL;
- identificar divergências e impactos;
- conferir ContractEntity e contratos relacionados;
- avaliar Git sem alterar arquivos.

Entregáveis:
- relatório de schema e enums;
- mapa de relacionamentos;
- lista de arquivos que serão criados/reutilizados;
- riscos e decisões pendentes.

Validação:
- schema integral inspecionado;
- todos os campos e enums documentados;
- nenhuma implementação iniciada antes da conclusão.

Commit proposto:
`docs(contract-payments): document schema and implementation plan`

### Fase 2 — Entity, enums e estrutura do módulo

Atividades:
- criar `ContractPaymentEntity` com mapeamento fiel;
- reutilizar os enums TypeScript existentes;
- ajustar enums somente se divergência comprovada e aprovada;
- criar estrutura do módulo e DTOs iniciais, conforme padrão do projeto;
- registrar o módulo no AppModule se for seguro e necessário.

Validação:
- `npm run typecheck`;
- `npm run build`;
- inspeção do diff;
- conferir que nenhuma alteração de schema/banco ocorreu.

Commit proposto:
`feat(contract-payments): add entity and module structure`

### Fase 3 — Testes unitários e de validação (Test-First)

Atividades:
- escrever testes do Service antes da implementação;
- criar mocks tipados do Repository;
- testar DTOs e enum validation;
- executar testes e confirmar que falham pelos motivos esperados, não por erro de configuração;
- medir cobertura inicial.

Validação:
- testes compilam;
- falhas iniciais demonstram ausência de comportamento esperado;
- sem `any` e sem `istanbul ignore`.

Commit proposto:
`test(contract-payments): add service and validation tests`

### Fase 4 — Implementação do CRUD

Atividades:
- implementar Service;
- implementar Controller e rotas;
- implementar DTOs finais;
- tratar erros PostgreSQL de forma específica;
- completar testes unitários até aprovação.

Validação:
- `npm run typecheck`;
- `npm run test:unit -- --runInBand` ou comando específico do projeto;
- `npm run build`;
- cobertura do módulo;
- revisão de tipos, mapeamentos e respostas HTTP.

Commit proposto:
`feat(contract-payments): implement CRUD and business rules`

### Fase 5 — Testes E2E e integração

Atividades:
- configurar testes HTTP;
- validar endpoints e pipes;
- executar testes isolados com mocks;
- executar integração real somente se necessária e com banco de testes protegido;
- verificar que Fuel Products continua funcionando.

Validação:
- testes E2E aprovados;
- teste de segurança da configuração do banco;
- nenhum acesso ao banco principal;
- regressão do módulo Fuel Products aprovada.

Commit proposto:
`test(contract-payments): add isolated API integration tests`

### Fase 6 — Revisão final, cobertura e documentação

Atividades:
- executar validações finais;
- revisar `git diff` e `git status`;
- confirmar ausência de `any`, ignores artificiais, secrets e mudanças fora de escopo;
- verificar cobertura alvo;
- atualizar documentação/relatório de implementação;
- confirmar histórico de commits da branch.

Validação:
- lint;
- typecheck;
- testes unitários;
- testes E2E;
- build;
- cobertura statements/branches/functions/lines;
- regressão de Fuel Products;
- banco principal não acessado.

Commit proposto:
`docs(contract-payments): finalize implementation and test report`

## 9. Comandos de validação

Usar os scripts que realmente existirem no `package.json`; não presumir nomes sem inspecionar.

```bash
npm run lint
npm run typecheck
npm run test:unit -- --runInBand
npm run test:e2e -- --runInBand
npm run build
npm run test:cov -- --runInBand
```

Executar os comandos individualmente quando for necessário identificar a origem de uma falha. Não encadear tudo com `&&` durante diagnóstico inicial, pois isso pode ocultar validações que ainda precisam ser executadas.

## 10. Critérios de conclusão

O módulo só poderá ser declarado concluído quando:

- [ ] schema integral de `contract_payments` documentado;
- [ ] enums TypeScript inspecionados e comparados com PostgreSQL;
- [ ] nenhum enum duplicado criado;
- [ ] entity alinhada ao schema;
- [ ] relação com Contracts validada;
- [ ] DTOs e validações coerentes com schema e regras aprovadas;
- [ ] CRUD implementado;
- [ ] testes unitários aprovados;
- [ ] testes E2E aprovados;
- [ ] regressão de Fuel Products aprovada;
- [ ] cobertura 100% nos quatro indicadores, ou exceções justificadas e explicitadas;
- [ ] lint, typecheck e build aprovados;
- [ ] `synchronize` e `migrationsRun` permanecem `false`;
- [ ] nenhum teste ou comando acessou `commodities_db`;
- [ ] histórico Git revisado e commits autorizados individualmente;
- [ ] documentação final atualizada.

## 10. Critérios de conclusão

O módulo só poderá ser declarado concluído quando:

- [ ] schema integral de `contract_payments` documentado;
- [ ] enums TypeScript inspecionados e comparados com PostgreSQL;
- [ ] nenhum enum duplicado criado;
- [ ] entity alinhada ao schema;
- [ ] relação com Contracts validada;
- [ ] DTOs e validações coerentes com schema e regras aprovadas;
- [ ] CRUD implementado;
- [ ] testes unitários aprovados;
- [ ] testes E2E aprovados;
- [ ] regressão de Fuel Products aprovada;
- [ ] cobertura 100% nos quatro indicadores, ou exceções justificadas e explicitadas;
- [ ] lint, typecheck e build aprovados;
- [ ] `synchronize` e `migrationsRun` permanecem `false`;
- [ ] nenhum teste ou comando acessou `commodities_db`;
- [ ] histórico Git revisado e commits autorizados individualmente;
- [ ] documentação final atualizada.

## 11. Regras de Git

1. Antes de qualquer alteração, registrar `git status --short --branch` e branch atual.
2. Não trocar de branch nem criar branch antes de avaliar alterações pendentes.
3. Criar branch de trabalho somente após confirmar que não haverá perda de trabalho existente. Nome sugerido: `feat/contract-payments`.
4. Nunca usar `git add .` ou `git add -A`.
5. Adicionar arquivos explicitamente, revisando cada caminho.
6. Nunca incluir `.env`, credenciais, dumps com dados reais ou arquivos temporários.
7. Antes de cada commit, apresentar:
   - fase concluída;
   - arquivos incluídos;
   - resumo do diff;
   - comandos executados e resultados;
   - mensagem proposta.
8. Aguardar a frase exata `AUTORIZO COMMIT`.
9. A autorização vale somente para o commit apresentado.
10. Depois do commit, mostrar `git status --short --branch` e `git log -1 --oneline`.
11. Não avançar para a próxima fase antes de concluir o checkpoint Git da fase atual ou receber decisão explícita do usuário.

## 10. Critérios de conclusão

O módulo só poderá ser declarado concluído quando:

- [ ] schema integral de `contract_payments` documentado;
- [ ] enums TypeScript inspecionados e comparados com PostgreSQL;
- [ ] nenhum enum duplicado criado;
- [ ] entity alinhada ao schema;
- [ ] relação com Contracts validada;
- [ ] DTOs e validações coerentes com schema e regras aprovadas;
- [ ] CRUD implementado;
- [ ] testes unitários aprovados;
- [ ] testes E2E aprovados;
- [ ] regressão de Fuel Products aprovada;
- [ ] cobertura 100% nos quatro indicadores, ou exceções justificadas e explicitadas;
- [ ] lint, typecheck e build aprovados;
- [ ] `synchronize` e `migrationsRun` permanecem `false`;
- [ ] nenhum teste ou comando acessou `commodities_db`;
- [ ] histórico Git revisado e commits autorizados individualmente;
- [ ] documentação final atualizada.

## 11. Regras de Git

1. Antes de qualquer alteração, registrar `git status --short --branch` e branch atual.
2. Não trocar de branch nem criar branch antes de avaliar alterações pendentes.
3. Criar branch de trabalho somente após confirmar que não haverá perda de trabalho existente. Nome sugerido: `feat/contract-payments`.
4. Nunca usar `git add .` ou `git add -A`.
5. Adicionar arquivos explicitamente, revisando cada caminho.
6. Nunca incluir `.env`, credenciais, dumps com dados reais ou arquivos temporários.
7. Antes de cada commit, apresentar:
   - fase concluída;
   - arquivos incluídos;
   - resumo do diff;
   - comandos executados e resultados;
   - mensagem proposta.
8. Aguardar a frase exata `AUTORIZO COMMIT`.
9. A autorização vale somente para o commit apresentado.
10. Depois do commit, mostrar `git status --short --branch` e `git log -1 --oneline`.
11. Não avançar para a próxima fase antes de concluir o checkpoint Git da fase atual ou receber decisão explícita do usuário.

## 11. Instrução para o executor/IA

Trabalhe como engenheiro responsável pela implementação no repositório local.

Trabalhe como engenheiro responsável pela implementação no repositório local.

- Comece exclusivamente pela **Fase 1 — Inspeção e contrato do schema**.
- Não crie, edite ou remova arquivos na primeira execução.
- Não assumir que os enums atuais estão desatualizados ou corretos: leia os arquivos e compare com o schema.
- Dê atenção especial aos caminhos:
  - `src/database/enums/contract-payment-status.enum.ts`
  - `src/database/enums/contract-type.enum.ts`
- Use o módulo Contracts concluído como referência de convenções, sem copiá-lo cegamente.
- Não altere Companies, Incoterms ou Product Categories fora do escopo.
- Não toque no banco principal.
- Ao concluir a Fase 1, entregue o relatório completo, a lista de arquivos envolvidos e o commit proposto. **Pare e aguarde autorização antes de criar qualquer commit ou iniciar a Fase 2.**
