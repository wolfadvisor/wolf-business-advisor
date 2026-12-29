# PLANNER COMPANIES

## Planejamento de desenvolvimento e testes automatizados

**Projeto:** Wolf Business Advisor API
**Módulo:** Companies
**Metodologia:** Test-First Development (TDD)
**ORM:** TypeORM
**Banco de dados:** PostgreSQL
**Cobertura exigida:** 100%

---

# 1. OBJETIVO

Desenvolver e validar o módulo `Companies` da Wolf Business Advisor API utilizando Test-First Development (TDD).

O planejamento estabelece as regras para criação dos testes unitários, testes de integração, validação das regras de negócio e garantia de qualidade da implementação.

Objetivos:

- Validar todas as operações do módulo Companies.
- Garantir o funcionamento correto das entidades e DTOs.
- Validar a unicidade do e-mail comercial.
- Garantir que a atualização parcial preserve os campos não informados.
- Validar os relacionamentos com as demais tabelas.
- Utilizar PostgreSQL real nos testes de integração.
- Isolar completamente os testes unitários do banco de dados.
- Garantir 100% de cobertura nos quatro indicadores do Jest.

# 2. TECNOLOGIAS E RESTRIÇÕES

## 2.1. Tecnologias obrigatórias

- NestJS 11.
- TypeScript.
- Jest e ts-jest.
- `@nestjs/testing`.
- TypeORM 0.3.
- `@nestjs/typeorm`.
- PostgreSQL.
- Supertest.
- class-validator.
- class-transformer.
- Swagger.

## 2.2. Restrições técnicas

É obrigatório utilizar TypeORM, PostgreSQL, Jest, Supertest e mocks para isolamento dos testes unitários.

É proibido:

- Utilizar Sequelize.
- Utilizar SQLite.
- Utilizar banco em memória como substituto do PostgreSQL.
- Executar testes contra o banco principal.
- Utilizar `synchronize: true`.
- Alterar o schema existente sem autorização.
- Excluir testes ou reduzir cobertura para fazer a suíte passar.
- Utilizar mocks nos testes E2E para substituir a lógica principal do módulo.

# 3. ESTRUTURA EXISTENTE

## 3.1. Arquivos existentes

**Entidade:**

`src/database/entities/company.entity.ts`

**DTOs:**

- `src/modules/companies/dto/create-company.dto.ts`
- `src/modules/companies/dto/update-company.dto.ts`
- `src/modules/companies/dto/response-company.dto.ts`

**Service:**

`src/modules/companies/companies.service.ts`

**Controller:**

`src/modules/companies/companies.controller.ts`

**Module:**

`src/modules/companies/companies.module.ts`

**Validador personalizado:**

`src/resources/dto/email-eh-unico.validator.ts`

## 3.2. Tecnologias e recursos já utilizados

O projeto já utiliza:

- TypeORM Repository.
- Injeção de dependências do NestJS.
- `@InjectRepository(CompanyEntity)`.
- ValidationPipe global.
- Swagger.
- Decorators do class-validator.
- PostgreSQL com UUID.
- `synchronize: false`.

## 3.3. Estratégia de mocks para testes unitários

Como o `CompaniesService` utiliza `@InjectRepository(CompanyEntity)`, todos os seus testes unitários deverão utilizar `getRepositoryToken(CompanyEntity)`, importado de `@nestjs/typeorm`.

O repositório deverá ser substituído por um mock utilizando `useValue`, sem estabelecer conexão com PostgreSQL.

Exemplo:

```typescript
{
  provide: getRepositoryToken(CompanyEntity),
  useValue: mockCompanyRepository,
}
```

O mock deverá simular somente os métodos efetivamente utilizados pelo service. A lista poderá incluir `create`, `save`, `find`, `findOne`, `findOneBy`, `existsBy`, `update` e `delete`, mas deverá ser confirmada após a inspeção da implementação real.

