---
title: Contratos
slug: /administrative/contracts
sidebar_position: 7
---

# Contratos

Contratos do cliente KEMIS com os seus clientes: vigência, valor, gestor, contato, colaboradores
alocados, arquivos e tarefas recorrentes. Corresponde à tela **Contratos** do módulo
Administrativo, com o painel do contrato e as abas Colaboradores, Arquivos e Tarefas.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/administrative/contracts` | Lista os contratos |
| GET | `/administrative/contracts/{id}` | Consulta um contrato |
| POST | `/administrative/contracts` | Cadastra um contrato |
| PUT | `/administrative/contracts/{id}` | Altera um contrato |
| GET | `/administrative/contracts/{id}/dashboard` | Painel do contrato |
| GET | `/administrative/contracts/{contract_id}/employees` | Lista os colaboradores do contrato |
| GET | `/administrative/contracts/{contract_id}/files` | Lista os arquivos do contrato |
| GET | `/administrative/contracts/{contract_id}/files/{id}` | Baixa um arquivo do contrato |
| POST | `/administrative/contracts/{contract_id}/files/{id}/move-to-customers` | Move um arquivo do contrato para os arquivos do cliente |
| GET | `/administrative/contracts/{contract_id}/task-rules` | Lista as regras de tarefa |
| POST | `/administrative/contracts/{contract_id}/task-rules` | Cadastra uma regra de tarefa |
| PUT | `/administrative/contracts/{contract_id}/task-rules/{id}` | Altera uma regra de tarefa |
| GET | `/administrative/contracts/{contract_id}/task-pendencies` | Lista as pendências de tarefa |
| PATCH | `/administrative/contracts/{contract_id}/task-pendencies/{id}/confirm` | Confirma uma pendência |
| PATCH | `/administrative/contracts/{contract_id}/task-pendencies/{id}/unconfirm` | Desfaz a confirmação de uma pendência |
| GET | `/administrative/contracts/customers` | Lista de apoio: clientes |
| GET | `/administrative/contracts/customers/{customerId}/contacts` | Lista de apoio: contatos de clientes |
| GET | `/administrative/contracts/users` | Lista de apoio: usuários (gestor) |

Todos os identificadores desta página são o `id` numérico: `{id}` e `{contract_id}` do contrato,
e `{id}` do arquivo, da regra ou da pendência nas sub-rotas. O cliente do contrato é informado
pelo `uuid` no cadastro.

Para autenticação, formato de respostas, paginação e erros, veja
[Autenticação](../authentication.md) e [Convenções](../conventions.md).

## GET /administrative/contracts

Lista os contratos do cliente, ordenados pelo nome do cliente e pelo nome do contrato, salvo se
`column` for informado.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome do contrato e no nome do cliente |
| contract | Trecho do nome do contrato |
| customer_id | `id` numérico do cliente |
| customer_uuid | `uuid` do cliente |
| inactive | `1` só contratos inativos; `0` só ativos |
| task_status | Situação das tarefas do contrato |
| start_date e `end_Date` | Período do fim do contrato (`end_date`), `AAAA-MM-DD`. O segundo parâmetro se chama `end_Date`, com D maiúsculo. Informe os dois |
| column | Coluna para ordenar: `contract`, `customer_name`, `customer_company_name`, `customer_document`, `customer_city`, `customer_uuid`, `start_date`, `end_date`, `amount`, `readjustment_value`, `inactive`, `task_status`, `task_status_updated_at`, `manager_name`, `contact_name`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de contratos com `id`, `contract`, `customer_id`, `customer_uuid`,
`customer_name`, `customer_company_name`, `customer_document`, `customer_city`, `start_date`,
`end_date`, `amount`, `readjustment_value`, `inactive`, `task_status`,
`task_status_updated_at`, `manager_id`, `manager_name`, `contact_id`, `contact_name`,
`user_create_name` e `user_update_name`.

```bash
curl "https://api.kemis.app/administrative/contracts?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 31,
      "contract": "Contrato Exemplo",
      "customer_id": 42,
      "customer_uuid": "3f1c0b6e-8a2d-4c57-9b1e-2d7a5f0e6a11",
      "customer_name": "Cliente Exemplo Ltda",
      "start_date": "2026-01-01T00:00:00.000000Z",
      "end_date": "2027-12-31T00:00:00.000000Z",
      "amount": "120000.00",
      "inactive": 0,
      "manager_name": "Gestor Exemplo",
      "contact_name": "Contato Exemplo"
    }
  ],
  "per_page": 20,
  "total": 1
}
```

## GET /administrative/contracts/\{id\}

Consulta um contrato.

**Resposta** (200): o contrato com os campos da tabela e os objetos `customer` (cadastro do
cliente), `manager` (`id`, `name`) e `contact` (`id`, `name`). Se não for do cliente atual, 404.

## POST /administrative/contracts

Cadastra um contrato. Se já existe um contrato com o mesmo nome no cliente (mesmo apagado), ele
é restaurado e alterado em vez de criar outro. Com `end_date` no passado, o contrato já nasce
inativo. A data de fim é propagada para os vínculos de colaboradores do contrato.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| contract | **Sim** | Texto | Nome do contrato |
| customer_uuid | **Sim** | Texto | `uuid` do cliente (lista em `GET /administrative/contracts/customers`) |
| start_date | Não | Data | Início da vigência |
| end_date | Não | Data (`AAAA/MM/DD`) | Fim da vigência. O formato precisa ser com barras: o sistema compara com a data de hoje para marcar `inactive` |
| amount | Não | Número | Valor do contrato |
| readjustment_value | Não | Número | Valor do reajuste |
| manager_id | Não | Número inteiro | `id` do usuário gestor (lista em `GET /administrative/contracts/users`). Deve ser usuário do cliente |
| contact_id | Não | Número inteiro | `id` de um contato de cliente do cliente KEMIS (lista em `GET /administrative/contracts/customers/{customerId}/contacts`) |

`task_status` não é gravado pelo corpo: ele é calculado a partir das pendências.

**Resposta** (201): o contrato criado.

## PUT /administrative/contracts/\{id\}

Altera um contrato. `contract` e `customer_uuid` continuam obrigatórios. O `customer_uuid` é só
validado: para trocar o cliente do contrato, envie também `customer_id` (o `id` numérico do
cliente). Os demais campos são os do cadastro.

Ao reativar um contrato (de inativo para ativo) ou quando ele vence, o sistema ajusta os
vínculos dos colaboradores e recalcula as matrizes de treinamento e de exames deles.

**Resposta** (200): o contrato alterado. Se não for do cliente atual, 404.

## GET /administrative/contracts/\{id\}/dashboard

Painel do contrato.

**Resposta** (200): objeto com quatro blocos:

| Bloco | Conteúdo |
| --- | --- |
| `summary` | `start_date`, `end_date`, `days_to_end`, `amount`, `readjustment_value`, `inactive`, `task_status` e `health` (`status`: `green`, `yellow` ou `red`, e `reasons`, cada uma com `code`, `level` e `value`) |
| `team` | `employees_count`, `non_compliant_count`, `compliance_percentage`, `trainings` e `medical_examinations` (itens das matrizes por situação) e `attention` |
| `tasks` | `open`, `overdue`, `confirmed_this_month`, `active_rules`, `upcoming` e `monthly` (entregas por mês) |
| `files` | `contract` (`total`, `buckets` por vencimento, `expiring`: até 5 próximos a vencer) e `customer` (`total`, `overdue`, `by_status`) |

O painel mostra só contagens e situações de conformidade; não traz resultado de exame.

## Colaboradores

### GET /administrative/contracts/\{contract_id\}/employees

Lista os colaboradores alocados no contrato (pelo vínculo do colaborador com o contrato),
exceto os desligados, em ordem de nome.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| role_id | `id` do cargo |
| department_id | `id` do departamento |
| work_place_id | `id` do local de trabalho |
| status_id | `id` da situação do colaborador |
| company_id | `id` da empresa |
| column | Coluna para ordenar: `name`, `enroll`, `document`, `passport`, `email`, `phone`, `cellphone`, `birth_date`, `date_admission`, `date_dismissal`, `role_id`, `role_name`, `department`, `department_id`, `company_id`, `company_name`, `customer`, `contract_id`, `work_place_id`, `status`, `status_id`, `zip_code`, `street`, `neighborhood`, `city`, `state`, `training_compliance_status`, `training_compliance_status_id`, `medical_examination_compliance_status`, `medical_examination_compliance_status_id`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

Usuários vinculados a uma empresa veem só os colaboradores dessa empresa.

**Resposta** (200): lista de colaboradores com `id`, `name`, `enroll`, `document`, `passport`,
`email`, `phone`, `cellphone`, `birth_date`, `date_admission`, `role_id`, `role_name`,
`department_id`, `department`, `company_id`, `company_name`, `customer`, `work_place_id`,
`status_id`, `status`, endereço resumido e a situação de conformidade **dentro do contrato**:
`training_compliance_status` e `medical_examination_compliance_status` (objetos com a
situação; colaborador sem vínculo no contrato aparece como "Não aplicável"). Nenhum resultado
clínico de exame é devolvido.

## Arquivos

### GET /administrative/contracts/\{contract_id\}/files

Lista os arquivos do contrato. Arquivos privados só aparecem para quem tem nível 3 (Avançado)
na página.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca na descrição, no nome do contrato e na categoria do arquivo |
| start_date e end_date | Período da validade do arquivo (`expiration_date`), `AAAA-MM-DD`. Só com `end_date`, entram também arquivos sem validade |
| limit | Quantidade máxima de registros |
| column | Coluna para ordenar: `description`, `group_name`, `expiration_date`, `private`, `contract`, `customer_name`, `start_date`, `end_date`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de arquivos com `id`, `contract_id`, `group_id`, `group_name`
(categoria do arquivo), `description`, `expiration_date`, `private`, `upload` (dados do arquivo
enviado), `contract`, `start_date`, `end_date`, `customer_name`, `user_create_name` e
`user_update_name`.

### GET /administrative/contracts/\{contract_id\}/files/\{id\}

Baixa o arquivo. O arquivo precisa ser do contrato da URL.

**Resposta** (200): o conteúdo do arquivo para download. 204 se não há arquivo enviado, 401 se
é privado e o usuário não tem nível 3, 404 se não for encontrado.

### POST /administrative/contracts/\{contract_id\}/files/\{id\}/move-to-customers

Move o arquivo do contrato para os arquivos do cliente do contrato: cria o arquivo do cliente
com o status "Registrado", recalcula o status do cliente e **apaga o arquivo do contrato**.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| file_type_id | **Sim** | Número inteiro | `id` do tipo de arquivo de clientes e fornecedores (a lista é `GET /administrative/vendors/file-types`, na página [Fornecedores](./vendors.md)) |

**Resposta** (200): sem conteúdo relevante. Se o arquivo não for encontrado, 404.

## Tarefas

As regras de tarefa geram pendências (por exemplo, uma entrega mensal). Cada pendência é
confirmada quando a tarefa é cumprida; a situação de tarefas do contrato (`task_status`) é
recalculada a cada confirmação.

### GET /administrative/contracts/\{contract_id\}/task-rules

Lista as regras de tarefa do contrato, em ordem de `id`.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| active | `1` só regras ativas; `0` só inativas |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de regras com `id`, `contract_id`, `title`, `description`,
`recurrence_enabled`, `recurrence_type_id`, `recurrence_type`, `due_day` e `active`.

### POST /administrative/contracts/\{contract_id\}/task-rules

Cadastra uma regra de tarefa no contrato da URL e gera as pendências dela.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| title | **Sim** | Texto | Título, até 255 caracteres |
| description | Não | Texto | Descrição |
| recurrence_enabled | Não | Booleano | Liga a recorrência. Sem `recurrence_type_id`, fica desligada |
| recurrence_type_id | Não | Número inteiro | `id` do tipo de recorrência (a lista é `GET /administrative/settings/recurrences-types`, da página [Configurações](./settings.md)) |
| due_day | Não | Número inteiro | Dia do vencimento, de 1 a 31 |
| active | Não | Booleano | Regra ativa |

**Resposta** (201): a regra criada. Se o contrato não for do cliente atual, 404.

### PUT /administrative/contracts/\{contract_id\}/task-rules/\{id\}

Altera uma regra de tarefa e gera de novo as pendências do contrato. Os campos são os do
cadastro, todos opcionais.

**Resposta** (200): a regra alterada. Se não for encontrada no contrato, 404.

### GET /administrative/contracts/\{contract_id\}/task-pendencies

Lista as pendências do contrato, em ordem de vencimento.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| confirmed | `1` só confirmadas; `0` só em aberto |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de pendências com `id`, `contract_id`, `contract_task_rule_id`,
`rule`, `title`, `reference_year`, `reference_month`, `reference_date`, `due_date`,
`confirmed_at`, `confirmed_by_id`, `confirmed_by` e `notes`.

### PATCH /administrative/contracts/\{contract_id\}/task-pendencies/\{id\}/confirm

Confirma a pendência, registrando a data e o usuário.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| notes | Não | Texto | Observação. Sem ela, a observação atual é mantida |

**Resposta** (200): a pendência confirmada. Se não for encontrada no contrato, 404.

### PATCH /administrative/contracts/\{contract_id\}/task-pendencies/\{id\}/unconfirm

Desfaz a confirmação da pendência. Não tem corpo.

**Resposta** (200): a pendência em aberto de novo. Se não for encontrada no contrato, 404.

## Listas de apoio

### GET /administrative/contracts/customers

Clientes, para o campo `customer_uuid`. Mesmos parâmetros e campos de
`GET /administrative/customers` (veja [Clientes](./customers.md)).

### GET /administrative/contracts/customers/\{customerId\}/contacts

Contatos de clientes, para o campo `contact_id`. O `{customerId}` da URL não filtra a lista:
filtre pelo cliente com `customer_vendor_id` (id numérico) na query. Aceita também `search` e
`per_page`/`page`. Campos principais: `id`, `name`, `email`, `can_sign`.

### GET /administrative/contracts/users

Usuários do cliente, para o campo `manager_id`. Aceita `search` (nome, e-mail, celular, grupo de
acesso e departamento), `name`, `email` e `per_page`/`page`. Campos principais: `id`, `name`,
`email`, `department_name`.

Exclusões, envio de arquivos e ações em massa desta tela não fazem parte desta referência.
