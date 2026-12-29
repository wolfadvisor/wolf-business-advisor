atualiza o devcontainer pra ter docker in docker pra rodar build, use a feature docker-outside-of-docker com "moby": false

Gere um .gitignore para um projeto Node.js com TypeScript. Inclua: node_modules/, dist/, coverage/, IDE files (.idea/, .vscode/ exceto extensions.json), arquivos de OS (.DS_Store, Thumbs.db), logs, \*.log, e arquivo .env local (mantendo o .env.example versionado). NÃO ignore .devcontainer/ nem .cursor/ — queremos versionar essas pastas.

Sugira uma sequência de commits semânticos (Conventional Commits) para o estado atual do projeto. O projeto tem: DevContainer configurado, regras de IA (.ai/), models Sequelize, schemas Zod, services implementados, controllers e rotas, middleware errorHandler, testes unitários, skills e workflows. Extraia uma skill pra gerar commits relevantes, commit tem que ter apenas arquivos alterados na feature, crie uma branch a partir da main, nunca commit direto main, tem que seguir o padrao de mensagem sugerido.

Gere um README.md profissional para o projeto MeetUp API. Inclua:

Título e descrição curta do projeto
Stack utilizada (Node.js 22 LTS, TypeScript, Express, Sequelize, MySQL 8, SQLite em memória nos testes, Docker, DevContainers)
Como rodar o projeto: a. Com DevContainers (recomendado) — abrir no VS Code/Cursor, Reopen in Container b. Com Docker Compose — docker compose up c. Localmente — pré-requisitos (Node.js 22, npm, MySQL), configurar as variáveis de ambiente a partir do .env.example e rodar npm run dev
Endpoints disponíveis — tabela com: método HTTP, path, descrição, corpo esperado, código de sucesso
Exemplos de uso com curl (criar evento, listar, inscrever, cancelar)
Como rodar os testes (npm test)
Estrutura do projeto — árvore de diretórios com explicação de cada pasta de src/
Sobre a pasta .ai/ — o que é, como usar as skills e workflows
Abordagem de desenvolvimento — breve descrição do fluxo test-first com IA
Preciso containerizar a MeetUp API (Node.js 22, TypeScript, Express) com MySQL para ambiente de produção/staging. Antes de gerar arquivos, planeje:

Dockerfile: estratégia multi-stage com node:22-alpine (stage de build: npm ci + npx tsc com tsconfig.build.json; stage de runtime: só dist/ + dependências de produção com npm ci --omit=dev), otimizações de cache de layers (copiar package\*.json antes do código)
Docker Compose: serviços (api + mysql), variáveis de ambiente (DATABASE_URL), volumes, networks, health checks, ordem de startup
.dockerignore: o que excluir do contexto de build (node_modules, dist, tests, coverage, .env)
O que muda na configuração da aplicação quando roda em container vs. local (variáveis de ambiente para o banco) NÃO gere código ainda — só o plano.
Implemente o plano de containerização: gere o Dockerfile multi-stage, o .dockerignore e o docker-compose.yml de produção conforme planejado.