Os retornos deverão ser controlados individualmente com `mockResolvedValue()`, `mockRejectedValue()` ou `mockReturnValue()`. Os testes também deverão verificar as chamadas e os argumentos enviados ao repositório.

### Exemplo de configuração

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';

import { CompaniesService } from './companies.service';
import { CompanyEntity } from '../../database/entities/company.entity';

describe('CompaniesService', () => {
  let service: CompaniesService;

  const mockCompanyRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findOneBy: jest.fn(),
    existsBy: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CompaniesService,
        {
          provide: getRepositoryToken(CompanyEntity),
          useValue: mockCompanyRepository,
        },
      ],
    }).compile();

    service = module.get<CompaniesService>(CompaniesService);
  });

  afterEach(() => {
    jest.resetAllMocks();
  });
});
```

Regras obrigatórias:

1. Utilizar `getRepositoryToken(CompanyEntity)`.
2. Utilizar `useValue` para fornecer o repositório simulado.
3. Não inicializar `TypeOrmModule.forRoot()` nos testes unitários.
4. Não estabelecer conexão com PostgreSQL.
5. Não executar migrations nos testes unitários.
6. Limpar os mocks entre os testes.
7. Não compartilhar estados ou resultados entre cenários.

## 3.4. Mock do EmailEhUnicoValidator

O `EmailEhUnicoValidator` depende diretamente de `CompaniesService`. Seus testes deverão utilizar um mock dessa classe, e não um mock direto do repositório.

Exemplo:

```typescript
const mockCompaniesService = {
  emailExiste: jest.fn(),
};

