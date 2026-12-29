Contexto do projeto:

API REST de gerenciamento de eventos/meetups
Node.js 22 LTS + TypeScript + Express + Sequelize + MySQL
Configuração via variáveis de ambiente (DATABASE_URL), com .env.example versionado
Arquitetura em camadas: Controller → Service → Model (Sequelize)
DTOs como schemas Zod com tipos TypeScript inferidos via z.infer
Nomes de classes, arquivos e métodos em inglês
Nomes de atributos de domínio em português nos payloads de entrada/saída (titulo, descricao, dataHora)
Models Sequelize com atributos em inglês mapeados para colunas em português via field: '...'
Validação de entrada com Zod (parse nos middlewares/controllers)
Testes com Jest (ts-jest) — unitários com jest.mock/jest.fn e integração com Supertest + sqlite::memory:
Tratamento de erros centralizado com middleware errorHandler do Express
Respostas da API sempre em JSON
Códigos HTTP semânticos (201 para criação, 204 para delete, 409 para conflito, etc.)
Injeção de dependência por construtor nos services (nunca instanciar dependência dentro do método)
Crie a configuração de DevContainer para um projeto Node.js 22 com TypeScript.

Preciso de:

Imagem base com Node.js 22 (mcr.microsoft.com/devcontainers/typescript-node:22)
Feature "ghcr.io/devcontainers/features/git:1" para git atualizado
Feature "ghcr.io/devcontainers/features/github-cli:1" para o gh CLI
MySQL 8 como serviço via Docker Compose
Extensões do VS Code: ESLint (dbaeumer.vscode-eslint) e Prettier (esbenp.prettier-vscode)
Porta 3000 forwarded para a API
Porta 3306 forwarded para o MySQL
postCreateCommand que roda "npm install" pra baixar dependências no build
Variáveis de ambiente para conexão com o MySQL (MYSQL_ROOT_PASSWORD=root, MYSQL_DATABASE=meetup_db)
No docker-compose.yml do DevContainer:

Serviço "app" com a imagem mcr.microsoft.com/devcontainers/typescript-node:22 e command "sleep infinity"
Serviço "mysql" com MySQL 8.0, variáveis de ambiente, volume nomeado para persistência, health check com mysqladmin ping
Gere o devcontainer.json e o docker-compose.yml separados. Lembre-se, precisamos do npm também.
Antes de escrever qualquer código, me ajude a planejar a estrutura da MeetUp API.

O sistema gerencia eventos e inscrições:

Organizadores criam eventos com título, descrição, data/hora, local e limite de vagas
Participantes se inscrevem em eventos (o participante seja uma entidade a parte)
Regras: não inscrever em evento lotado, não permitir inscrição duplicada, não criar evento no passado, cancelamento só até 24h antes
Planeje:

Quais models Sequelize e seus relacionamentos (associations)
Quais endpoints REST (método HTTP, path, request/response, códigos HTTP)
Quais schemas Zod de entrada e tipos de saída
Estrutura de pastas dentro de src/
Quais exceções customizadas
Quais cenários de teste para cada regra de negócio
Com base no plano que definimos, crie o package.json e o setup TypeScript do projeto:

Node.js 22 LTS
Dependências:
express
sequelize
mysql2
zod
dotenv
DevDependencies:
typescript, ts-node-dev, @types/node, @types/express
jest, ts-jest, @types/jest
supertest, @types/supertest
sqlite3 (para os testes com sqlite::memory:)
Scripts: "dev" (ts-node-dev src/index.ts), "build" (tsc -p tsconfig.build.json), "start" (node dist/index.js), "test" (jest)
Nome: meetup-api
Crie o tsconfig.json com strict true e um tsconfig.build.json separado: o build de produção deve incluir apenas src/ (rootDir "." no tsconfig base ou include só de src no tsconfig.build.json), deixando tests/ fora do build — isso é importante pro build Docker funcionar com os testes fora de src.
Configure também o jest.config.js com ts-jest.
Crie o arquivo principal da aplicação: src/index.ts que monta o app Express (json middleware, rotas, errorHandler), exporta o app para os testes e só chama listen na porta 3000 quando executado diretamente (listen guardado). Crie também o src/config/database.ts com a instância do Sequelize lendo DATABASE_URL das variáveis de ambiente (sqlite::memory: quando NODE_ENV=test) e um .env.example.

Seguindo o plano da MeetUp API, crie os models Sequelize:

Evento - com id (number, auto-incremento, primary key), titulo (string, not null), descricao (string, TEXT), dataHora (Date, not null), local (string), limiteVagas (number, not null), e associação hasMany com Inscricao
Participante - com id (number, auto-incremento), nome (string, not null), email (string, not null, unique)
Inscricao - com id (number, auto-incremento), evento (belongsTo Evento), participante (belongsTo Participante), dataInscricao (Date), status (enum StatusInscricao: ATIVA, CANCELADA)
O enum StatusInscricao separado (enum TypeScript em seu próprio arquivo)
Lembre-se das regras do projeto: atributos dos models em inglês, classes tipadas estendendo Model com declare para os campos. Cada model em seu próprio arquivo em src/models/. Lembre-se que nome das foreign keys está em inglês e nome da tabela está em inglês, tem que ser em português como definido na regra — use field: '...' nos atributos e tableName em português.

Atualize o plano com o que ja foi feito, marque as tarefas done.

Crie as funções de consulta usando os models Sequelize (pode ser um módulo repository por model em src/models ou src/repositories): Para Evento:

findEventosFuturos(dataHora: Date) → eventos com dataHora posterior, ordenados por dataHora asc (Op.gt + order) Para Participante:
findByEmail(email: string) → Participante | null Para Inscricao:
existsByEventoParticipanteStatus(evento, participante, status) → boolean (count > 0)
countByEventoAndStatus(evento, status) → number
findByEventoId(eventoId: number) → Inscricao[]
Crie os schemas Zod em src/schemas/ com os tipos inferidos via z.infer:

eventoRequestSchema - schema para criação/atualização:
titulo: string não vazia (min 1)
descricao: string opcional
dataHora: data obrigatória e no futuro (z.coerce.date + refine)
local: string opcional
limiteVagas: number obrigatório, mínimo 1 (int, min 1)
EventoResponse - tipo para retorno:
id, titulo, descricao, dataHora, local, limiteVagas, vagasRestantes
inscricaoRequestSchema - schema para inscrição:
nome: string não vazia
email: string com formato de email (z.string().email())
InscricaoResponse - tipo para retorno:
id, nomeParticipante, emailParticipante, dataInscricao, status
Na verdade temos que controlar também o registro do participante e referenciar no request da inscricao, a inscricao tem que referir o evento, registro nao contempla o evento.

Crie as Exceptions customizadas em src/exceptions/:

ConflictException extends Error - para conflitos (evento lotado, inscrição duplicada)
ResourceNotFoundException extends Error - para recurso não encontrado
BusinessRuleException extends Error - para violações de regra de negócio (data no passado, cancelamento tardio) — mapeada pra 422 Todas com construtor que recebe mensagem (string) e name setado corretamente.
Crie os Services, Controllers e Routes como ESQUELETO — com assinaturas completas dos métodos, tipos de retorno corretos, mas o corpo de cada método no Service deve conter apenas: throw new Error('Não implementado ainda');. O Controller pode delegar pro Service normalmente (já que o Service é quem tem a lógica pendente), validando o body com o schema Zod antes de delegar.

EventoService (src/services/EventService.ts) com:

criarEvento(request: EventoRequest): Promise
listarEventos(): Promise<EventoResponse[]>
buscarPorId(id: number): Promise
listarProximosEventos(): Promise<EventoResponse[]>
atualizarEvento(id: number, request: EventoRequest): Promise
deletarEvento(id: number): Promise
InscricaoService (src/services/RegistrationService.ts) com:

inscrever(eventoId: number, request: InscricaoRequest): Promise
listarInscricoes(eventoId: number): Promise<InscricaoResponse[]>
cancelarInscricao(eventoId: number, inscricaoId: number): Promise
EventoController + router (base /api/eventos) com:

POST / → 201 Created (com header Location apontando pro recurso criado)
GET / → 200 OK
GET /proximos → 200 OK
GET /:id → 200 OK
PUT /:id → 200 OK
DELETE /:id → 204 No Content
InscricaoController + router (base /api/eventos/:eventoId/inscricoes) com:

POST / → 201 Created
GET / → 200 OK
PATCH /:inscricaoId/cancelar → 200 OK
Ambos os controllers validando o body com Zod (erro de validação → 422), injeção do service por construtor, e as rotas registradas em src/routes/ e montadas no app. Crie também o middleware errorHandler em src/middlewares/ mapeando ConflictException → 409, ResourceNotFoundException → 404, erro de regra de negócio/validação → 422.
