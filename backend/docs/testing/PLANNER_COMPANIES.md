# PLANNER COMPANIES

## Planejamento de testes unitários e de integração — Wolf Business Advisor API

### 1. OBJETIVO

Desenvolver uma suíte completa de testes para o módulo `Companies`, utilizando abordagem **Test-First (TDD)**.

A primeira fase deverá criar exclusivamente os testes unitários do `CompaniesService`, sem implementar sua lógica de negócio.

Após a criação e validação dos testes, o desenvolvimento da lógica do Service deverá ser realizado para atender aos cenários especificados.

Na segunda fase, deverão ser implementados testes de integração do `CompaniesController`, validando os mesmos cenários funcionais, a comunicação HTTP, a validação dos DTOs, o Swagger e o tratamento centralizado de exceções.

### 2. CONTEXTO TÉCNICO

Projeto: Wolf Business Advisor API.

Stack obrigatória:

- NestJS 11.
- TypeScript.
- TypeORM 0.3.
- PostgreSQL.
- Jest.
- Supertest.
- class-validator.
- class-transformer.
- @nestjs/swagger.

**Não utilizar Sequelize.**

O PostgreSQL existente é a fonte da verdade do schema.

Banco de dados:

- Banco principal: `commodities_db`.
- Banco isolado para desenvolvimento e testes: `commodities_db_testes_dev`.

É proibido executar testes contra `commodities_db`.

Não utilizar SQLite ou banco em memória.

A configuração de testes deverá utilizar variáveis de ambiente próprias, preferencialmente `.env.test`, sem compartilhar credenciais do banco principal.

### 3. ESTRUTURA EXISTENTE

Entidade:

`src/database/entities/company.entity.ts`

DTOs:

`src/modules/companies/dto/create-company.dto.ts`

`src/modules/companies/dto/update-company.dto.ts`

`src/modules/companies/dto/response-company.dto.ts`

Service:

`src/modules/companies/companies.service.ts`

Controller:

`src/modules/companies/companies.controller.ts`

Module:

`src/modules/companies/companies.module.ts`

Validador personalizado:

`src/resources/dto/email-eh-unico.validator.ts`

O projeto já utiliza:

- TypeORM Repository.
- Injeção de dependências do NestJS.
- ValidationPipe global.
- Swagger.
- Decorators do class-validator.
- PostgreSQL com UUID.
- `synchronize: false`.

### 4. REGRAS IMPORTANTES

1. Não modificar os DTOs, entidades ou schema do banco para fazer os testes passarem, salvo quando um problema real for identificado e justificado.
2. Não alterar o banco principal.
3. Não habilitar `synchronize: true`.
4. Não criar migrations que modifiquem o schema existente sem autorização.
5. Não utilizar mocks de Sequelize.
6. Utilizar mocks do TypeORM Repository nos testes unitários.
7. Não implementar a lógica do Service durante a primeira fase.
8. Não modificar os testes para acomodar uma implementação incorreta.
9. Não utilizar dados reais de clientes ou empresas.
10. Utilizar UUIDs e dados fictícios nos testes.

---

# FASE 1 — TESTES UNITÁRIOS DO CompaniesService

O `CompaniesService` deverá ser tratado inicialmente como um serviço ainda não implementado.

Se os métodos não existirem, criar somente suas assinaturas e implementações provisórias com `throw new Error('Não implementado ainda')`.

Não implementar regras de negócio nesta fase.

Arquivo:

`tests/modules/companies/companies.service.spec.ts`

Utilizar:

- Jest.
- @nestjs/testing.
- getRepositoryToken.
- Repository mockado.
- jest.fn().
- beforeEach com jest.clearAllMocks().
- Padrão AAA: Arrange, Act, Assert.
- Nomes de testes em português, camelCase.

Criar uma função auxiliar:

`criarEmpresa()`

Deverá retornar uma empresa fictícia com UUID e todos os campos existentes na entidade.

Criar também:

`criarCreateCompanyRequest()`

Deverá retornar um objeto válido de CreateCompanyDto.

## CENÁRIOS DE CRIAÇÃO

1. deveCriarEmpresaComSucesso

Dados válidos:

- Repository.create prepara a entidade.
- Repository.save persiste a empresa.
- Retorna ResponseCompanyDto com UUID gerado e dados corretos.

2. deveLancarExcecaoQuandoEmailDuplicado

- Repository verifica a existência de outra empresa com o mesmo e-mail.
- Quando existir, lança ConflictException.
- Não deve persistir a empresa.

3. deveCriarEmpresaSemEmail

- E-mail opcional não informado.
- Deve permitir o cadastro.
- Persiste e retorna a empresa corretamente.

## CENÁRIOS DE BUSCA

4. deveBuscarEmpresaPorIdComSucesso

