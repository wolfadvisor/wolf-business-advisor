# PLANNER_ENTITY_INCOTERM --- Wolf Business Advisor API

Modelo de execução para desenvolver o módulo `Incoterm` com Test-First
(TDD), seguindo o planner geral do projeto.

## 1. Ficha da entidade

  -----------------------------------------------------------------------
  Campo                               Valor
  ----------------------------------- -----------------------------------
  `{{Entidade}}`                      `Incoterm`

  `{{entidade}}`                      `incoterm`

  `{{modulo}}` (plural, rota e pasta) `incoterms`

  `{{tabela}}`                        `incoterms`

  `{{campos}}`                        `id` UUID (chave primária); `code`
                                      (tipo, tamanho, nulabilidade e
                                      default a confirmar no schema SQL);
                                      demais colunas devem ser extraídas
                                      da definição real da tabela

  `{{campo_unico}}`                   `code` (índice único no banco)

  `{{relacionamentos}}`               `contracts`: a tabela `contracts`
                                      referencia `incoterms`;
                                      `ON DELETE RESTRICT` e
                                      `ON UPDATE CASCADE`

  `{{regras_negocio}}`                Impedir códigos duplicados;
                                      permitir manter o próprio código
                                      durante atualização; impedir
                                      exclusão de Incoterm referenciado
                                      por contratos
  -----------------------------------------------------------------------

**Dependência:** nenhuma.

**Entidades que dependem desta:** `ContractEntity`.

**Atenção:** o planner geral confirma o índice único em
`incoterms.code`, a existência do enum PostgreSQL `incoterms_category` e
a referência de `contracts` a `incoterms`. Ele não apresenta a definição
completa das colunas da tabela. Não presumir que `category` seja uma
coluna de `incoterms` sem confirmar no SQL.

## 2. Contexto e restrições

-   Stack: NestJS 11, TypeScript, TypeORM 0.3, PostgreSQL, Jest,
    Supertest, class-validator, class-transformer e Swagger.
-   Não usar Sequelize nem SQLite.
-   O banco existente é a fonte da verdade. Schema de teste:
    `database/test/commodities_schema_test.sql`.
-   Testes somente em `commodities_db_testes_dev`. Nunca executar testes
    ou migrations em `commodities_db`.
-   Manter `synchronize: false` e `migrationsRun: false`.
-   Não alterar o schema nem adicionar `CASCADE` sem autorização.
-   Usar apenas dados fictícios.
-   Inspecionar os arquivos existentes antes de criar ou alterar. Não
    recriar o que já estiver correto.
-   Não gerar migrations enquanto o mapeamento completo das entidades e
    do schema não estiver validado.
-   Não registrar dados sensíveis ou credenciais em logs.

## 3. Inspeção obrigatória

Antes de implementar, inspecionar:

1.  `package.json`, configurações do TypeScript e Jest.
2.  `src/database/entities/` e a entidade `CompanyEntity` existente,
    apenas como referência de convenções.
3.  `src/modules/` para identificar padrões existentes de controller,
    service, module e DTO.
4.  `src/main.ts`, `ValidationPipe`, filtro global de exceções e
    configuração do prefixo `/api`.
5.  Definição completa de `CREATE TABLE public.incoterms` no schema SQL.
6.  Constraints, índice único, enum, defaults e referências à tabela
    `incoterms`.
7.  `ContractEntity` e o mapeamento da foreign key que referencia
    `incoterms`, caso já exista.
8.  Configuração de conexão e proteção do banco de testes.

### Comando de inspeção do schema

``` bash
cd ~/wolf-business-advisor-integracao/backend

awk '
/CREATE TABLE public\\.incoterms/ { show=1 }
show { print }
show && /^\\);/ { exit }
' database/test/commodities_schema_test.sql

grep -n -A 5 -B 2 'incoterms' database/test/commodities_schema_test.sql
```

Registrar na ficha de implementação todos os campos reais, seus tipos,
tamanhos, nulabilidade, defaults e nomes de colunas. Confirmar também a
coluna de referência em `contracts`.

## 4. Relacionamentos

### Incoterm → Contracts

O mapa do schema informa que:

-   `incoterms` não depende de outra tabela.
-   `contracts` depende de `incoterms` de forma opcional.
-   A tabela `contracts` referencia `incoterms`.
-   A exclusão no banco usa `ON DELETE RESTRICT`.
-   A atualização no banco usa `ON UPDATE CASCADE`.

Representação conceitual:

``` text
IncotermEntity
    |
    | 1:N (confirmar cardinalidade e coluna FK no SQL)
    |
    +---- ContractEntity
```

Implementação esperada, somente após confirmar a FK real:

-   Em `IncotermEntity`: lado inverso `@OneToMany`, se a cardinalidade
    confirmada for 1:N.
-   Em `ContractEntity`: lado proprietário `@ManyToOne`, com
    `@JoinColumn` usando o nome exato da FK.
-   Não configurar `cascade` ou `onDelete: 'CASCADE'`.
-   Preservar a nulabilidade e as regras reais do banco.

## 5. Arquivos

``` text
src/
├── database/
│   └── entities/
│       └── incoterm.entity.ts
└── modules/
    └── incoterms/
        ├── dto/
        │   ├── create-incoterm.dto.ts
        │   ├── update-incoterm.dto.ts
        │   └── response-incoterm.dto.ts
        ├── incoterms.controller.ts
        ├── incoterms.service.ts
        └── incoterms.module.ts

tests/
└── modules/
    └── incoterms/
        ├── incoterms.service.spec.ts
        └── incoterms.e2e-spec.ts
```

Criar somente os arquivos que ainda não existirem. Adaptar a estrutura
se o projeto já tiver uma convenção diferente.

## 6. Regras padrão

-   Criar: validar DTO e persistir com `repository.create()` e
    `repository.save()`.
-   Buscar por UUID: retornar `NotFoundException` quando não existir.
-   Listar: retornar `[]` quando não houver registros.
-   Atualizar (`PATCH`): alterar somente os campos enviados.
-   Excluir: responder `204 No Content`.
-   Código duplicado: responder `409 Conflict`.
-   Na atualização, permitir manter o próprio `code`; rejeitar o código
    pertencente a outro registro.
-   Para violações de índice único, traduzir o erro PostgreSQL `23505`
    para `409`.
-   Excluir Incoterm referenciado por contratos: responder
    `409 Conflict`.
-   Para restrição de FK, tratar `23503` e também `23001`, se retornados
    pelo driver/versão do PostgreSQL.
-   Erros inesperados do banco não devem ser ocultados.
-   Não usar `cascade` para contornar restrições do banco.
-   Não inventar campos, formatos ou regras que não estejam confirmados
    no schema ou aprovados como regra de negócio.

## 7. Fases de execução

Executar uma fase por vez e apresentar o resultado antes de avançar.

1.  **Inspeção:** `package.json`, Jest, entidade existente, DTOs,
    module, filtro de erros e constraints completas da tabela
    `incoterms` e da FK em `contracts`.
2.  **Esqueleto:** assinaturas do service com
    `throw new Error('Não implementado ainda')`, controller delegando ao
    service e DTOs baseados exclusivamente nas colunas confirmadas.
3.  **Testes unitários:** usar `getRepositoryToken(IncotermEntity)` com
    `useValue`, sem conexão com banco. Confirmar que falham pela falta
    de implementação.
4.  **Implementação:** fazer os testes passarem sem alterar os testes
    para esconder falhas.
5.  **Integração:** Supertest com PostgreSQL de teste, sem
    `app.listen()`.
6.  **Revisão e cobertura:** code review, build, cobertura e
    documentação Swagger.

## 8. Testes unitários do service

Criar os cenários aplicáveis:

1.  `deveCriarComSucesso`
2.  `deveLancarExcecaoQuandoCodeDuplicado`
3.  `deveCriarSemCamposOpcionais` (se houver campos opcionais)
4.  `deveBuscarPorIdComSucesso`
5.  `deveLancarExcecaoQuandoNaoExiste`
6.  `deveListarTodos`
7.  `deveRetornarListaVazia`
8.  `deveAtualizarComSucesso`
9.  `deveLancarExcecaoAoAtualizarInexistente`
10. `devePermitirManterOProprioCode`
11. `deveLancarExcecaoAoUsarCodeDeOutroRegistro`
12. `devePreservarCamposNaoInformados`
13. `deveDeletarComSucesso`
14. `deveLancarExcecaoAoDeletarInexistente`
15. `deveLancarExcecaoQuandoPossuiContractsRelacionados`
16. `devePropagarErroInesperadoDoRepository`

Acrescentar testes de sucesso e falha para regras de negócio adicionais
que forem confirmadas durante a inspeção.

Se a verificação de existência de contratos for feita pelo banco por
meio de `DELETE` e tratamento da violação de FK, testar a tradução do
erro PostgreSQL. Se houver consulta explícita de contratos no service,
testar também esse caminho. Não implementar duas estratégias sem
necessidade.

## 9. Testes de integração

