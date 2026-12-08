---
title: Gestão de Vencimentos
slug: /human-resources/expiration-management
sidebar_position: 10
---

# Gestão de Vencimentos

As regras de aviso de vencimento de treinamentos e exames dos colaboradores, os destinatários de cada regra e
as ocorrências (pendências) encontradas, com as ações de agendar exame, agendar treinamento ou solicitar
treinamento. Corresponde à tela **Gestão de Vencimentos** do módulo Recursos Humanos.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/human-resources/expiration-management/rules` | Lista as regras |
| POST | `/human-resources/expiration-management/rules` | Cadastra uma regra (inativa) |
| GET | `/human-resources/expiration-management/rules/{id}` | Consulta uma regra |
| PUT | `/human-resources/expiration-management/rules/{id}` | Altera uma regra |
| PATCH | `/human-resources/expiration-management/rules/{id}/inactivate` | Inativa uma regra |
| GET | `/human-resources/expiration-management/rules/{rule_id}/recipients` | Lista os destinatários da regra |
| POST | `/human-resources/expiration-management/rules/{rule_id}/recipients` | Inclui um destinatário |
| GET | `/human-resources/expiration-management/rules/{rule_id}/recipients/{id}` | Consulta um destinatário |
| PUT | `/human-resources/expiration-management/rules/{rule_id}/recipients/{id}` | Altera um destinatário |
| GET | `/human-resources/expiration-management/rules/{rule_id}/occurrences` | Lista as ocorrências da regra |
| POST | `/human-resources/expiration-management/rules/{rule_id}/occurrences/{occurrence_id}/review` | Revisa uma ocorrência |
| POST | `/human-resources/expiration-management/rules/{rule_id}/occurrences/{occurrence_id}/schedule` | Agenda o exame da ocorrência |
| POST | `/human-resources/expiration-management/rules/{rule_id}/occurrences/{occurrence_id}/training-schedule` | Agenda o treinamento da ocorrência (efeito externo) |
| POST | `/human-resources/expiration-management/rules/{rule_id}/occurrences/{occurrence_id}/training-request` | Solicita o treinamento ao Pedagogo (efeito externo) |

O `{id}` (nas rotas de regra) e o `{rule_id}` são o `id` numérico da regra. Nas rotas de destinatário, `{id}`
é o `id` numérico do destinatário. O `{occurrence_id}` é o `id` numérico da ocorrência. Regra de outro
cliente devolve 404.

A ativação da regra (que dispara o envio de avisos por e-mail e WhatsApp) não faz parte desta referência.

## GET /human-resources/expiration-management/rules

Lista as regras do cliente, em ordem alfabética pelo nome.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome e na descrição da regra |
| is_active | `1`: só ativas; `0`: só inativas |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista, direta ou paginada. Campos principais: `id`, `name`, `description`, `is_active`,
`trigger_type_id`, `trigger_type_name`, `days_before_due`, `recurrence_interval_days`, `max_reminders`,
`priority_id`, `priority_name`, `applies_to_trainings`, `applies_to_medical_exams` e as listas `channels` e
`recipients` (cada destinatário com `recipient_type`).

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 3,
      "name": "Regra Exemplo",
      "description": null,
      "is_active": false,
      "trigger_type_name": "Exemplo",
      "days_before_due": 30,
      "priority_name": "Exemplo",
      "applies_to_trainings": true,
      "applies_to_medical_exams": false,
      "channels": [],
      "recipients": []
    }
  ],
  "per_page": 20,
  "total": 1
}
```

Exemplo:

```bash
curl "https://api.kemis.app/human-resources/expiration-management/rules?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

## POST /human-resources/expiration-management/rules

Cadastra uma regra. Toda regra nasce **inativa**; criar não dispara avisos.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| name | **Sim** | Texto (até 255) | Nome da regra |
| trigger_type_id | **Sim** | Número inteiro | `id` do tipo de gatilho. Veja `GET /human-resources/expiration-management/rules-lookups` |
| priority_id | **Sim** | Número inteiro | `id` da prioridade. Veja `rules-lookups` |
| applies_to_trainings | **Sim** | Booleano | A regra vale para treinamentos |
| applies_to_medical_exams | **Sim** | Booleano | A regra vale para exames |
| channels | **Sim** | Lista de números inteiros (mínimo 1) | `id` dos canais de aviso. Veja `rules-lookups` |
| description | Não | Texto | Descrição |
| days_before_due | Não | Número inteiro (0 ou mais) | Dias antes do vencimento para avisar |
| recurrence_interval_days | Não | Número inteiro (1 ou mais) | Intervalo, em dias, entre lembretes |
| max_reminders | Não | Número inteiro (1 ou mais) | Quantidade máxima de lembretes |

**Resposta** (201): a regra criada, com `channels` e `recipients`.

## GET /human-resources/expiration-management/rules/\{id\}

Consulta uma regra do cliente.

**Resposta** (200): a regra, com os mesmos campos da listagem. Regra de outro cliente devolve 404.

## PUT /human-resources/expiration-management/rules/\{id\}

Altera uma regra. Aceita os mesmos campos da criação, todos opcionais. `channels`, quando enviado, substitui a
lista de canais. A situação ativa/inativa não muda por esta chamada.

**Resposta** (200): a regra alterada, com `channels` e `recipients`.

## PATCH /human-resources/expiration-management/rules/\{id\}/inactivate

Inativa a regra. Não recebe corpo.

**Resposta** (200): a regra, com `is_active` falso.

## GET /human-resources/expiration-management/rules/\{rule_id\}/recipients

Lista os destinatários configurados na regra.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| column | Coluna para ordenar: `recipient_type_code`, `recipient_type_name`, `user_name`, `company_name`, `department_name`, `section_name`, `cost_center_name`, `created_at`, `updated_at` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista, direta ou paginada. Campos: `id`, `rule_id`, `recipient_type_id`,
`recipient_type_code`, `recipient_type_name`, `user_id`, `user_name`, `company_id`, `company_name`,
`department_id`, `department_name`, `section_id`, `section_name`, `cost_center_id` e `cost_center_name`.

## POST /human-resources/expiration-management/rules/\{rule_id\}/recipients

Inclui um destinatário na regra. O tipo de destinatário define quais dos outros campos fazem sentido.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| recipient_type_id | **Sim** | Número inteiro | `id` do tipo de destinatário. Veja `rules-lookups` |
| user_id | Não | Número inteiro | `id` do usuário do cliente. Veja `GET /human-resources/expiration-management/users` |
| company_id | Não | Número inteiro | `id` da empresa do cliente. Veja `GET /human-resources/expiration-management/companies` |
| department_id | Não | Número inteiro | `id` do departamento do cliente. Veja `GET /human-resources/expiration-management/departments` |
| section_id | Não | Número inteiro | `id` da seção. Veja `GET /human-resources/expiration-management/departments/{department_id}/sections` |
| cost_center_id | Não | Número inteiro | `id` do centro de custo do cliente. Veja `GET /human-resources/expiration-management/cost-centers` |

**Resposta** (201): o destinatário criado.

## GET /human-resources/expiration-management/rules/\{rule_id\}/recipients/\{id\}

Consulta um destinatário da regra.

**Resposta** (200): o destinatário. Destinatário de outra regra ou de outro cliente devolve 404.

## PUT /human-resources/expiration-management/rules/\{rule_id\}/recipients/\{id\}

Altera um destinatário. Aceita os mesmos campos da inclusão, todos opcionais.

**Resposta** (200): o destinatário alterado. Destinatário de outra regra ou de outro cliente devolve 404.

## GET /human-resources/expiration-management/rules/\{rule_id\}/occurrences

Lista as ocorrências (pendências de vencimento) que a regra já avisou, das que vencem primeiro para as que
vencem depois; sem data de vencimento ficam no fim. A listagem não traz resultado clínico.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Termos separados por espaço; todos precisam aparecer no nome, matrícula ou CPF (com ou sem máscara) do colaborador, no nome do item, na origem ou na situação |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista, direta ou paginada. Campos: `id`, `employee_id`, `employee_name`,
`employee_enroll`, `source_type_id`, `source_type_code`, `source_type_name` (treinamento ou exame),
`source_id`, `item_name`, `due_date`, `status_id`, `status_code`, `status_name`, `severity_id`,
`severity_code`, `severity_name`, `first_detected_at`, `last_detected_at`, `resolved_at` e `resolved_by`.

## POST /human-resources/expiration-management/rules/\{rule_id\}/occurrences/\{occurrence_id\}/review

Reavalia a ocorrência contra a matriz atual do colaborador: se o item foi regularizado, ela passa a
resolvida; se o item não se aplica mais, passa a ignorada; senão continua pendente. Não recebe corpo.

**Resposta** (200): `status` (código da situação depois da revisão) e `changed` (verdadeiro se a situação
mudou).

## POST /human-resources/expiration-management/rules/\{rule_id\}/occurrences/\{occurrence_id\}/schedule

Cria um agendamento de exame no módulo Saúde ocupacional e marca a ocorrência como agendada. Só vale para
ocorrência de exame; outra origem devolve 422.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| employee_id | **Sim** | Número inteiro | `id` do colaborador do cliente. Envie o `employee_id` da ocorrência: a API não confere |
| type_id | **Sim** | Número inteiro | `id` do tipo de exame (admissional, periódico...). Veja `.../schedule/types` |
| examinations | **Sim** | Texto | `uuid` dos exames, separados por vírgula. Sem ele a chamada falha |
| customer_vendor_id | Não | Número inteiro | `id` da clínica (fornecedor do cliente). Veja `.../schedule/vendors` |
| date | Só com `customer_vendor_id` | Data | Data do agendamento |
| status_id | Não | Número inteiro | `id` da situação do agendamento. Veja `.../schedule/status` |

**Resposta** (201): o agendamento criado, com o `uuid`.

## POST /human-resources/expiration-management/rules/\{rule_id\}/occurrences/\{occurrence_id\}/training-schedule

:::caution Efeito externo
Cria um treinamento no módulo Gestão de treinamentos. Com isso valem os efeitos da criação de treinamento:
matrícula automática na Kognes e, ao concluir, envio do certificado para assinatura quando o cliente tem
esse envio automático ligado. Pelo MCP, esta escrita pede confirmação em duas etapas.
:::

Cria o treinamento para o colaborador da ocorrência e marca a ocorrência como agendada. Só vale para
ocorrência de treinamento; outra origem devolve 422. O colaborador vem da ocorrência, não do corpo.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| course_id | **Sim** | Número inteiro | `id` do curso do cliente. Veja `.../training-schedule/courses` |
| start_date | **Sim** | Data | Início |
| workload | **Sim** | Número | Carga horária |
| end_date | Só com `status_id` 2 | Data | Término; igual ou depois do início |
| validity | Não | Número | Validade, em meses |
| amount | Não | Número | Valor |
| status_id | Não | Número inteiro | `id` da situação do treinamento. Veja `.../training-schedule/status` |
| complementary_status | Não | Texto (até 255) | Situação complementar |
| customer_vendor_id | Não | Número inteiro | `id` do fornecedor do cliente. Veja `.../training-schedule/vendors` |

**Resposta** (201): o treinamento criado.

## POST /human-resources/expiration-management/rules/\{rule_id\}/occurrences/\{occurrence_id\}/training-request

:::caution Efeito externo
Cria uma solicitação de treinamento e a envia ao Pedagogo (o parceiro escolhido). Se o envio falhar, a
solicitação fica gravada para reenvio no módulo de solicitações. Pelo MCP, esta escrita pede confirmação em
duas etapas.
:::

Cria a solicitação para o colaborador da ocorrência e marca a ocorrência como "treinamento solicitado". Só
vale para ocorrência de treinamento; outra origem devolve 422.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| client_pedagogo_uuid | **Sim** | Texto | `uuid` da empresa parceira no Pedagogo. Veja `.../training-request/pedagogo-clients` |
| course_id | **Sim** | Número inteiro | `id` do curso do cliente. Veja `.../training-request/courses` |
| modality | Não | Texto | `in_company`, `online` ou `hybrid` |
| preferred_start_date, preferred_end_date | Não | Data | Período desejado |
| notes | Não | Texto | Observações |

**Resposta** (201): lista com as solicitações criadas.

## Listas de apoio

Os caminhos com `...` começam em `/human-resources/expiration-management/rules/{rule_id}/occurrences/{occurrence_id}`.

| Caminho | Para o campo |
| --- | --- |
| `GET /human-resources/expiration-management/rules-lookups` | Devolve `trigger_types`, `priorities`, `channels` e `recipient_types` (tabelas de domínio da regra) |
| `GET /human-resources/expiration-management/users` | `user_id` do destinatário |
| `GET /human-resources/expiration-management/companies` | `company_id` do destinatário |
| `GET /human-resources/expiration-management/departments` | `department_id` do destinatário |
| `GET /human-resources/expiration-management/departments/{department_id}/sections` | `section_id` do destinatário |
| `GET /human-resources/expiration-management/cost-centers` | `cost_center_id` do destinatário |
| `GET .../schedule/types` | `type_id` do agendamento de exame |
| `GET .../schedule/vendors` | `customer_vendor_id` do agendamento de exame |
| `GET .../schedule/status` | `status_id` do agendamento de exame |
| `GET .../training-schedule/courses` | `course_id` do treinamento |
| `GET .../training-schedule/status` | `status_id` do treinamento |
| `GET .../training-schedule/vendors` | `customer_vendor_id` do treinamento |
| `GET .../training-request/pedagogo-clients` | `client_pedagogo_uuid` da solicitação |
| `GET .../training-request/courses` | `course_id` da solicitação |

Exclusões, ativação de regra e ações em massa desta tela não fazem parte desta referência.
