# PLANNER\_INCOTERMS — Wolf Business Advisor API

Recuperar e melhorar o módulo `incoterms` conforme os Incoterms 2020, a edição vigente segundo a [ICC](https://www.iccwbo.org/incoterms_faq/). Não existe edição 2022.

## Regra principal

**Não apagar, recriar nem sobrescrever a estrutura que já existe.** Comandos como `rm`, `git reset`, `git clean`, `git restore` e `git stash` só com aprovação.

## Fase 0: recuperar (só leitura)

```bash
git status --short --branch
git branch -a
git log --all --name-status --oneline -- '*ncoterm*'
git ls-tree -r --name-only feat/incoterms | grep -i incoterm
```

Se o módulo estiver em `feat/incoterms` ou em outro commit, propor a integração e aprimorar o código existente. Criar do zero somente se não houver nenhuma cópia e com aprovação.

## Schema real: `incoterms`

| Coluna | Tipo | Regra |
| --- | --- | --- |
| `id` | uuid | chave primária, `gen_random_uuid()` |
| `code` | varchar(10) | obrigatória, única |
| `description` | varchar(100) | opcional |
| `category` | enum `General`, `Fuel` | opcional, default `General` |

`contracts.incoterm_id` referencia esta tabela com `ON DELETE RESTRICT`. Não há coluna para a edição nem para o modal de transporte, e o schema não será alterado.

## Lista de referência: Incoterms 2020

| Código | Descrição | Transporte |
| --- | --- | --- |
| EXW | Ex Works | qualquer modal |
| FCA | Free Carrier | qualquer modal |
| CPT | Carriage Paid To | qualquer modal |
| CIP | Carriage and Insurance Paid To | qualquer modal |
| DAP | Delivered at Place | qualquer modal |
| DPU | Delivered at Place Unloaded | qualquer modal |
| DDP | Delivered Duty Paid | qualquer modal |
| FAS | Free Alongside Ship | marítimo e hidroviário |
| FOB | Free On Board | marítimo e hidroviário |
| CFR | Cost and Freight | marítimo e hidroviário |
| CIF | Cost, Insurance and Freight | marítimo e hidroviário |

## Melhorias

- Carga inicial com os 11 códigos, em script que possa rodar mais de uma vez sem duplicar. Categoria `General` para todos.
- Não apagar registros existentes. Códigos fora da lista, como `DAT` de 2010, apenas informar.
- DTO: normalizar `code` para maiúsculas e aceitar somente os 11 códigos.
- Duplicidade retorna 409. Exclusão de Incoterm usado em contrato retorna 409 (`23503` ou `23001`).
- Enum existente `incoterm-category.enum.ts`, com `enumName: 'incoterms_category'`.
- Atualizar os barrel files e usar o `CustomLogger`.

## Testes

- Unitários: CRUD, código em minúsculas, código inválido, duplicado, não encontrado, em uso e erro inesperado.
- Carga inicial: rodar duas vezes resulta nos mesmos 11 códigos, sem alterar outros registros.
- E2E: 201, 200, 204, 400, 404 e 409, somente em `commodities_db_testes_dev`.

## Fases e commits

1. Inspeção: `docs(incoterms): document recovery and plan`
2. Recuperação do existente: `chore(incoterms): restore existing module`
3. Testes: `test(incoterms): cover incoterms 2020 rules`
4. Implementação e carga inicial: `feat(incoterms): add incoterms 2020 validation and seed`
5. Integração e revisão: `test(incoterms): add API integration tests`

Cada commit exige **AUTORIZO COMMIT**. Nunca usar `git add .`. A carga inicial não roda em `commodities_db` sem autorização específica.

## Instrução para a IA

> Execute somente a fase 0, mostre onde está o módulo e aguarde minha aprovação. Não apague nem recrie nada.
