---
title: Matriz de treinamento
slug: /training-management/trainings-matrices
sidebar_position: 6
---

# Matriz de treinamento

A matriz diz quais cursos cada função exige, por contrato. Corresponde à tela
**Matriz de treinamento** do módulo Gestão de Treinamentos. Cada célula da
matriz é um vínculo curso × função, o mesmo que a página
[Cursos](./courses.md) mostra em `courses/{course_id}/roles`. A matriz com
contrato vale para os colaboradores do contrato; a matriz sem contrato, para
os vínculos sem contrato.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/training-management/trainings-matrices` | Lista as matrizes |
| POST | `/training-management/trainings-matrices` | Cadastra uma matriz |
| GET | `/training-management/trainings-matrices/{id}` | Consulta uma matriz |
| PUT | `/training-management/trainings-matrices/{id}` | Altera uma matriz |
| GET | `/training-management/trainings-matrices/{id}/matrix` | Monta a grade curso × função da matriz |
| POST | `/training-management/trainings-matrices/{id}/matrix` | Marca um curso como exigido para funções |
| PUT | `/training-management/trainings-matrices/{id}/matrix/{role_id}` | Altera uma célula da grade |
| GET | `/training-management/trainings-matrices/{id}/employees` | Lista a situação dos colaboradores na matriz |
| GET | `/training-management/trainings-matrices/groups` | Lista de apoio: grupos |
| GET | `/training-management/trainings-matrices/courses` | Lista de apoio: cursos |
| GET | `/training-management/trainings-matrices/roles` | Lista de apoio: funções |
| GET | `/training-management/trainings-matrices/contracts` | Lista de apoio: contratos |
| GET | `/training-management/trainings-matrices/companies` | Lista de apoio: empresas |
| GET | `/training-management/trainings-matrices/requirement-levels` | Lista de apoio: níveis de exigência |

O `{id}` é o `id` numérico da matriz. Matriz de outro cliente devolve 404.

## GET /training-management/trainings-matrices

Lista as matrizes do cliente. Sem `column`, a ordem é a do banco.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Trecho do título ou do número do contrato |
| contract_id | `id` do contrato |
| column | Coluna para ordenar: `title`, `revision`, `revision_date`, `contract_number`, `contract_customer`, `company_name`, `created_at`, `updated_at`, `user_create_name` ou `user_update_name` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de matrizes, direta ou paginada. Campos: `id`,
`title`, `contract_id`, `contract_number`, `contract_customer`, `company_id`,
`company_name`, `revision`, `revision_date`, `user_create_name` e
`user_update_name`.

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 4,
      "title": "Matriz exemplo",
      "contract_id": 18,
      "contract_number": "CT-0001",
      "contract_customer": "Cliente Exemplo",
      "company_id": null,
      "company_name": null,
      "revision": "02",
      "revision_date": "2026-10-01"
    }
  ],
  "per_page": 20,
  "total": 1
}
```

Exemplo:

```bash
curl "https://api.kemis.app/training-management/trainings-matrices?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

## POST /training-management/trainings-matrices

Cadastra uma matriz. Se já existir matriz do cliente (mesmo apagada) com o
mesmo contrato e a mesma empresa, ela é restaurada e alterada em vez de criar
outra.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| title | **Sim** | Texto | Título da matriz |
| contract_id | Não | Número inteiro | `id` do contrato (lista de apoio `trainings-matrices/contracts`) |
| company_id | Não | Número inteiro | `id` da empresa (lista de apoio `trainings-matrices/companies`) |
| revision | Não | Texto | Revisão |
| revision_date | Não | Data | Data da revisão |

**Resposta** (201): a matriz gravada, com o `id`.

## GET /training-management/trainings-matrices/\{id\}

Consulta uma matriz.

**Resposta** (200): a matriz, com `contract` (e o cliente do contrato em
`contract.customer`), `user_create_name` e `user_update_name`.

## PUT /training-management/trainings-matrices/\{id\}

Altera uma matriz. Só os campos enviados mudam. Uma matriz sem contrato não
passa a ter contrato: se o corpo trouxer `contract_id`, nada é alterado e a
resposta traz a matriz como está.

**Corpo** (JSON): os mesmos campos do cadastro, todos opcionais.

**Resposta** (200): a matriz.

## GET /training-management/trainings-matrices/\{id\}/matrix

Monta a grade da matriz: grupos, cursos e funções que têm vínculo curso ×
função no contrato da matriz.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| group_id | `id` do grupo |
| course_id | `id` de curso; aceita vários separados por vírgula |
| role_id | `id` de função; aceita vários separados por vírgula |

**Resposta** (200):

- `groups`: `id`, `group`, `courses_count` e `color`.
- `courses`: `id`, `course`, `validity`, `workload`, `group_id` e `color`, na
  ordem das colunas da grade.
- `roles`: `id`, `role` e `courses`, uma lista na mesma ordem de `courses`.
  Cada item é a célula (`id` do vínculo, `changed`, `validity`,
  `requirement_level_id`, `renewal_required` e `requirement_level`) ou `null`
  quando a função não exige o curso.
- `totals`: vem com listas vazias.

## POST /training-management/trainings-matrices/\{id\}/matrix

Marca um curso como exigido para uma ou mais funções, no contrato da matriz.
O contrato vem da matriz; não é lido do corpo. A matriz dos colaboradores das
funções é recalculada em segundo plano.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| course_id | **Sim** | Número inteiro | `id` do curso (lista de apoio `trainings-matrices/courses`). Curso inexistente devolve 404 |
| role_id | **Sim** | Lista de números | `id` das funções (lista de apoio `trainings-matrices/roles`) |
| changed | Não | Booleano | `true` usa a `validity` informada em vez da validade do curso |
| validity | Não | Número inteiro | Validade em meses, quando `changed` é `true` |
| requirement_level_id | Não | Número inteiro | Nível de exigência (lista de apoio `trainings-matrices/requirement-levels`). Padrão `2` (`required`) |

**Resposta** (201): o último vínculo gravado.

## PUT /training-management/trainings-matrices/\{id\}/matrix/\{role_id\}

Altera uma célula da grade. Apesar do nome, `{role_id}` é o `id` do vínculo
curso × função (o `id` da célula em `GET .../matrix`), não o `id` da função.
Não envie `role_id` no corpo: ele toma o lugar do valor da URL.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| changed | Não | Booleano | `true` usa a `validity` informada; sem ele, volta a valer a validade do curso |
| validity | Não | Número inteiro | Validade em meses |
| requirement_level_id | Não | Número inteiro | Nível de exigência |
| renewal_required | Não | Booleano | Exige renovação |

**Resposta** (200): o vínculo alterado.

## GET /training-management/trainings-matrices/\{id\}/employees

Situação dos colaboradores em cada curso exigido: uma linha por colaborador e
curso. Para matriz com contrato, só entram colaboradores do contrato.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Trecho do nome do curso ou do colaborador |
| course_id | `id` do curso |
| group_id | `id` do grupo do curso |
| role_id | `id` da função do colaborador |
| employee_id | `id` do colaborador |
| department_id | `id` do departamento |
| company_id | `id` da empresa do colaborador |
| status_id | `id` do status do colaborador |
| requirement_level_id | `id` do nível de exigência |
| compliance_status_id | `id` da situação (em dia, vencido...) |
| start_date, end_date | Período do vencimento |
| column | Coluna para ordenar: `employee`, `enroll`, `course`, `completion_date`, `validity`, `expiration_date`, `days_to_expiration`, `requirement_level`, `compliance_status`, `source_summary`, `created_at` ou `updated_at` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista, direta ou paginada. Campos principais: `id`,
`employee_id`, `employee`, `enroll`, `role`, `company_name`, `course_id`,
`course`, `workload`, `completion_date`, `validity`, `expiration_date`,
`days_to_expiration`, `requirement_level_code`, `requirement_level_name`,
`compliance_status_code`, `compliance_status_name`, `source_summary_name`,
`contract`, `customer`, `status_name`, `manager_name` e `employee_file_id`
(certificado guardado, quando houver).

## Listas de apoio

### GET /training-management/trainings-matrices/groups

Grupos para o filtro `group_id`. Mesmos parâmetros e resposta de
`GET /training-management/groups`, na página [Grupos](./groups.md).

### GET /training-management/trainings-matrices/courses

Cursos para `course_id`. Mesmos parâmetros e resposta de
`GET /training-management/courses`, na página [Cursos](./courses.md).

### GET /training-management/trainings-matrices/roles

Funções do cliente, para `role_id`. Aceita `search` (nome, código ou BCO) e
`per_page`. Campos principais: `id`, `role` e `code`.

### GET /training-management/trainings-matrices/contracts

Contratos do cliente, para `contract_id`. Aceita `search` (número do contrato
ou nome do cliente) e `per_page`. Campos principais: `id` e `contract`.

### GET /training-management/trainings-matrices/companies

Empresas do cliente, para `company_id`. Aceita `search` e `per_page`. Campos
principais: `id`, `name`, `company_name` e `document`.

### GET /training-management/trainings-matrices/requirement-levels

Níveis de exigência, sem paginação. Campos: `id`, `code` (`none`,
`required`, `recommended`) e `name`.

Exclusões, relatórios em Excel e ações em massa desta tela não fazem parte
desta referência.