- UUID existente.
- Repository.findOneBy retorna a empresa.
- Retorna ResponseCompanyDto.

5. deveLancarExcecaoQuandoEmpresaNaoExiste

- UUID inexistente.
- Repository não encontra registro.
- Lança NotFoundException.

## CENÁRIOS DE LISTAGEM

6. deveListarTodasEmpresas

- Repository.find retorna empresas.
- Retorna uma lista de ResponseCompanyDto.

7. deveRetornarListaVaziaQuandoNaoHaEmpresas

- Repository.find retorna [].
- Service retorna [].

## CENÁRIOS DE ATUALIZAÇÃO

8. deveAtualizarEmpresaComSucesso

- Empresa existe.
- Atualiza os campos enviados.
- Persiste com Repository.save.
- Retorna ResponseCompanyDto atualizado.

9. deveLancarExcecaoAoAtualizarEmpresaInexistente

- UUID inexistente.
- Lança NotFoundException.

10. devePermitirManterOProprioEmail

- Empresa existente.
- Request mantém o mesmo e-mail cadastrado.
- Não deve lançar ConflictException.

11. deveLancarExcecaoQuandoAtualizarParaEmailDeOutraEmpresa

- Outra empresa já utiliza o e-mail informado.
- Lança ConflictException.
- Não deve persistir a alteração.

12. deveAtualizarEmpresaSemAlterarCamposNaoInformados

- Request contém apenas alguns campos.
- Campos ausentes devem permanecer inalterados.
- Retorna a entidade atualizada.

## CENÁRIOS DE DELEÇÃO

13. deveDeletarEmpresaComSucesso

- Empresa existe.
- Repository.remove ou Repository.delete é chamado conforme a estratégia adotada.
- Não retorna conteúdo.

14. deveLancarExcecaoAoDeletarEmpresaInexistente

- UUID inexistente.
- Lança NotFoundException.

15. deveLancarExcecaoQuandoEmpresaPossuiRelacionamentos

- Simular violação de chave estrangeira PostgreSQL.
- O Service deve traduzir a violação conhecida para ConflictException ou exceção de domínio equivalente.
- Não deve ocultar erros inesperados do banco.

## PADRÃO DE MOCKS

Mockar o repositório injetado:

- find
- findOneBy
- existsBy ou findOneBy, conforme a implementação escolhida
- create
- save
- remove/delete

Utilizar mockResolvedValue nos métodos assíncronos.

Para exceções:

`await expect(...).rejects.toThrow(...)`

Verificar também:

`expect(repository.save).toHaveBeenCalledWith(...)`

Não implementar SQL ou conexão PostgreSQL nos testes unitários.

---

# FASE 2 — TESTES UNITÁRIOS DO VALIDADOR EmailEhUnico

Arquivo:

`tests/resources/email-eh-unico.validator.spec.ts`

Testar o comportamento do decorator personalizado.

Cenários:

1. deveRetornarTrueQuandoEmailNaoExiste
2. deveRetornarFalseQuandoEmailJaExiste
3. deveRetornarTrueQuandoEmailNaoFoiInformado
4. deveConsultarCompaniesService
5. devePropagarErroInesperadoDoRepository

O validador deve consultar `companies.email`, nunca a tabela de usuários.

Importante: a validação de unicidade no cadastro e na atualização deve ser coerente com o Service.

No cadastro, qualquer empresa com o mesmo e-mail representa duplicidade.

Na atualização, a própria empresa deve ser excluída da comparação.

O teste do decorator deve validar sua integração com o container do NestJS, quando aplicável.

---

# FASE 3 — IMPLEMENTAÇÃO DO CompaniesService

Somente depois da criação dos testes unitários, implementar os métodos do Service.

Métodos esperados:

- criar(request: CreateCompanyDto)
- listar()
- buscarPorId(id: string)
- atualizar(id: string, request: UpdateCompanyDto)
- deletar(id: string)

Regras:

### Criação

- Validar duplicidade de e-mail quando informado.
- Criar entidade por meio de Repository.create.
- Persistir usando Repository.save.
- Retornar ResponseCompanyDto.

### Busca

- Consultar por UUID.
- Se não encontrar, lançar NotFoundException.

### Listagem

- Retornar todas as empresas.
- Quando não houver registros, retornar [].

### Atualização

- Buscar a empresa por UUID.
- Se não existir, lançar NotFoundException.
- Verificar duplicidade do novo e-mail, excluindo a própria empresa da comparação.
- Atualizar somente os campos enviados.
- Persistir e retornar ResponseCompanyDto.

### Deleção

- Buscar a empresa.
- Se não existir, lançar NotFoundException.
- Remover respeitando as FKs existentes.
- Traduzir violações conhecidas de integridade referencial para ConflictException.
- Nunca realizar exclusão em cascata.

Não utilizar cascade remove.