Considerar o prefixo global real da aplicação. As rotas abaixo usam
`/api` conforme o padrão descrito no planner geral; confirmar em
`main.ts` antes de executar.

  --------------------------------------------------------------------------------
  Rota                          Cenários                           Status esperado
  ----------------------------- --------------------- ----------------------------
  `POST /api/incoterms`         Criar                                          201

  `POST /api/incoterms`         Campo obrigatório                              400
                                ausente,              
                                formato/tamanho       
                                inválido ou           
                                propriedade           
                                desconhecida          

  `POST /api/incoterms`         `code` duplicado                               409

  `GET /api/incoterms`          Com registros                                  200

  `GET /api/incoterms`          Sem registros                      200, corpo `[]`

  `GET /api/incoterms/:id`      Registro existente                             200

  `GET /api/incoterms/:id`      UUID inexistente /                       404 / 400
                                inválido              

  `PATCH /api/incoterms/:id`    Atualizar e preservar                          200
                                campos omitidos       

  `PATCH /api/incoterms/:id`    Manter o próprio                               200
                                `code`                

  `PATCH /api/incoterms/:id`    Dados inválidos /                  400 / 404 / 409
                                inexistente / `code`  
                                duplicado             

  `DELETE /api/incoterms/:id`   Excluir sem contratos                          204
                                relacionados          

  `DELETE /api/incoterms/:id`   Inexistente / com                        404 / 409
                                contratos             
                                relacionados          
  --------------------------------------------------------------------------------

Antes de conectar, abortar se `NODE_ENV` não for `test` ou `DB_DATABASE`
não for `commodities_db_testes_dev`.

Usar `ValidationPipe` com `transform`, `whitelist` e
`forbidNonWhitelisted`, além de `ParseUUIDPipe` no parâmetro `:id`.

Os dados de teste devem ser fictícios e isolados. Não apontar a suíte
para `commodities_db`.

## 10. Comandos do projeto

Confirmar os scripts disponíveis no `package.json` antes de executar.

``` bash
npx jest --runInBand tests/modules/incoterms
npm run test:e2e -- tests/modules/incoterms
npm run validate
npm run build
npm run test:cov
```

As coberturas unitária e e2e podem ser medidas separadamente. Não
afirmar cobertura total de 100% do módulo sem medir statements,
branches, functions e lines no escopo definido.

## 11. Critérios de conclusão

-   [ ] Definição completa de `incoterms` conferida com o schema SQL.
-   [ ] Colunas, tipos, tamanhos, nulabilidade e defaults mapeados
    fielmente.
-   [ ] Índice único de `code` mapeado e validado.
-   [ ] Enum `incoterms_category` associado somente se a coluna
    correspondente existir na tabela.
-   [ ] Foreign key de `contracts` identificada pelo nome real.
-   [ ] Relacionamento TypeORM implementado sem cascade indevido.
-   [ ] Testes unitários passando.
-   [ ] Testes de integração passando no banco
    `commodities_db_testes_dev`.
-   [ ] 100% de statements, branches, functions e lines no escopo do
    módulo, sem `istanbul ignore`.
-   [ ] Build sem erros.
-   [ ] Swagger coerente com DTOs e rotas.
-   [ ] Controller sem regra de negócio e dependências injetadas pelo
    construtor.
-   [ ] Banco principal intacto e schema sem alterações.
-   [ ] Relatório final com arquivos, comandos executados, resultados e
    pendências.

Nunca declarar que um teste passou ou que a cobertura foi atingida sem
executar o comando correspondente.

## 12. Git

-   Criar uma branch a partir da `main`, como `feat/incoterms`. Não
    fazer commit diretamente na `main`.
-   Antes de criar a branch, verificar o estado atual do Git e preservar
    alterações existentes.
-   Sequência sugerida:
    -   `test(incoterms): add service unit tests`
    -   `feat(incoterms): implement service operations`
    -   `test(incoterms): add controller integration tests`
    -   `docs(incoterms): update planner`
-   Antes de cada commit, apresentar arquivos, diff, validações e
    mensagem proposta.
-   Só executar cada commit após autorização expressa **AUTORIZO
    COMMIT**, válida somente para aquele commit.
-   Não usar `git add .`.
-   Não versionar `.env`, `.env.test`, dumps, backups ou segredos.

## 13. Instrução para a IA

> Use este planner para desenvolver o módulo `incoterms`. Comece somente
> pela inspeção. Leia a definição real da tabela `incoterms` e da
> foreign key em `contracts` no arquivo
> `database/test/commodities_schema_test.sql`. Inspecione os arquivos
> existentes antes de criar ou alterar qualquer arquivo. Apresente
> divergências entre o schema, este planner e o código atual. Não
> invente colunas nem regras. Não altere o banco principal, não execute
> migrations e não faça commit. Aguarde minha aprovação antes de avançar
> para a próxima fase.
