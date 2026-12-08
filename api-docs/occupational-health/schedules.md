---
title: Agendamentos
slug: /occupational-health/schedules
sidebar_position: 5
---

# Agendamentos

Os agendamentos de exames dos colaboradores: o colaborador, o fornecedor
(clínica), a data, o tipo de exame e os exames a realizar. Corresponde à tela
**Agendamentos** do módulo Saúde Ocupacional. Ao concluir um agendamento, as
datas dos exames realizados passam para a matriz de exames do colaborador.

## Dados de saúde

- Pelo MCP, a listagem de agendamentos não traz resultado clínico (apto/inapto,
  observações). O resultado só aparece na consulta individual,
  `GET /occupational-health/schedules/{uuid}`.
- O relatório em PDF do agendamento e os arquivos do agendamento não fazem
  parte desta referência.
- As leituras desta página feitas pelo canal MCP ficam registradas no log de
  auditoria do canal MCP (veja a [Visão geral](./index.md)).

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/occupational-health/schedules` | Lista os agendamentos |
| POST | `/occupational-health/schedules` | Cadastra um agendamento |
| GET | `/occupational-health/schedules/{uuid}` | Consulta um agendamento, com o resultado |
| POST | `/occupational-health/schedules/{uuid}` | Altera um agendamento |
| PATCH | `/occupational-health/schedules/{uuid}/conclude` | Conclui o agendamento |
| PATCH | `/occupational-health/schedules/{uuid}/force-conclude` | Força a conclusão do agendamento (efeito externo) |
| GET | `/occupational-health/schedules/{schedule_uuid}/examinations` | Lista os exames do agendamento |
| POST | `/occupational-health/schedules/{schedule_uuid}/examinations` | Inclui exames no agendamento |
| PUT | `/occupational-health/schedules/{schedule_uuid}/examinations/{id}` | Registra a realização de um exame |
| GET | `/occupational-health/schedules/{schedule_uuid}/logs` | Lista o histórico de comentários |
| POST | `/occupational-health/schedules/{schedule_uuid}/logs` | Inclui um comentário |
| GET | `/occupational-health/schedules/employees` | Lista de apoio: colaboradores |
| GET | `/occupational-health/schedules/vendors` | Lista de apoio: fornecedores |
| GET | `/occupational-health/schedules/types` | Lista de apoio: tipos de exame |
| GET | `/occupational-health/schedules/examinations/{schedule_uuid?}` | Lista de apoio: exames |
| GET | `/occupational-health/schedules/status` | Lista de apoio: status do agendamento |

O `{uuid}` e o `{schedule_uuid}` são o `uuid` do agendamento. O `{id}` dos exames
do agendamento é o `id` numérico do exame dentro do agendamento (não o do
cadastro de exames). A consulta de um único exame do agendamento não faz parte
desta referência: a rota existe, mas não tem método no controller.

## Regras

- **Conclusão.** Só tem efeito se o agendamento tiver fornecedor
  (`customer_vendor_id`) e data. Sem isso, a chamada responde 200 e nada muda.
- **Status depois da conclusão.** O agendamento fica com o status de `id` 5
  quando todos os exames têm data de realização, e de `id` 6 quando falta algum.
  Os nomes dos status estão na lista de apoio de status.
- **Registro de realização.** A data de realização de um exame só é gravada
  quando o agendamento está no status de `id` 2. Em outro status, a chamada
  responde 200 e nada muda.

## GET /occupational-health/schedules

Lista os agendamentos do cliente, do mais recente para o mais antigo pela data
do agendamento.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca na data, no nome do fornecedor, no nome do colaborador, no tipo e no status |
| employee | Trecho do nome do colaborador |
| start_date | Agendamentos a partir desta data (`AAAA-MM-DD`) |
| end_date | Agendamentos até esta data (`AAAA-MM-DD`) |
| status_id | `id` de um status, ou vários separados por vírgula (`status_id=1,2`) |
| type_id | `id` do tipo de exame |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de agendamentos, direta ou paginada. Campos
principais: `id`, `uuid`, `code` (número sequencial no cliente), `date`,
`employee_id`, `employee_name`, `employee_enroll`, `customer_vendor_id`,
`customer_vendor_name`, `type_id`, `type_name`, `status_id`, `status_name`,
`total_cost`, `conclusion_date`, `user_create_name`, `user_update_name` e
`last_log` (o último comentário, com `user_create`). A API também devolve
`observations` nesta listagem; pelo MCP, a listagem não traz esse campo.

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 88,
      "uuid": "3f1c0b6e-8a2d-4c57-9b1e-2d7a5f0e6a11",
      "code": 42,
      "date": "2026-12-15T00:00:00.000000Z",
      "employee_id": 301,
      "employee_name": "Colaborador Exemplo",
      "employee_enroll": "0001",
      "customer_vendor_id": 55,
      "customer_vendor_name": "Clínica Exemplo",
      "type_id": 4,
      "type_name": "Tipo Exemplo",
      "status_id": 2,
      "status_name": "Status Exemplo",
      "total_cost": 150.0,
      "conclusion_date": null,
      "last_log": null
    }
  ],
  "per_page": 20,
  "total": 1
}
```