Não alterar o schema PostgreSQL.

---

# FASE 4 — TESTES DE INTEGRAÇÃO DO CompaniesController

Arquivo:

`tests/modules/companies/companies.controller.e2e-spec.ts`

Utilizar Supertest contra a aplicação NestJS inicializada com `createNestApplication()`.

Não executar `app.listen()` nos testes.

Utilizar o controller e o service reais, conectados ao banco isolado.

Não utilizar mocks do CompaniesService nos testes de integração.

Os testes deverão validar:

- Rotas HTTP.
- Status HTTP.
- JSON de resposta.
- Validação dos DTOs.
- Exceções.
- Tratamento centralizado de erros.
- Integração real com PostgreSQL.

## ROTAS E CENÁRIOS

### POST /api/companies

1. deveCriarEmpresaComStatus201
2. deveRetornar409QuandoEmailDuplicado
3. deveRetornar400QuandoNomeNaoForInformado
4. deveRetornar400QuandoNomeUltrapassar150Caracteres
5. deveCriarEmpresaSemEmail
6. deveRetornar400QuandoEmailForInvalido
7. deveRetornar400QuandoExistirPropriedadeNaoPermitida

### GET /api/companies

8. deveListarEmpresasComStatus200
9. deveRetornarArrayVazioQuandoNaoExistiremEmpresas

### GET /api/companies/:id

10. deveBuscarEmpresaComStatus200
11. deveRetornar404QuandoEmpresaNaoExistir
12. deveRetornar400QuandoUUIDForInvalido

### PATCH /api/companies/:id

13. deveAtualizarEmpresaComStatus200
14. deveRetornar404QuandoEmpresaNaoExistir
15. devePermitirManterOProprioEmail
16. deveRetornar409QuandoEmailPertencerAOutraEmpresa
17. deveAtualizarSomenteCamposEnviados
18. deveRetornar400QuandoEmailForInvalido
19. deveRetornar400QuandoExistirPropriedadeNaoPermitida

### DELETE /api/companies/:id

20. deveDeletarEmpresaComStatus204
21. deveRetornar404QuandoEmpresaNaoExistir
22. deveRetornar400QuandoUUIDForInvalido
23. deveRetornar409QuandoEmpresaPossuirRelacionamentos

---

# FASE 5 — TRATAMENTO DE EXCEÇÕES HTTP

Os testes devem validar a tradução das exceções para HTTP.

Mapeamento esperado:

| Exceção                      | HTTP |
| ---------------------------- | ---: |
| BadRequestException          |  400 |
| UnauthorizedException        |  401 |
| ForbiddenException           |  403 |
| NotFoundException            |  404 |
| ConflictException            |  409 |
| UnprocessableEntityException |  422 |
| InternalServerErrorException |  500 |

O ValidationPipe global deverá manter:

- transform: true
- whitelist: true
- forbidNonWhitelisted: true

As exceções devem respeitar o middleware ou filtro global de tratamento de erros já existente no projeto.

Não criar um segundo mecanismo de tratamento de exceções.

Verificar se a estrutura de resposta JSON do errorHandler/filtro global é preservada.

Se o projeto ainda não possuir filtro global, documentar essa ausência antes de propor sua implementação.

Não inventar uma estrutura de resposta incompatível com o padrão existente.

---

# FASE 6 — BANCO DE DADOS EXCLUSIVO PARA TESTES

Banco de testes e desenvolvimento:

`commodities_db_testes_dev`

Banco principal:

`commodities_db`

É expressamente proibido conectar os testes ao banco principal.

Configurar variáveis específicas:

`.env.test`

Exemplo:

DB_HOST=127.0.0.1
DB_PORT=5434
DB_USERNAME=wolf
DB_PASSWORD=senha_exclusiva_de_teste
DB_DATABASE=commodities_db_testes_dev
NODE_ENV=test

Nunca versionar credenciais.

Antes de iniciar a suíte de integração:

1. Verificar NODE_ENV=test.
2. Validar que DB_DATABASE é exatamente commodities_db_testes_dev.
3. Interromper a execução se a validação falhar.
4. Conectar exclusivamente ao banco isolado.
5. Preparar as tabelas por meio de migrations ou fixture SQL compatível com o schema real.
6. Limpar os dados de teste antes de cada suíte, sem modificar a estrutura.
7. Executar os testes.
8. Encerrar a aplicação e as conexões.

Não habilitar synchronize: true.

Não executar migrations de produção automaticamente.

Os testes unitários não devem exigir conexão com PostgreSQL.

## LOGGING SQL

Durante os testes de integração, habilitar logging das queries SQL executadas pelo TypeORM.

Preferencialmente utilizar:

`logging: ['query', 'error']`

Os logs devem permitir identificar:

- SELECT.
- INSERT.
- UPDATE.
- DELETE.
- Erros SQL.
- Violações de constraints.

Não registrar senhas, tokens ou dados pessoais reais.

---

# FASE 7 — ORGANIZAÇÃO DOS TESTES

Estrutura esperada:

tests/
├── modules/
│ └── companies/
│ ├── companies.service.spec.ts
│ └── companies.controller.e2e-spec.ts
└── resources/
└── email-eh-unico.validator.spec.ts

O projeto poderá utilizar `test/jest-e2e.json` ou configuração equivalente, desde que os testes unitários e de integração tenham configurações independentes.

Scripts esperados:

- npm run test
- npm run test:watch
- npm run test:cov
- npm run test:e2e
- npm run test:companies

Não misturar testes unitários com testes que exigem conexão PostgreSQL.

---

# FASE 8 — CRITÉRIOS DE ACEITAÇÃO

A implementação somente será considerada concluída quando:

1. Todos os testes unitários passarem.
2. Todos os testes do validador passarem.
3. Todos os testes de integração passarem.
4. Os códigos HTTP corresponderem às exceções esperadas.
5. O Swagger refletir corretamente os DTOs e endpoints.
6. O build do NestJS passar.
7. A conexão dos testes estiver restrita a commodities_db_testes_dev.
8. O banco commodities_db permanecer intacto.
9. Não houver alterações não autorizadas no schema.
10. Não houver exclusão em cascata.

### 11. COBERTURA DE TESTES — 100% OBRIGATÓRIO

A cobertura de testes deverá atingir **100% em todas as métricas do Jest** para o escopo do módulo Companies.

Métricas obrigatórias:

| Métrica    | Cobertura exigida |
| ---------- | ----------------: |
| Statements |              100% |
| Branches   |              100% |
| Functions  |              100% |
| Lines      |              100% |

Configurar o Jest para exigir esses limites:

```typescript
coverageThreshold: {
  global: {
    branches: 100,
    functions: 100,
    lines: 100,
    statements: 100,
  },
},
```

Requisitos adicionais:

1. Incluir no relatório todos os arquivos de produção pertencentes ao módulo Companies e ao validador EmailEhUnico.
2. Não excluir linhas, métodos, funções ou branches apenas para atingir artificialmente a cobertura.
3. Não utilizar `/* istanbul ignore */`, `/* c8 ignore */` ou mecanismos equivalentes para ocultar código não testado.
4. Testar caminhos de sucesso, falha, validações condicionais e tratamento de exceções.
5. Cobrir todas as condições dos métodos do CompaniesService.
6. Cobrir todos os branches do EmailEhUnicoValidator.
7. Executar os testes unitários e de integração separadamente e gerar relatórios de cobertura.
8. Não considerar testes de integração como substitutos dos testes unitários.
9. Investigar e corrigir toda linha ou branch não coberto.
10. Não modificar ou remover cenários de teste para atingir o percentual exigido.

**Critério de aprovação:** o módulo Companies somente poderá ser considerado concluído quando todas as métricas de cobertura atingirem exatamente 100%, sem exceções ou exclusões artificiais.

Executar e validar:

```bash
npm run test:cov
npm run test:e2e -- --coverage
```

Se necessário, configurar relatórios independentes para testes unitários e de integração, garantindo que ambos atinjam os limites estabelecidos.

### ORDEM OBRIGATÓRIA DE EXECUÇÃO

**Primeiro:** analisar os arquivos existentes e a configuração Jest.

**Segundo:** criar somente os testes unitários do CompaniesService e do EmailEhUnicoValidator.

**Terceiro:** executar os testes e confirmar que as falhas são decorrentes dos métodos ainda não implementados.

**Quarto:** implementar a lógica do CompaniesService sem alterar os testes.

**Quinto:** executar novamente todos os testes unitários.

**Sexto:** criar os testes de integração do CompaniesController.

**Sétimo:** preparar e validar o banco commodities_db_testes_dev.

**Oitavo:** executar a suíte de integração e corrigir exclusivamente a implementação, sem enfraquecer os testes.

**Nono:** executar build, testes unitários, integração e relatório de cobertura.

### INSTRUÇÃO FINAL

Trabalhe de maneira incremental e respeite a abordagem Test-First.

Antes de criar ou modificar qualquer arquivo, analise a estrutura real do projeto.

Não presuma que arquivos, filtros, configurações ou dependências existem sem verificá-los.

Não reescreva arquivos que já estejam corretamente implementados.

Não implemente antecipadamente a lógica de negócio.

Os testes são a especificação do comportamento esperado do CompaniesService.

A lógica deverá ser desenvolvida posteriormente para satisfazer os testes, sem modificar os cenários definidos.

Preserve a arquitetura NestJS, TypeORM e PostgreSQL já adotada pelo projeto Wolf Business Advisor.
