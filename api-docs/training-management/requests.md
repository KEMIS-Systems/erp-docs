---
title: Solicitações
slug: /training-management/requests
sidebar_position: 7
---

# Solicitações

Solicitações de treinamento que o cliente envia a um centro de treinamento
que usa o Pedagogo. Corresponde à tela **Solicitações** do módulo Gestão de
Treinamentos. A solicitação nasce como rascunho e só sai do KEMIS quando é
enviada ao Pedagogo; depois disso, o Pedagogo atualiza o status.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/training-management/requests` | Lista as solicitações |
| POST | `/training-management/requests` | Cadastra solicitações; com `send_to_pedagogo`, também envia (efeito externo) |
| PUT | `/training-management/requests/{id}` | Altera uma solicitação |
| POST | `/training-management/requests/send-to-pedagogo` | Envia solicitações ao Pedagogo (efeito externo) |
| GET | `/training-management/requests/pedagogo-clients` | Lista de apoio: centros de treinamento no Pedagogo |
| GET | `/training-management/requests/statuses` | Lista de apoio: status de solicitação |
| GET | `/training-management/requests/employees` | Lista de apoio: colaboradores |
| GET | `/training-management/requests/courses` | Lista de apoio: cursos |

## GET /training-management/requests

Lista as solicitações do cliente, da mais recente para a mais antiga, salvo
se `column` for informado.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Trecho do nome do participante, da função, do documento ou do nome do curso |
| status_id | `id` do status (lista de apoio `requests/statuses`) |
| sent_to_pedagogo | `1` só as já enviadas ao Pedagogo, `0` só as não enviadas |
| column | Coluna para ordenar: `full_name`, `email`, `birth_date`, `role_name`, `document_type`, `document_number`, `external_course_name`, `modality`, `validity`, `workload`, `preferred_start_date`, `preferred_end_date`, `notes`, `not_accepted_reason`, `client_pedagogo_uuid`, `pedagogo_course_uuid`, `pedagogo_student_uuid`, `sent_to_pedagogo_at`, `pedagogo_responded_at`, `created_at` ou `updated_at` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de solicitações, direta ou paginada. Campos
principais: `id`, `uuid`, `client_pedagogo_uuid`, `status_id`, `status`
(objeto do status), `employee_id`, `employee` (colaborador, quando houver),
`full_name`, `email`, `birth_date`, `role_name`, `document_type`,
`document_number`, `external_course_name`, `validity`, `workload`,
`modality`, `preferred_start_date`, `preferred_end_date`, `notes`,
`not_accepted_reason`, `sent_to_pedagogo_at` e `pedagogo_responded_at`.

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 88,
      "uuid": "3f1c0b6e-8a2d-4c57-9b1e-2d7a5f0e6a11",
      "client_pedagogo_uuid": "3f1c0b6e-8a2d-4c57-9b1e-2d7a5f0e6a11",
      "status_id": 1,
      "employee_id": 310,
      "full_name": "Participante Exemplo",
      "role_name": "Função exemplo",
      "external_course_name": "Curso exemplo",
      "modality": "in_company",
      "preferred_start_date": "2027-01-11T00:00:00.000000Z",
      "sent_to_pedagogo_at": null
    }
  ],
  "per_page": 20,
  "total": 1
}
```

Exemplo:

```bash
curl "https://api.kemis.app/training-management/requests?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

## POST /training-management/requests

:::caution Efeito externo
Só com `send_to_pedagogo: true`: as solicitações criadas são enviadas na hora
ao centro de treinamento, no Pedagogo. Sem esse campo, ficam como rascunho no
KEMIS e não há efeito externo. Pelo MCP, o cadastro com envio pede
confirmação em duas etapas.
:::

Cadastra uma solicitação por curso da lista `courses`, todas para o mesmo
participante. Cada uma nasce com status `1` (rascunho). Quando o item traz
`course_id`, o nome, a validade e a carga horária vêm do curso se não forem
informados, e o curso correspondente no Pedagogo é buscado pelo vínculo do
curso.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| client_pedagogo_uuid | **Sim** | Texto | `uuid` do centro de treinamento (lista de apoio `requests/pedagogo-clients`) |
| full_name | **Sim** | Texto (até 255) | Nome do participante |
| courses | **Sim** | Lista (mínimo 1) | Cursos solicitados; campos abaixo |
| employee_id | Não | Número inteiro | `id` do colaborador, quando o participante é um (lista de apoio `requests/employees`) |
| email | Não | E-mail (até 255) | E-mail do participante |
| birth_date | Não | Data | Nascimento |
| role_name | Não | Texto (até 255) | Função |
| document_type | Não | Texto | `cpf` ou `passport` |
| document_number | Não | Texto (até 30) | Número do documento |
| send_to_pedagogo | Não | Booleano | `true` envia as solicitações criadas ao Pedagogo |

Campos de cada item de `courses`:

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| course_id | Não | Número inteiro | `id` do curso no KEMIS (lista de apoio `requests/courses`) |
| external_course_name | Não | Texto (até 255) | Nome do curso, quando não há `course_id` |
| validity | Não | Número inteiro | Validade em meses |
| workload | Não | Número inteiro | Carga horária |
| modality | Não | Texto | `in_company`, `online` ou `hybrid` |
| preferred_start_date | Não | Data | Início desejado |
| preferred_end_date | Não | Data | Término desejado |
| notes | Não | Texto | Observações |

**Resposta** (201): lista com as solicitações criadas.

## PUT /training-management/requests/\{id\}

Altera uma solicitação. `{id}` é o `id` numérico. Só os campos enviados
mudam. A alteração não reenvia nada ao Pedagogo.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| status_id | Não | Número inteiro | `id` do status (lista de apoio `requests/statuses`) |
| employee_id | Não | Número inteiro | `id` do colaborador do cliente |
| pedagogo_student_uuid | Não | Texto (até 100) | `uuid` do aluno no Pedagogo |
| full_name | Não | Texto (até 255) | Nome do participante |
| email | Não | E-mail (até 255) | E-mail |
| birth_date | Não | Data | Nascimento |
| role_name | Não | Texto (até 255) | Função |
| document_type | Não | Texto | `cpf` ou `passport` |
| document_number | Não | Texto (até 30) | Número do documento |
| external_course_name | Não | Texto (até 255) | Nome do curso |
| validity | Não | Número inteiro | Validade em meses |
| workload | Não | Número inteiro | Carga horária |
| modality | Não | Texto | `in_company`, `online` ou `hybrid` |
| preferred_start_date | Não | Data | Início desejado |
| preferred_end_date | Não | Data | Término desejado |
| notes | Não | Texto | Observações |

**Resposta** (200): a solicitação alterada.

## POST /training-management/requests/send-to-pedagogo

:::caution Efeito externo
Envia as solicitações ao centro de treinamento, no Pedagogo. Pelo MCP, esta
escrita pede confirmação em duas etapas e envia uma solicitação por vez.
:::

Só entram solicitações do cliente ainda não enviadas. Depois do envio, cada
uma fica com status `2` e com `sent_to_pedagogo_at` preenchido.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| ids | **Sim** | Lista de números (mínimo 1) | `id` das solicitações. Todas precisam ser do mesmo centro de treinamento |

**Resposta** (200): `{"success": true}`. Erros: 400 quando nenhuma
solicitação pode ser enviada (já enviadas ou de outro cliente) ou quando são
de centros diferentes; 500 quando o Pedagogo recusa o envio.

## Listas de apoio

### GET /training-management/requests/pedagogo-clients

Centros de treinamento que recebem solicitações do ERP, em ordem
alfabética, sem paginação. Campos: `uuid` (o valor de
`client_pedagogo_uuid`) e `name`.

### GET /training-management/requests/statuses

Status de solicitação, pela ordem do fluxo. Aceita `search` (nome ou
`slug`) e `per_page`. Campos principais: `id`, `name` e `slug`.

### GET /training-management/requests/employees

Colaboradores do cliente, para `employee_id`. Aceita `search` (nome,
documento, matrícula, e-mail, função, entre outros) e `per_page`. Campos
principais: `id`, `name`, `enroll`, `role_name` e `email`.

### GET /training-management/requests/courses

Cursos para `course_id`. Mesmos parâmetros e resposta de
`GET /training-management/courses`, na página [Cursos](./courses.md).

Exclusões e ações em massa desta tela não fazem parte desta referência.