const module = await Test.createTestingModule({
  providers: [
    EmailEhUnicoValidator,
    {
      provide: CompaniesService,
      useValue: mockCompaniesService,
    },
  ],
}).compile();
```

## 3.5. Diretriz de implementação

Todos os arquivos existentes deverão ser inspecionados antes da criação dos testes.

Não recriar entidades, DTOs, services, controllers ou módulos que já existam. A implementação deverá respeitar a estrutura atual, os nomes reais dos métodos, os imports, os tipos definidos nas entidades, os contratos dos DTOs e o schema PostgreSQL.

Qualquer alteração necessária deverá ser realizada incrementalmente, seguindo TDD.

# 4. REGRAS DE NEGÓCIO DO MÓDULO COMPANIES

## 4.1. Criação de empresa

O sistema deverá:

- Exigir o nome da empresa.
- Permitir endereço opcional.
- Permitir país opcional.
- Permitir número de registro comercial opcional.
- Permitir número fiscal opcional.
- Permitir e-mail opcional.
- Permitir telefone opcional.
- Validar o formato do e-mail quando informado.
- Rejeitar e-mail já cadastrado.
- Respeitar os limites de tamanho definidos na entidade e no DTO.

## 4.2. Consulta de empresas

O sistema deverá:

- Buscar uma empresa pelo UUID.
- Retornar os dados da empresa encontrada.
- Retornar `NotFoundException` quando a empresa não existir.
- Listar todas as empresas.
- Retornar um array vazio quando não existirem registros.

## 4.3. Atualização de empresa

O sistema deverá permitir atualização parcial por meio do PATCH.

Regras:

- Atualizar somente os campos informados.
- Preservar os campos omitidos.
- Permitir manter o próprio e-mail.
- Rejeitar e-mail pertencente a outra empresa.
- Validar o formato do novo e-mail.
- Rejeitar atualização de empresa inexistente.
- Utilizar o ID da empresa na verificação de duplicidade.

### Regra especial para e-mail

O validator `@EmailEhUnico()` não deverá ser reutilizado diretamente no PATCH sem considerar o ID do registro atual.

Se a empresa mantiver seu próprio e-mail, a validação deverá permitir a operação. Se tentar utilizar o e-mail de outra empresa, deverá ocorrer conflito.

A verificação de duplicidade deverá ser realizada no momento da atualização, considerando o ID da empresa.

## 4.4. Exclusão de empresa

O sistema deverá:

- Permitir excluir empresas existentes quando não houver impedimento de relacionamento.
- Retornar 404 quando a empresa não existir.
- Impedir exclusão quando houver relacionamentos que violem as regras de integridade referencial.
- Converter violações de chave estrangeira em respostas HTTP apropriadas.

# 5. TESTES UNITÁRIOS DO COMPANIES SERVICE

Arquivo:

`src/modules/companies/companies.service.spec.ts`

Criar os seguintes cenários:

| Nº  | Nome do teste                                             | Comportamento esperado                |
| --- | --------------------------------------------------------- | ------------------------------------- |
| 1   | `deveCriarEmpresaComSucesso`                              | Criar e persistir uma empresa válida. |
| 2   | `deveLancarExcecaoQuandoEmailDuplicado`                   | Rejeitar e-mail já cadastrado.        |
| 3   | `deveCriarEmpresaSemEmail`                                | Permitir criação sem e-mail.          |
| 4   | `deveBuscarEmpresaPorIdComSucesso`                        | Retornar empresa existente.           |
| 5   | `deveLancarExcecaoQuandoEmpresaNaoExiste`                 | Retornar NotFoundException.           |
| 6   | `deveListarTodasEmpresas`                                 | Retornar todas as empresas.           |
| 7   | `deveRetornarListaVaziaQuandoNaoHaEmpresas`               | Retornar array vazio.                 |
| 8   | `deveAtualizarEmpresaComSucesso`                          | Atualizar os campos informados.       |
| 9   | `deveLancarExcecaoAoAtualizarEmpresaInexistente`          | Rejeitar atualização inexistente.     |
| 10  | `devePermitirManterOProprioEmail`                         | Permitir manter o e-mail atual.       |
| 11  | `deveLancarExcecaoQuandoAtualizarParaEmailDeOutraEmpresa` | Rejeitar e-mail de outra empresa.     |
| 12  | `deveAtualizarEmpresaSemAlterarCamposNaoInformados`       | Preservar campos omitidos.            |
| 13  | `deveDeletarEmpresaComSucesso`                            | Excluir empresa existente.            |
| 14  | `deveLancarExcecaoAoDeletarEmpresaInexistente`            | Rejeitar exclusão inexistente.        |
| 15  | `deveLancarExcecaoQuandoEmpresaPossuiRelacionamentos`     | Tratar conflito de relacionamento.    |

Os testes deverão verificar resultados, exceções, chamadas ao repositório, argumentos enviados, integridade dos dados e comportamento dos campos opcionais.

# 6. TESTES UNITÁRIOS DO EMAILEHUNICOVALIDATOR

Arquivo:

`src/resources/dto/email-eh-unico.validator.spec.ts`

Criar os seguintes cenários:

1. `deveRetornarTrueQuandoEmailNaoExiste`
2. `deveRetornarFalseQuandoEmailJaExiste`
3. `deveRetornarTrueQuandoEmailNaoForInformado`
4. `deveRetornarTrueQuandoEmailForVazio`
5. `devePropagarErroQuandoConsultaFalhar`

Verificar também:

- Se `CompaniesService.emailExiste()` foi chamado corretamente.
- Se o e-mail foi passado como argumento.
- Se a mensagem padrão de erro corresponde à regra definida.
- Se os retornos booleanos estão corretos.

Os testes deverão utilizar mock de `CompaniesService`.

# 7. ESTRATÉGIA DE TESTES DE INTEGRAÇÃO

Os testes de integração deverão executar a aplicação NestJS real, utilizando:

- `Test.createTestingModule()`.
- `createNestApplication()`.
- Supertest.
- TypeORM real.
- PostgreSQL real.
- ValidationPipe global.
- Módulos reais da aplicação.

Não utilizar `app.listen()`. A aplicação deverá ser inicializada com `beforeAll()` e encerrada com `afterAll()`.

## 7.1. Banco exclusivo de testes

Nome obrigatório:

`commodities_db_testes_dev`

Arquivo de schema:

`database/test/commodities_schema_test.sql`

O schema deverá reproduzir a estrutura autorizada do banco existente, sem copiar dados de produção.

Deverá contemplar:

- Tabelas.
- ENUMs.
- Chaves primárias.
- Chaves estrangeiras.
- Índices.
- Constraints.
- Defaults.
- Tipos de dados.
- Relacionamentos.

A estrutura deverá ser obtida do banco existente, sem reconstrução baseada em suposições.

## 7.2. Configuração do ambiente

Arquivo `.env.test`:

```dotenv
NODE_ENV=test