Exemplo:

```bash
curl "https://api.kemis.app/occupational-health/schedules?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

## POST /occupational-health/schedules

Cadastra um agendamento e inclui nele os exames informados. O sistema gera o
`uuid` e o `code`. Esta referência cobre só o cadastro sem arquivo, em JSON.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| employee_id | **Sim** | Número inteiro | `id` do colaborador do cliente |
| type_id | **Sim** | Número inteiro | `id` do tipo de exame |
| examinations | **Sim** | Texto | `uuid` dos exames, separados por vírgula |
| customer_vendor_id | Não | Número inteiro | `id` do fornecedor (clínica) |
| date | Não | Data (`AAAA-MM-DD`) | Data do agendamento. Obrigatória quando `customer_vendor_id` é enviado |
| status_id | Não | Número inteiro | `id` do status. Sem ele, o agendamento começa no status de `id` 1 |
| total_cost | Não | Número | Custo total |
| observations | Não | Texto | Observações |

**Resposta** (201): o agendamento criado, com o `uuid`.

## GET /occupational-health/schedules/\{uuid\}

Consulta um agendamento do cliente, com o resultado. É a única chamada desta
área que traz o resultado clínico.

**Resposta** (200): o agendamento completo, com `observations`, `employee` (o
cadastro do colaborador), `customer_vendor` (o fornecedor) e
`schedules_examination` (os exames do agendamento, cada um com
`completion_date`, `validity`, `expiration_date`, `concluded`, `justification` e
`medical_examination`).

## POST /occupational-health/schedules/\{uuid\}

Altera um agendamento. O método é `POST`, não `PUT`. Os exames do agendamento
não mudam por esta chamada; use os endpoints de exames do agendamento.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| employee_id | Não | Número inteiro | `id` do colaborador do cliente |
| type_id | Não | Número inteiro | `id` do tipo de exame |
| customer_vendor_id | Não | Número inteiro | `id` do fornecedor (clínica) |
| date | Não | Data (`AAAA-MM-DD`) | Data do agendamento. Obrigatória quando `customer_vendor_id` é enviado |
| status_id | Não | Número inteiro | `id` do status |
| total_cost | Não | Número | Custo total |
| observations | Não | Texto | Observações |
| conclusion_date | Não | Data (`AAAA-MM-DD`) | Data de conclusão |

**Resposta** (200): o agendamento alterado.

## PATCH /occupational-health/schedules/\{uuid\}/conclude

Conclui o agendamento. Para cada exame com data de realização, grava a data de
realização, a validade e o vencimento na matriz de exames do colaborador e
recalcula a situação do exame. Depois, muda o status do agendamento (veja as
regras desta página). Não recebe corpo.

**Resposta** (200): sem conteúdo relevante.

## PATCH /occupational-health/schedules/\{uuid\}/force-conclude

:::caution Efeito externo
Ignora as regras de conclusão: marca todos os exames do agendamento como
realizados, a partir da data do agendamento e com a validade do cadastro de
cada exame, e conclui o agendamento, gravando as datas na matriz de exames do
colaborador. Pelo MCP, esta escrita pede confirmação em duas etapas.
:::

Força a conclusão do agendamento. Só tem efeito se o agendamento tiver
fornecedor e data. Não recebe corpo.

**Resposta** (200): sem conteúdo relevante.

## GET /occupational-health/schedules/\{schedule_uuid\}/examinations

Lista os exames do agendamento, em ordem alfabética pelo nome do exame, salvo se
`column` for informado.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome do exame |
| column | Coluna para ordenar: `medical_examination_name`, `completion_date`, `expiration_date`, `validity`, `concluded`, `justification`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista, direta ou paginada. Campos principais: `id`,
`scheduling_id`, `medical_examination_id`, `medical_examination_name`,
`completion_date`, `validity`, `expiration_date`, `concluded`,
`user_create_name` e `user_update_name`.

## POST /occupational-health/schedules/\{schedule_uuid\}/examinations

Inclui exames no agendamento. Cada exame recebe a validade do cadastro de
exames. Um exame que já esteve no agendamento e foi retirado volta a ele.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| examinations | **Sim** | Lista de textos | `uuid` dos exames |

**Resposta** (201): `{"message": "Exames cadastrados com sucesso"}`.

## PUT /occupational-health/schedules/\{schedule_uuid\}/examinations/\{id\}

Registra a realização de um exame do agendamento: grava a data de realização e
a validade, calcula o vencimento e marca o exame como realizado. Veja as regras
desta página sobre o status do agendamento.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| completion_date | **Sim** | Data (`AAAA-MM-DD`) | Data de realização |
| validity | **Sim** | Número inteiro | Validade em meses |

**Resposta** (200): o exame do agendamento alterado, ou sem conteúdo quando o
status do agendamento não permite a alteração.

## GET /occupational-health/schedules/\{schedule_uuid\}/logs

Lista o histórico de comentários do agendamento, do mais recente para o mais
antigo, salvo se `column` for informado.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no comentário e no nome de quem comentou |
| column | Coluna para ordenar: `comments`, `created_at`, `updated_at`, `user_create_name` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista, direta ou paginada, com `id`, `comments`,
`created_at` e `user_create_name`.

## POST /occupational-health/schedules/\{schedule_uuid\}/logs

Inclui um comentário no histórico do agendamento.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| comments | **Sim** | Texto | Comentário |

**Resposta** (201): o comentário criado.

## Listas de apoio

Listas para preencher os campos do agendamento. Todas aceitam `per_page` e
`page`.

### GET /occupational-health/schedules/employees

Colaboradores do cliente, para `employee_id`. Aceita `search` (nome, CPF,
matrícula, passaporte, e-mail, função, departamento, contrato, empresa e
status, entre outros). Campos principais: `id`, `name`, `enroll` e `role_name`.
Pelo MCP, CPF, telefone e e-mail vêm mascarados.

### GET /occupational-health/schedules/vendors

Fornecedores do cliente, para `customer_vendor_id`. Aceita `search` (nome, nome
fantasia e documento). Campos principais: `id`, `uuid`, `name`, `company_name`
e `document`.

### GET /occupational-health/schedules/types

Tipos de exame, para `type_id`. Aceita os mesmos parâmetros e devolve a mesma
resposta de `GET /occupational-health/types`, descrito em
[Tipos de exames](./types.md).

### GET /occupational-health/schedules/examinations/\{schedule_uuid?\}

Exames do cliente, para `examinations`. Aceita os mesmos parâmetros e devolve a
mesma resposta de `GET /occupational-health/examinations`, descrito em
[Exames](./examinations.md). Com o `uuid` de um agendamento no caminho, deixa de
fora os exames que já estão nele.

### GET /occupational-health/schedules/status

Status do agendamento, para `status_id`. Aceita `search` (nome do status) e
`notConcluded=1`, que deixa de fora os status de conclusão (`id` 5 e 6). Campos:
`id` e `status`.

Exclusões, envio de arquivos, relatório em PDF e ações em massa desta tela não fazem parte desta referência.
