---
title: Mobilizações
slug: /human-resources/workforce-mobilizations
sidebar_position: 9
---

# Mobilizações

Uma mobilização acompanha a liberação de um colaborador para trabalhar em um contrato: os treinamentos, os
exames e os arquivos que o contrato exige, as remessas (envios) desses itens ao cliente do contrato e a
resposta dele a cada item. Corresponde à tela **Mobilizações** do módulo Recursos Humanos.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/human-resources/workforce-mobilizations` | Lista as mobilizações |
| POST | `/human-resources/workforce-mobilizations` | Cadastra uma mobilização |
| GET | `/human-resources/workforce-mobilizations/{uuid}` | Consulta uma mobilização |
| PUT | `/human-resources/workforce-mobilizations/{uuid}` | Altera uma mobilização |
| PATCH | `/human-resources/workforce-mobilizations/{uuid}/change-status` | Rejeita, cancela ou suspende a mobilização |
| GET | `/human-resources/workforce-mobilizations/{workforce_mobilization_uuid}/logs` | Lista o histórico |
| GET | `/human-resources/workforce-mobilizations/{workforce_mobilization_uuid}/files` | Lista os arquivos da mobilização |
| GET | `/human-resources/workforce-mobilizations/{workforce_mobilization_uuid}/trainings` | Lista os treinamentos da mobilização |
| GET | `/human-resources/workforce-mobilizations/{workforce_mobilization_uuid}/medical-examinations` | Lista os exames da mobilização |
| GET | `/human-resources/workforce-mobilizations/{workforce_mobilization_uuid}/shipments` | Lista as remessas |
| POST | `/human-resources/workforce-mobilizations/{workforce_mobilization_uuid}/shipments` | Cria uma remessa |
| PUT | `/human-resources/workforce-mobilizations/{workforce_mobilization_uuid}/shipments/{uuid}/cancel` | Cancela uma remessa |
| PUT | `/human-resources/workforce-mobilizations/{workforce_mobilization_uuid}/shipments/{uuid}/items/{id}/respond` | Registra a resposta do cliente a um item da remessa |
| GET | `/human-resources/workforce-mobilizations/employees` | Lista de apoio: colaboradores |
| GET | `/human-resources/workforce-mobilizations/contracts` | Lista de apoio: contratos |
| GET | `/human-resources/workforce-mobilizations/statuses` | Lista de apoio: situações da mobilização |
| GET | `/human-resources/workforce-mobilizations/shipment-rejection-reasons` | Lista de apoio: motivos de reprovação |

O `{uuid}` (nas rotas da mobilização) e o `{workforce_mobilization_uuid}` são o `uuid` da mobilização. Nas
rotas de remessa, `{uuid}` é o `uuid` da remessa e `{id}`, o `id` numérico do item da remessa. Mobilização de
outro cliente, ou remessa e item que não sejam dela, devolvem 404.

## GET /human-resources/workforce-mobilizations

Lista as mobilizações do cliente.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome, CPF, matrícula, passaporte e e-mail do colaborador, na categoria funcional e no contrato |
| role_id | `id` da categoria funcional |
| contract_id | `id` do contrato |
| status_id | `id` da situação da mobilização |
| column | Coluna para ordenar: `employee_name`, `employee_enroll`, `role_name`, `contract_name`, `customer_contract_name`, `customer_contract_company_name`, `status_name`, `registration_number`, `observation`, `has_pending_resend`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista, direta ou paginada. Campos principais: `id`, `uuid`, `employee_id`,
`employee_name`, `employee_enroll`, `role_id`, `role_name`, `contract_id`, `contract_name`,
`customer_contract_name`, `registration_number`, `observation`, `status_id`, `status_name` e
`has_pending_resend` (1 quando algum item precisa ser reenviado).

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 18,
      "uuid": "3f1c0b6e-8a2d-4c57-9b1e-2d7a5f0e6a11",
      "employee_id": 5012,
      "employee_name": "Colaborador Exemplo",
      "employee_enroll": "00042",
      "role_name": "Função Exemplo",
      "contract_id": 210,
      "contract_name": "Contrato Exemplo",
      "customer_contract_name": "Cliente Exemplo",
      "status_id": 2,
      "status_name": "Exemplo de situação",
      "has_pending_resend": 0
    }
  ],
  "per_page": 20,
  "total": 1
}
```

Exemplo:

```bash
curl "https://api.kemis.app/human-resources/workforce-mobilizations?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

## POST /human-resources/workforce-mobilizations

Cadastra uma mobilização do colaborador para o contrato. A categoria funcional vem do cadastro do
colaborador. Ao criar, o sistema:

- vincula o colaborador ao contrato, se ainda não estiver vinculado;
- inclui na mobilização os treinamentos e os exames que a categoria funcional exige para o contrato e os
  arquivos do colaborador;
- calcula a situação da mobilização.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| employee_id | **Sim** | Número inteiro | `id` do colaborador do cliente. Veja `GET /human-resources/workforce-mobilizations/employees` |
| contract_id | **Sim** | Número inteiro | `id` do contrato do cliente. Veja `GET /human-resources/workforce-mobilizations/contracts` |
| registration_number | Não | Texto | Número de registro do colaborador no contrato |
| observation | Não | Texto | Observação |

**Resposta** (201): a mobilização criada, com o `uuid` e a situação calculada.

## GET /human-resources/workforce-mobilizations/\{uuid\}

Consulta uma mobilização do cliente.

**Resposta** (200): a mobilização, com os objetos `employee`, `role`, `contract` (com `customer`) e `status`
e o resumo `progress_summary` com o andamento das remessas.

## PUT /human-resources/workforce-mobilizations/\{uuid\}

Altera uma mobilização. Se `registration_number` mudar, o número de registro também é atualizado no vínculo
do colaborador com o contrato.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| employee_id | Não | Número inteiro | `id` do colaborador do cliente |
| contract_id | Não | Número inteiro | `id` do contrato do cliente |
| registration_number | Não | Texto | Número de registro do colaborador no contrato |
| observation | Não | Texto | Observação |
| status_id | Não | Número inteiro | `id` da situação. Veja `GET /human-resources/workforce-mobilizations/statuses` |

**Resposta** (200): a mobilização, como na consulta.

## PATCH /human-resources/workforce-mobilizations/\{uuid\}/change-status

Muda a situação para uma das situações manuais: `Rejected`, `Cancelled` ou `Suspended`. As demais situações
são calculadas pelo sistema. Mobilização já rejeitada ou cancelada não muda mais.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| status_id | **Sim**, ou `status` | Número inteiro | `id` da situação de destino |
| status | **Sim**, ou `status_id` | Texto | Nome da situação de destino: `Rejected`, `Cancelled` ou `Suspended` |

**Resposta** (200): `{"message": "Workforce Mobilization status updated successfully."}`. Mobilização já
rejeitada ou cancelada devolve 400; situação ausente ou fora das manuais devolve 422.

## GET /human-resources/workforce-mobilizations/\{workforce_mobilization_uuid\}/logs

Lista o histórico da mobilização, em ordem de criação. Inclui os registros automáticos de remessa
(criação, item respondido, cancelamento).

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| column | Coluna para ordenar: `created_at`, `comments`, `category_code`, `category_name`, `shipment_uuid`, `user_create_name` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista, direta ou paginada. Campos: `id`, `comments`, `category_id`, `category_code`,
`category_name`, `workforce_mobilization_shipment_id`, `shipment_uuid`, `created_at` e `user_create_name`.

## GET /human-resources/workforce-mobilizations/\{workforce_mobilization_uuid\}/files

Lista os arquivos do colaborador incluídos na mobilização. Pelo MCP, arquivo ligado a exame (ASO) aparece só
como existente, sem resultado clínico, e não pode ser baixado.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| column | Coluna para ordenar, por exemplo `file_type`, `description`, `expiration_date`, `obsolete`, `needs_resend`, `in_open_shipment`, `last_shipment_date`, `last_shipment_status`, `created_at` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista, direta ou paginada. Campos principais: `id` (o item da mobilização, usado nas
remessas), `employees_file_id`, `file_type_id`, `file_type`, `description`, `expiration_date`, `obsolete`,
`upload_id`, `comments`, `needs_resend`, `needs_resend_reason`, `in_open_shipment`, `last_shipment_date`,
`last_shipment_status` e `last_shipment_status_name`.

## GET /human-resources/workforce-mobilizations/\{workforce_mobilization_uuid\}/trainings

Lista os treinamentos exigidos na mobilização, com a situação na matriz de treinamentos do colaborador.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| column | Coluna para ordenar, por exemplo `course_name`, `completion_date`, `validity`, `expiration_date`, `days_to_expiration`, `needs_resend`, `in_open_shipment`, `last_shipment_date`, `last_shipment_status`, `created_at` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista, direta ou paginada. Campos principais: `id` (o item da mobilização, usado nas
remessas), `course_id`, `course_name`, `course_workload`, `employee_training_matrix_id`, `completion_date`,
`validity`, `expiration_date`, `days_to_expiration`, `comments`, `needs_resend`, `in_open_shipment`,
`last_shipment_date`, `last_shipment_status` e `last_shipment_status_name`.

## GET /human-resources/workforce-mobilizations/\{workforce_mobilization_uuid\}/medical-examinations

Lista os exames exigidos na mobilização, com a data de realização e o vencimento da matriz de exames do
colaborador. A listagem não traz resultado clínico (apto/inapto, observações).

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| column | Coluna para ordenar, por exemplo `medical_examination_name`, `completion_date`, `validity`, `expiration_date`, `days_to_expiration`, `not_applicable`, `needs_resend`, `in_open_shipment`, `last_shipment_date`, `created_at` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista, direta ou paginada. Campos principais: `id` (o item da mobilização, usado nas
remessas), `medical_examination_id`, `medical_examination_name`, `medical_examination_uuid`,
`completion_date`, `validity`, `expiration_date`, `days_to_expiration`, `not_applicable`, `comments`,
`needs_resend`, `in_open_shipment`, `last_shipment_date`, `last_shipment_status` e
`last_shipment_status_name`.

## GET /human-resources/workforce-mobilizations/\{workforce_mobilization_uuid\}/shipments

Lista as remessas da mobilização, da mais recente para a mais antiga.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista, direta ou paginada. Campos: `id`, `uuid`, `shipment_date`, `comments`,
`status_id`, `status_name`, `progress`, o objeto `status` (com o código `slug`: `open`, `approved`,
`rejected`, `partially_resolved` ou `cancelled`) e os itens (`items`, cada um com `id`, o item da
mobilização e o objeto `status`).

## POST /human-resources/workforce-mobilizations/\{workforce_mobilization_uuid\}/shipments

:::caution Efeito externo
No código atual, criar a remessa só grava a remessa, os itens e um registro no histórico, e recalcula a
situação da mobilização; não foi encontrado envio de e-mail ou outra notificação. A especificação mantém a
escrita como W* até a confirmação na implementação: se passar a notificar alguém, o MCP pedirá confirmação
em duas etapas.
:::

Cria uma remessa aberta com itens da mobilização. Cada item começa aguardando resposta e deixa de estar
marcado para reenvio. Um item que já está em outra remessa aberta não pode entrar.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| shipment_date | **Sim** | Data | Data do envio |
| comments | Não | Texto | Comentário da remessa |
| items | **Sim** | Lista (mínimo 1) | Itens da remessa |
| items[].type | **Sim** | Texto | `training`, `medical_examination` ou `file` |
| items[].mobilization_item_id | **Sim** | Número inteiro | `id` do item da mobilização, como vem das listagens de treinamentos, exames ou arquivos **desta** mobilização |

**Resposta** (201): a remessa criada, com `uuid`, `status` e `items`.

## PUT /human-resources/workforce-mobilizations/\{workforce_mobilization_uuid\}/shipments/\{uuid\}/cancel

:::caution Efeito externo
No código atual, cancelar só muda a situação da remessa, grava o histórico e recalcula a mobilização; não
foi encontrada notificação. A especificação mantém a escrita como W* até a confirmação na implementação.
:::

Cancela a remessa. Não recebe corpo.

**Resposta** (200): a remessa, com `status` e `items`.

## PUT /human-resources/workforce-mobilizations/\{workforce_mobilization_uuid\}/shipments/\{uuid\}/items/\{id\}/respond

:::caution Efeito externo
No código atual, registrar a resposta só grava a resposta do item, recalcula a situação da remessa e da
mobilização e grava o histórico; não foi encontrada notificação. A especificação mantém a escrita como W*
até a confirmação na implementação.
:::

Registra a resposta do cliente do contrato a um item da remessa. A remessa passa a aprovada quando todos os
itens são aprovados, a reprovada quando todos são reprovados e a parcialmente resolvida quando há das duas
respostas.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| status_code | **Sim** | Texto | `approved` ou `rejected` |
| rejection_reason_id | Só se `rejected` | Número inteiro | `id` do motivo de reprovação. Veja `GET /human-resources/workforce-mobilizations/shipment-rejection-reasons` |
| rejection_comment | Não | Texto | Comentário da reprovação. Ignorado quando `approved` |

**Resposta** (200): o item da remessa respondido.

## Listas de apoio

### GET /human-resources/workforce-mobilizations/employees

Colaboradores do cliente, para `employee_id`. Mesmos parâmetros de `GET /human-resources/employees`,
descritos em [Colaboradores](./employees.md).

### GET /human-resources/workforce-mobilizations/contracts

Contratos do cliente, para `contract_id`. Aceita `search` (nome do contrato ou do cliente do contrato),
`per_page` e `page`. Campos principais: `id`, `contract`, `customer_name`.

### GET /human-resources/workforce-mobilizations/statuses

Situações da mobilização, para `status_id`.

### GET /human-resources/workforce-mobilizations/shipment-rejection-reasons

Motivos de reprovação de item de remessa, para `rejection_reason_id`.

Exclusões, envio de arquivos, inclusão manual de itens na mobilização e ações em massa desta tela não fazem
parte desta referência.