DB_HOST=127.0.0.1
DB_PORT=5434
DB_USERNAME=wolf
DB_PASSWORD=SENHA_EXCLUSIVA_DE_TESTE
DB_DATABASE=commodities_db_testes_dev
```

O arquivo `.env.test` deverá permanecer fora do Git. Não inserir credenciais reais em arquivos versionados.

## 7.3. Proteção obrigatória do banco

Antes de inicializar a conexão de integração, validar:

```typescript
if (
  process.env.NODE_ENV !== 'test' ||
  process.env.DB_DATABASE !== 'commodities_db_testes_dev'
) {
  throw new Error(
    'Execução abortada: banco de dados não autorizado para testes.',
  );
}
```

Se qualquer condição não for atendida, a execução deverá ser interrompida.

É proibido executar testes de integração contra `commodities_db`. O banco principal deverá permanecer intacto.

## 7.4. Configuração TypeORM

Nos testes de integração:

- Utilizar PostgreSQL real.
- Manter `synchronize: false`.
- Manter `migrationsRun: false`, salvo configuração específica e controlada.
- Habilitar logging SQL durante os testes de integração.
- Utilizar fixtures ou migrations de teste compatíveis com o schema.
- Limpar os registros criados pelos testes de maneira controlada.
- Não alterar automaticamente o schema de produção.

# 8. TESTES DE INTEGRAÇÃO DO COMPANIES CONTROLLER

Arquivo:

`test/companies.e2e-spec.ts`

Criar os seguintes cenários:

| Nº  | Método | Cenário                                       |
| --- | ------ | --------------------------------------------- |
| 1   | POST   | Criar empresa com sucesso.                    |
| 2   | POST   | Criar empresa sem e-mail.                     |
| 3   | POST   | Rejeitar e-mail inválido.                     |
| 4   | POST   | Rejeitar e-mail duplicado.                    |
| 5   | POST   | Rejeitar nome ausente.                        |
| 6   | POST   | Rejeitar nome vazio.                          |
| 7   | POST   | Rejeitar propriedades desconhecidas.          |
| 8   | POST   | Rejeitar campos acima do limite.              |
| 9   | GET    | Listar empresas.                              |
| 10  | GET    | Retornar lista vazia.                         |
| 11  | GET    | Consultar empresa por UUID.                   |
| 12  | GET    | Retornar 404 para empresa inexistente.        |
| 13  | PATCH  | Atualizar empresa.                            |
| 14  | PATCH  | Manter o próprio e-mail.                      |
| 15  | PATCH  | Rejeitar e-mail de outra empresa.             |
| 16  | PATCH  | Preservar campos omitidos.                    |
| 17  | PATCH  | Retornar 404 para empresa inexistente.        |
| 18  | PATCH  | Rejeitar e-mail inválido.                     |
| 19  | DELETE | Excluir empresa.                              |
| 20  | DELETE | Retornar 404 para empresa inexistente.        |
| 21  | DELETE | Rejeitar exclusão com relacionamentos.        |
| 22  | HTTP   | Verificar formato e conteúdo das respostas.   |
| 23  | HTTP   | Verificar códigos HTTP e tratamento de erros. |

A suíte deverá utilizar o CompaniesService real e o TypeORM real. Não substituir a lógica principal do módulo por mocks.

## 8.1. Códigos HTTP esperados

| Operação                   | Código |
| -------------------------- | -----: |
| Criação                    |    201 |
| Consulta                   |    200 |
| Listagem                   |    200 |
| Atualização                |    200 |
| Exclusão sem conteúdo      |    204 |
| Validação inválida         |    400 |
| Registro inexistente       |    404 |
| E-mail duplicado           |    409 |
| Conflito de relacionamento |    409 |

A validação padrão do ValidationPipe retorna 400. Não esperar 422 sem implementação explícita dessa regra.

Para exclusão com resposta 204, utilizar `@HttpCode(HttpStatus.NO_CONTENT)` no controller.

# 9. COBERTURA OBRIGATÓRIA DE 100%

A cobertura deverá atingir 100% nos quatro indicadores:

| Indicador  | Meta |
| ---------- | ---: |
| Statements | 100% |
| Branches   | 100% |
| Functions  | 100% |
| Lines      | 100% |

## 9.1. Escopo da cobertura

A cobertura deverá abranger os arquivos de produção do módulo Companies e o validador personalizado, incluindo:

- `companies.service.ts`
- `companies.controller.ts`
- `email-eh-unico.validator.ts`
- Outros arquivos de produção diretamente envolvidos na implementação, quando fizerem parte do escopo definido.

Os arquivos de teste não deverão entrar no cálculo. Não incluir módulos sem relação com esta etapa.

## 9.2. Configuração de referência

```typescript
coverageThreshold: {
  global: {
    statements: 100,
    branches: 100,
    functions: 100,
    lines: 100,
  },
},
```

O `collectCoverageFrom` deverá delimitar os arquivos de produção do escopo.

A cobertura deverá considerar conjuntamente os testes necessários para alcançar os quatro indicadores. Se os testes unitários e de integração utilizarem configurações separadas, os resultados deverão ser consolidados ou executados em uma configuração que inclua ambas as suítes.

## 9.3. Regras de cobertura

É obrigatório testar todos os caminhos condicionais, funções, retornos alternativos, exceções, validações e cenários de sucesso e falha.

É proibido:

- Utilizar `istanbul ignore`.
- Excluir linhas relevantes.
- Reduzir thresholds.
- Criar testes artificiais sem valor funcional.
- Considerar cobertura parcial como cobertura total.

A cobertura de 100% deverá ser comprovada pelo relatório real do Jest.

# 10. ORGANIZAÇÃO DOS ARQUIVOS

Estrutura recomendada:

```text
backend/
├── src/
│   ├── database/
│   │   └── entities/
│   │       └── company.entity.ts
│   ├── modules/
│   │   └── companies/
│   │       ├── dto/
│   │       │   ├── create-company.dto.ts
│   │       │   ├── update-company.dto.ts
│   │       │   └── response-company.dto.ts
│   │       ├── companies.controller.ts
│   │       ├── companies.controller.spec.ts
│   │       ├── companies.service.ts
│   │       ├── companies.service.spec.ts
│   │       └── companies.module.ts
│   └── resources/
│       └── dto/
│           ├── email-eh-unico.validator.ts
│           └── email-eh-unico.validator.spec.ts
├── test/
│   ├── companies.e2e-spec.ts
│   ├── jest-e2e.json
│   └── fixtures/
├── database/
│   └── test/
│       └── commodities_schema_test.sql
├── docs/
│   └── testing/
│       └── PLANNER_COMPANIES.md
├── .env.test
├── .gitignore
├── package.json
└── tsconfig.json
```

A estrutura deverá ser ajustada conforme os arquivos existentes. Não criar arquivos duplicados ou estruturas paralelas sem necessidade.

# 11. CONFIGURAÇÃO DOS SCRIPTS

Os scripts deverão ser definidos de acordo com as versões efetivamente instaladas e as configurações do Jest.

Comandos esperados:

```bash
npm run test
npm run test:watch
npm run test:cov
npm run test:e2e
npm run build
```

Requisitos:

- A suíte unitária deverá funcionar sem PostgreSQL.
- A suíte de integração deverá carregar `.env.test`.
- A validação de segurança deverá ocorrer antes da conexão.
- A suíte de integração deverá conectar exclusivamente a `commodities_db_testes_dev`.

# 12. ORDEM DE EXECUÇÃO DO PROJETO

## ETAPA 1 — Inspeção

Inspecionar:

- `package.json`.
- Configuração do Jest.
- `CompanyEntity`.
- DTOs.
- `CompaniesService`.
- `CompaniesController`.
- `CompaniesModule`.
- `EmailEhUnicoValidator`.
- Configuração TypeORM.
- Imports e dependências.

Não presumir que os arquivos estejam iguais aos exemplos deste documento.

## ETAPA 2 — Testes unitários do CompaniesService

1. Criar o mock TypeORM.
2. Registrar o mock com `getRepositoryToken(CompanyEntity)`.
3. Escrever os 15 cenários.
4. Executar os testes.
5. Registrar as falhas esperadas.
6. Implementar ou corrigir o service.
7. Executar novamente.

## ETAPA 3 — Testes do EmailEhUnicoValidator

1. Criar mock de CompaniesService.
2. Escrever os cinco cenários.
3. Executar os testes.
4. Implementar ou corrigir o validator.
5. Executar novamente.

## ETAPA 4 — Preparação do PostgreSQL

1. Verificar o container PostgreSQL.
2. Confirmar a existência do banco de testes.
3. Gerar ou validar o schema SQL.
4. Criar o banco isolado, se necessário.
5. Restaurar o schema somente quando o banco estiver vazio e autorizado.
6. Validar tabelas, ENUMs, índices e relacionamentos.
7. Configurar `.env.test`.
8. Implementar a proteção contra acesso ao banco principal.

## ETAPA 5 — Testes de integração

1. Configurar o TestingModule.
2. Inicializar a aplicação de teste.
3. Configurar Supertest.
4. Executar os 23 cenários.
5. Validar as respostas HTTP.
6. Validar a persistência no PostgreSQL.
7. Validar a integridade referencial.
8. Corrigir a implementação até todos os testes passarem.

## ETAPA 6 — Cobertura

1. Executar a suíte completa.
2. Medir Statements.
3. Medir Branches.
4. Medir Functions.
5. Medir Lines.
6. Corrigir caminhos não cobertos.
7. Confirmar 100% nos quatro indicadores.

## ETAPA 7 — Validação final

1. Executar testes unitários.
2. Executar testes de integração.
3. Executar build.
4. Verificar o banco utilizado.
5. Conferir o relatório de cobertura.
6. Verificar se existem erros ou pendências.

# 13. CRITÉRIOS DE CONCLUSÃO

O módulo Companies somente será considerado concluído quando:

- [ ] Todos os testes unitários passarem.
- [ ] Todos os testes do validator passarem.
- [ ] Todos os testes de integração passarem.
- [ ] O mock TypeORM utilizar `getRepositoryToken(CompanyEntity)`.
- [ ] Os testes do validator utilizarem mock de CompaniesService.
- [ ] O banco principal permanecer intacto.
- [ ] O PostgreSQL de teste estiver isolado.
- [ ] O schema de teste corresponder à estrutura autorizada.
- [ ] `synchronize` permanecer desabilitado.
- [ ] Statements atingir 100%.
- [ ] Branches atingir 100%.
- [ ] Functions atingir 100%.
- [ ] Lines atingir 100%.
- [ ] O build concluir sem erros.
- [ ] Os cenários de duplicidade de e-mail estiverem cobertos.
- [ ] A atualização permitir manter o próprio e-mail.
- [ ] A atualização preservar os campos omitidos.
- [ ] A exclusão respeitar os relacionamentos.
- [ ] Não existirem exclusões artificiais de cobertura.

# 14. RELATÓRIO FINAL OBRIGATÓRIO

Ao concluir, apresentar:

1. Arquivos criados.
2. Arquivos modificados.
3. Dependências instaladas e respectivas versões.
4. Testes unitários executados e resultados.
5. Testes do validator executados e resultados.
6. Testes de integração executados e resultados.
7. Cobertura de Statements.
8. Cobertura de Branches.
9. Cobertura de Functions.
10. Cobertura de Lines.
11. Resultado do build.
12. Confirmação do banco utilizado.
13. Pendências e limitações encontradas.

Nunca afirmar que um teste passou sem executar o comando correspondente.

Nunca afirmar que a cobertura atingiu 100% sem apresentar o relatório produzido pelo Jest.

15. POLÍTICA DE VERSIONAMENTO GIT E CONVENTIONAL COMMITS
    O desenvolvimento deverá ser versionado incrementalmente, seguindo o padrão Conventional Commits. A ordem das implementações e dos respectivos commits deverá seguir a sequência definida neste módulo, respeitando as dependências técnicas e o estado real do projeto.

Regra principal: nenhum commit poderá ser criado sem autorização expressa do usuário para aquele commit específico. A conclusão dos testes, a revisão do diff ou a preparação do comando não representam autorização.
15.1. Padrão obrigatório de mensagem
Utilizar o formato:
<type>(<scope>): <description>
Exemplos:
test(companies): add service unit tests
feat(companies): implement company creation and update
fix(companies): handle duplicate company email
docs(companies): update implementation planner
chore(companies): configure Jest test environment
Tipos permitidos, conforme a natureza real da alteração:
Tipo Quando utilizar
feat Nova funcionalidade ou comportamento.
fix Correção de comportamento incorreto.
test Criação ou alteração de testes, sem mudança de comportamento produtivo.
docs Documentação e planner.
refactor Reestruturação sem alteração de comportamento.
chore Manutenção e configuração que não se enquadrem melhor em outro tipo.
build Alterações no sistema de build ou dependências de build.
ci Configuração de integração contínua.
perf Melhoria de desempenho.
style Alterações de formatação sem mudança funcional.
revert Reversão de commit anterior.
O escopo padrão deste trabalho será companies. A descrição deverá ser curta, objetiva, em inglês, no imperativo e sem ponto final. A mensagem deverá representar exatamente o conteúdo incluído no commit. Não usar feat para alterações que sejam somente testes ou documentação.

Quando uma alteração introduzir incompatibilidade relevante, utilizar ! após o tipo/escopo e documentar BREAKING CHANGE: no corpo ou rodapé do commit.
15.2. Ordem de implementação e commits
A sequência abaixo orienta o trabalho. Uma etapa já concluída ou validada não deverá ser refeita apenas para seguir a tabela; seu estado deverá ser atualizado conforme o progresso real.
Ordem Implementação Tipo e mensagem sugeridos Critério para avançar
1 Finalizar configuração do Jest, ts-jest, scripts npm e proteção do ambiente de testes. chore(companies): configure Jest test environment Configuração reconhecida, testes descobertos e banco principal protegido.
2 Consolidar e validar os testes unitários existentes do CompaniesService. test(companies): add service unit tests Cenários de sucesso, erros, duplicidade e atualização parcial definidos nos testes.
3 Implementar os métodos do CompaniesService conforme os testes e a entidade real. feat(companies): implement company service operations Testes unitários do service passando; sem alteração não autorizada no schema.
4 Manter e validar os testes do EmailEhUnicoValidator já existentes. test(companies): add email validator tests Testes do validator passando com mock de CompaniesService. Se o commit já tiver sido realizado, não repetir.
5 Corrigir o validator somente se os testes ou a integração demonstrarem necessidade. fix(companies): validate unique company email Cenários válidos, inválidos e exceções cobertos. Não criar alteração artificial se o validator já estiver correto.
6 Revisar e concluir os DTOs de criação, atualização e resposta, em commit separado dos testes e do service. feat(companies): define company DTO contracts DTOs coerentes com a entidade, validações e contrato da API.
7 Criar e executar testes de integração do controller com Supertest e PostgreSQL de teste isolado. test(companies): add controller integration tests Rotas, validações HTTP e persistência verificadas no banco exclusivo de testes.
8 Corrigir falhas encontradas, completar os cenários de borda e atingir 100% de cobertura nos quatro indicadores exigidos. Usar fix(companies): ... para correções e test(companies): ... para mudanças somente nos testes. Jest comprova 100% em Statements, Branches, Functions e Lines; build aprovado.
9 Consolidar a documentação e registrar os resultados finais. docs(companies): finalize implementation planner Planner atualizado com resultados realmente executados, sem declarar etapas não validadas.
A tabela é a ordem de referência, não uma autorização automática para executar commits. Se a implementação revelar dependências ou exigir dividir uma etapa, atualizar a sequência antes de avançar, mantendo commits pequenos e coerentes.
15.3. Fluxo obrigatório antes de solicitar autorização
Para cada etapa:

1. Implementar somente o escopo definido para a etapa.
2. Executar os testes pertinentes e o build quando aplicável.
3. Revisar as alterações com git diff.
4. Preparar o conjunto exato de arquivos que entrará no commit.
5. Conferir o conteúdo staged com git diff --cached.
6. Verificar se não há credenciais, arquivos temporários, dumps ou dados sensíveis.
7. Apresentar ao usuário um resumo dos arquivos, validações, resultado e mensagem Conventional Commit proposta.
8. Aguardar autorização expressa para aquele commit.
9. Somente depois da autorização, fornecer o comando exato de commit correspondente.
10. Após o usuário executar o comando, conferir o resultado informado antes de iniciar a próxima etapa.
    15.4. Autorização expressa do usuário
    A autorização deverá ser específica e inequívoca, por exemplo:
    AUTORIZO COMMIT
    A autorização vale somente para o commit, mensagem e conjunto de arquivos apresentados imediatamente antes dela. Qualquer mudança no diff, nos arquivos staged ou na mensagem exige nova autorização.

Não interpretar como autorização expressa frases como “ok”, “pode continuar”, “está bom”, aprovação de testes ou aprovação da implementação. Essas respostas permitem continuar o desenvolvimento, mas não autorizam criar um commit.

Sem autorização expressa:

- Não executar nem orientar a execução de git commit como ação já aprovada.
- Não criar commits automaticamente ao final de uma etapa.
- Não presumir autorização por existir uma mensagem sugerida na tabela.
- Manter as alterações preparadas ou não staged, conforme combinado com o usuário.
  Limite operacional: o assistente pode preparar e revisar o comando, mas não tem acesso direto ao terminal WSL local deste projeto para executar git commit. O comando será apresentado somente após a autorização expressa, e deverá ser executado pelo usuário no terminal local.
  15.5. Proteção de arquivos e dados
  É obrigatório:
- Não versionar .env, .env.test ou arquivos com credenciais.
- Não versionar senhas, tokens, chaves privadas ou segredos.
- Não incluir dumps com dados reais ou dados pessoais.
- Não incluir arquivos temporários, logs ou artefatos de execução.
- Verificar o .gitignore antes de adicionar novos arquivos.
- Revisar o conteúdo staged antes de cada commit.
- Não usar git add . como substituto da seleção explícita dos arquivos da etapa.
- Não misturar alterações independentes no mesmo commit.
- Não criar commit de implementação com testes relevantes falhando ou build quebrado, salvo quando a etapa for explicitamente a criação inicial dos testes que ainda falham como parte do TDD; nesse caso, o commit deverá conter somente os testes e a mensagem deverá usar test.
  O schema SQL de testes somente poderá ser versionado depois de confirmado que contém estrutura autorizada e não contém dados reais, credenciais ou informações sensíveis.
  15.6. Escopo da política
  Esta política aplica-se ao módulo Companies e será o padrão de versionamento dos demais módulos da Wolf Business Advisor API, salvo orientação expressa em contrário.

Cada commit deverá manter o histórico rastreável, facilitar revisões e identificar com clareza quando determinada funcionalidade, correção, teste ou documentação foi introduzida.

---

**FIM DO PLANNER COMPANIES**
