---
title: Matriz de exames
slug: /occupational-health/examinations-matrices
sidebar_position: 4
---

# Matriz de exames

A matriz de exames define, por contrato, quais exames cada função exige, e
mostra a situação dos exames dos colaboradores. Corresponde à tela **Matriz de
exames** do módulo Saúde Ocupacional. Pelo canal MCP, as leituras desta página
ficam no log de auditoria (veja a [Visão geral](./index.md)).

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/occupational-health/examinations-matrices` | Lista as matrizes |
| POST | `/occupational-health/examinations-matrices` | Cadastra uma matriz |
| GET | `/occupational-health/examinations-matrices/{id}` | Consulta uma matriz |
| PUT | `/occupational-health/examinations-matrices/{id}` | Altera uma matriz |
| GET | `/occupational-health/examinations-matrices/{matrix_id}/matrix` | Consulta o quadro de exames por função |
| POST | `/occupational-health/examinations-matrices/{matrix_id}/matrix` | Vincula funções a exames na matriz |
| GET | `/occupational-health/examinations-matrices/{matrix_id}/employees` | Lista a situação dos exames dos colaboradores |
| GET | `/occupational-health/examinations-matrices/companies` | Lista de apoio: empresas |
| GET | `/occupational-health/examinations-matrices/contracts` | Lista de apoio: contratos |
| GET | `/occupational-health/examinations-matrices/examinations` | Lista de apoio: exames |
| GET | `/occupational-health/examinations-matrices/roles` | Lista de apoio: funções |

O `{id}` e o `{matrix_id}` são o `id` numérico da matriz. Uma matriz de outro
cliente devolve 404.

## Regras

- **Matriz sem contrato.** O cliente tem no máximo uma matriz sem contrato. Se
  ela já existe, a criação sem `contract_id` devolve a matriz existente (201) em
  vez de criar outra.
- **Contrato na alteração.** Uma matriz sem contrato não passa a ter contrato:
  se a alteração enviar `contract_id` para ela, nada é gravado e a resposta traz
  a matriz como estava.
- **Contrato do quadro.** O quadro de exames e a lista de colaboradores usam
  sempre o contrato da matriz.

## GET /occupational-health/examinations-matrices

Lista as matrizes de exames do cliente.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no título da matriz e no número do contrato |
| contract_id | `id` do contrato |
| company_id | `id` da empresa |
| column | Coluna para ordenar: `title`, `revision`, `revision_date`, `contract_number`, `contract_customer`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de matrizes, direta ou paginada. Campos principais:
`id`, `title`, `contract_id`, `contract_number`, `contract_customer` (cliente
do contrato), `company_id`, `revision`, `revision_date`, `user_create_name` e
`user_update_name`.

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 7,
      "title": "Matriz Exemplo",
      "contract_id": 15,
      "contract_number": "CT-001",
      "contract_customer": "Cliente Exemplo",
      "company_id": null,
      "revision": "01",
      "revision_date": "2026-11-01T00:00:00.000000Z",
      "user_create_name": "Usuário Exemplo",
      "user_update_name": null
    }
  ],
  "per_page": 20,
  "total": 1
}
```

Exemplo:

```bash
curl "https://api.kemis.app/occupational-health/examinations-matrices?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

## POST /occupational-health/examinations-matrices

Cadastra uma matriz de exames. Veja as regras desta página.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| title | **Sim** | Texto | Título da matriz |
| contract_id | Não | Número inteiro | `id` do contrato do cliente |
| company_id | Não | Número inteiro | `id` da empresa do cliente |
| revision | Não | Texto | Revisão |
| revision_date | Não | Data (`AAAA-MM-DD`) | Data da revisão |

**Resposta** (201): a matriz criada (ou a matriz sem contrato que já existia),
com o `id`.

## GET /occupational-health/examinations-matrices/\{id\}

Consulta uma matriz do cliente.

**Resposta** (200): a matriz, com `contract` (o contrato, quando houver) e,
dentro dele, `customer` (o cliente do contrato).

## PUT /occupational-health/examinations-matrices/\{id\}

Altera uma matriz. Aceita os mesmos campos da criação, todos opcionais. Veja as
regras desta página.

**Resposta** (200): a matriz alterada.

## GET /occupational-health/examinations-matrices/\{matrix_id\}/matrix

Devolve o quadro da matriz: os exames vinculados a funções no contrato da
matriz e, para cada função, o vínculo com cada exame. Não é paginado.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| role_id | `id` de uma função, ou lista de `id` (`role_id[]=1&role_id[]=2`) |
| medical_examination_id | `id` de um exame, ou lista de `id` |

**Resposta** (200): objeto com:

- `examinations`: exames do quadro, em ordem alfabética, com `id`, `uuid`,
  `medical_examination` e `validity` (meses);
- `roles`: funções do quadro, em ordem alfabética, com `id`, `role` e
  `examinations`, uma lista na mesma ordem de `examinations` em que cada item é
  o vínculo (`id`, `medical_examination_id`, `role_id`, `contract_id`,
  `changed`, `validity`, `requirement_level_id`, `renewal_required`) ou `null`
  quando a função não exige aquele exame;
- `totals`: hoje sempre com listas vazias.

## POST /occupational-health/examinations-matrices/\{matrix_id\}/matrix

Vincula uma ou mais funções a um ou mais exames no contrato da matriz: cria um
vínculo para cada combinação de `role_id` e `examination_uuid`. Se o vínculo já
existir (inclusive apagado) para o mesmo contrato e a mesma empresa, ele é
reaproveitado. Depois de gravar, a matriz de exames dos colaboradores das
funções é recalculada em segundo plano.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| role_id | **Sim** | Lista de números inteiros | `id` das funções |
| examination_uuid | **Sim** | Lista de textos | `uuid` dos exames |
| company_id | Não | Número inteiro | `id` da empresa |
| changed | Não | Booleano | `true` para usar a validade enviada em `validity` em vez da validade do exame |
| validity | Não | Número inteiro | Validade em meses, usada só com `changed` igual a `true` |
| requirement_level_id | Não | Número inteiro | `id` do nível de exigência. Sem ele, usa o `id` 2 |

O contrato do vínculo é sempre o da matriz; um `contract_id` no corpo é
ignorado.

**Resposta** (201): sem conteúdo relevante.

## GET /occupational-health/examinations-matrices/\{matrix_id\}/employees

Lista os exames exigidos dos colaboradores com status de `id` 1 (ativos), com a data de realização e o
vencimento. Filtra pelo contrato da matriz (contrato principal do colaborador ou
contratos adicionais); numa matriz sem contrato, não filtra por contrato. Em
ordem de exame e de colaborador, salvo se `column` for informado.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome do exame, no nome do colaborador e na validade |
| employee_id | `id` do colaborador |
| medical_examination_uuid | `uuid` do exame |
| medical_examination_id | `id` do exame |
| role_id | `id` de uma função, ou lista de `id` |
| department_id | `id` do departamento |
| company_id | `id` da empresa do colaborador |
| requirement_level_id | `id` do nível de exigência |
| compliance_status_id | `id` da situação de conformidade |
| start_date | Vencimento a partir desta data (`AAAA-MM-DD`) |
| end_date | Vencimento até esta data (`AAAA-MM-DD`) |
| column | Coluna para ordenar: `employee_name`, `employee_enroll`, `medical_examination_name`, `medical_examination_uuid`, `role_name`, `department_name`, `cost_center_name`, `manager_name`, `status_name`, `contract`, `customer_name`, `completion_date`, `last_completion_date`, `expiration_date`, `days_to_expiration`, `validity`, `matrix`, `not_applicable`, `critical_activitie`, `renewal_required`, `compliant`, `manually_added`, `manually_suppressed`, `locked_by_system`, `historical_only`, `active_sources_count`, `required_sources_count`, `recommended_sources_count`, `employee_file_id`, `file_type_id`, `file_type`, `calculated_at`, `rules_hash`, `evidence_hash`, `result_hash`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista, direta ou paginada. Campos principais: `id`,
`employee_id`, `employee_name`, `employee_enroll`, `medical_examination_uuid`,
`medical_examination_name`, `completion_date`, `validity`, `expiration_date`,
`days_to_expiration`, `compliant`, `role_name`, `department_name`,
`cost_center_name`, `manager_name`, `contract`, `customer_name`,
`requirement_level`, `compliance_status`, `sources` e `source_summary`. Os campos
`employee_file_id`, `file_type_id` e `file_type` só indicam que existe um
arquivo ligado ao exame; o arquivo não é baixado por esta referência. A lista
não traz resultado clínico.

## Listas de apoio

Listas para preencher `contract_id`, `company_id`, `role_id` e
`examination_uuid` nesta página e nos vínculos da página
[Exames](./examinations.md). Todas aceitam `per_page` e `page`.

### GET /occupational-health/examinations-matrices/companies

Empresas do cliente, para `company_id`. Aceita `search` (nome, razão social e
documento da empresa). Campos principais: `id`, `name`, `company_name` e
`document`.

### GET /occupational-health/examinations-matrices/contracts

Contratos do cliente, para `contract_id`. Aceita `search` (número do contrato e
nome do cliente do contrato), `contract` (trecho do número), `customer_uuid` e
`inactive` (`0` ou `1`). Campos principais: `id`, `contract`, `customer_name`,
`customer_uuid` e `inactive`.

### GET /occupational-health/examinations-matrices/examinations

Exames do cliente, para `examination_uuid`. Aceita os mesmos parâmetros e
devolve a mesma resposta de `GET /occupational-health/examinations`.

### GET /occupational-health/examinations-matrices/roles

Funções (categorias funcionais) do cliente, para `role_id`. Aceita `search`
(nome, código e campo `bco`), `role` e `code`. Campos principais: `id`, `role` e
`code`.

Exclusões, envio de arquivos, planilhas Excel e ações em massa desta tela não fazem parte desta referência.
