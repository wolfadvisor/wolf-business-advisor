PASSO 1 - ESQUELETO: Gerar as assinaturas (função de consulta no acesso a dados, método no Service com throw new Error('Não implementado ainda'), endpoint no Controller/Router delegando pro Service, schemas Zod se necessário)

PASSO 2 - TESTES: Gerar testes unitários do Service com Jest (jest.mock/jest.fn) para todos os cenários listados

PASSO 3 - IMPLEMENTAÇÃO: Implementar a lógica no Service para que todos os testes passem

Variáveis do template:

{{DESCRICAO_FEATURE}} - o que a feature faz
{{ENDPOINT}} - método HTTP + path
{{REGRAS_NEGOCIO}} - lista de regras/validações
{{CENARIOS_TESTE}} - lista de cenários de teste esperados
No final, adicione uma checklist de revisão para validar o código gerado. adicione tambem testes de integracao do controller com Supertest seguindo os mesmos cenarios de teste

/add-feature-test-first {{DESCRICAO_FEATURE}}: Busca de eventos por localização (trecho do nome do local) {{ENDPOINT}}: GET /api/eventos/busca?local={local} {{REGRAS_NEGOCIO}}:

Busca case-insensitive por trecho do local (Op.like com %local%)
Retorna lista vazia se nenhum evento encontrado {{CENARIOS_TESTE}}:
deveBuscarEventosPorLocal - existe evento com local "São Paulo" → busca "paulo" retorna o evento
deveRetornarListaVaziaQuandoLocalNaoEncontrado - busca "Curitiba" sem eventos lá → lista vazia Execute os 3 passos da skill: esqueleto → testes → implementação.
crie um template de prompt para code review neste projeto. O template deve instruir a IA a analisar código TypeScript/Express verificando:

Separação de responsabilidades (Controller não tem lógica de negócio?)
Injeção de dependência correta (dependências recebidas por construtor, não instanciadas dentro dos métodos)
Tratamento de exceções (exceções adequadas, não genéricas; erros async chegando ao errorHandler)
Nomes descritivos (classes, métodos, variáveis)
Transações (sequelize.transaction() onde precisa, não onde não precisa)
Validações (Zod nos payloads de entrada, validações de negócio no Service)
Segurança (dados sensíveis não expostos, SQL injection evitada via Sequelize — nunca interpolar strings em queries)
Testes (cobertura adequada, nomes descritivos, cenários suficientes) O output deve ser uma lista de findings com severidade (CRÍTICA, ALTA, MÉDIA, BAIXA) e sugestão concreta de correção. era pra ser uma skill nao uma rule
Crie um workflow markdown que descreva o processo completo de adicionar uma feature nova neste projeto. O workflow deve ter etapas claras:

PLANEJAR: Descrever a feature em linguagem natural — o que faz, quais endpoints, quais regras
ESQUELETO: Gerar assinaturas no Service (com throw new Error('Não implementado ainda')), endpoint no Controller/Router, schemas Zod se necessário
TESTAR: Gerar testes unitários do Service com todos os cenários
IMPLEMENTAR: Implementar a lógica usando os testes como especificação
REVISAR: Rodar a skill de code review no código gerado
DOCUMENTAR: Atualizar o README com os novos endpoints Cada etapa deve ter o que fazer, qual skill usar e checkpoint de validação.
/code-review cria um plano pra endereçar os achados altos

adicionar logging com winston (formato JSON, níveis info/debug/warn/error), com um logger central em src/utils/logger.ts — todos os imports do logger no topo do arquivo, nunca no meio do código:

No middleware errorHandler:
WARN para exceções de negócio (ConflictException, BusinessRuleException, ResourceNotFoundException)
ERROR para exceções inesperadas
Adicione um tratamento genérico para erros desconhecidos que retorne 500 com mensagem genérica "Erro interno do servidor" (sem expor stacktrace pro cliente)
No EventService e RegistrationService:
INFO para operações com sucesso (criar, atualizar, deletar, inscrever, cancelar) — log curto com o id da entidade
DEBUG para início de operações por padrao so fazer log de info (level info via variável de ambiente LOG_LEVEL). O logging de SQL do Sequelize fica verboso por padrão fora dos testes, o interessante seria desabilitar (logging: false) fora do ambiente de teste.
