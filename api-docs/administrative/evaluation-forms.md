---
title: Formulários de avaliação
slug: /administrative/evaluation-forms
sidebar_position: 9
---

# Formulários de avaliação

Formulários que os fornecedores respondem pelo portal (questionários de qualificação, por
exemplo), com seções, perguntas, opções com pontuação, aprovadores e o acompanhamento das
respostas. Corresponde à tela **Formulários de avaliação** do módulo Administrativo.

A estrutura (seções, perguntas e opções) só pode ser alterada enquanto o formulário está em
rascunho e ainda não tem resposta iniciada por fornecedor. Fora disso, as escritas de estrutura
respondem 409; para mudar, é preciso uma nova versão do formulário, criada pela tela.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/administrative/evaluation-forms/forms` | Lista os formulários |
| GET | `/administrative/evaluation-forms/forms/{uuid}` | Consulta um formulário com a estrutura |
| GET | `/administrative/evaluation-forms/forms/{form_uuid}/sections` | Lista as seções |
| POST | `/administrative/evaluation-forms/forms/{form_uuid}/sections` | Cadastra uma seção |
| PUT | `/administrative/evaluation-forms/forms/{form_uuid}/sections/{uuid}` | Altera uma seção |
| PATCH | `/administrative/evaluation-forms/forms/{form_uuid}/sections/{uuid}/move` | Move uma seção para cima ou para baixo |
| GET | `/administrative/evaluation-forms/forms/{form_uuid}/questions` | Lista as perguntas |
| POST | `/administrative/evaluation-forms/forms/{form_uuid}/questions` | Cadastra uma pergunta |
| PUT | `/administrative/evaluation-forms/forms/{form_uuid}/questions/{uuid}` | Altera uma pergunta |
| PATCH | `/administrative/evaluation-forms/forms/{form_uuid}/questions/{uuid}/move` | Move uma pergunta para cima ou para baixo |
| GET | `/administrative/evaluation-forms/forms/{form_uuid}/questions/{question_uuid}/options` | Lista as opções de uma pergunta |
| POST | `/administrative/evaluation-forms/forms/{form_uuid}/questions/{question_uuid}/options` | Cadastra uma opção |
| PUT | `/administrative/evaluation-forms/forms/{form_uuid}/questions/{question_uuid}/options/{uuid}` | Altera uma opção |
| PATCH | `/administrative/evaluation-forms/forms/{form_uuid}/questions/{question_uuid}/options/{uuid}/move` | Move uma opção para cima ou para baixo |
| GET | `/administrative/evaluation-forms/forms/{uuid}/approvers` | Lista os aprovadores do formulário |
| POST | `/administrative/evaluation-forms/forms/{uuid}/approvers` | Adiciona um aprovador |
| GET | `/administrative/evaluation-forms/responses` | Lista as respostas dos fornecedores |
| GET | `/administrative/evaluation-forms/responses/{uuid}` | Consulta uma resposta |
| GET | `/administrative/evaluation-forms/responses/{uuid}/approvals` | Escopos de aprovação da resposta |
| POST | `/administrative/evaluation-forms/responses/{uuid}/approvals` | Registra uma decisão de aprovação |
| PATCH | `/administrative/evaluation-forms/responses/{uuid}/rescore` | Recalcula a pontuação de uma resposta |
| GET | `/administrative/evaluation-forms/statuses` | Lista de apoio: status de formulário |
| GET | `/administrative/evaluation-forms/question-types` | Lista de apoio: tipos de pergunta |
| GET | `/administrative/evaluation-forms/approval-scopes` | Lista de apoio: escopos de aprovação |
| GET | `/administrative/evaluation-forms/approval-outcomes` | Lista de apoio: decisões de aprovação |
| GET | `/administrative/evaluation-forms/response-statuses` | Lista de apoio: status de resposta, com contagem |
| GET | `/administrative/evaluation-forms/score-results` | Lista de apoio: resultados de pontuação |
| GET | `/administrative/evaluation-forms/forms/users` | Lista de apoio: usuários (aprovadores) |

Todos os identificadores desta página são `uuid`: `{uuid}` e `{form_uuid}` do formulário,
`{question_uuid}` da pergunta e, nas sub-rotas, `{uuid}` da seção, da pergunta, da opção ou da
resposta. Nos corpos, os campos `*_id` são ids numéricos.

Para autenticação, formato de respostas, paginação e erros, veja
[Autenticação](../authentication.md) e [Convenções](../conventions.md).

## GET /administrative/evaluation-forms/forms

Lista os formulários do cliente, em ordem de título.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no título e na descrição |
| status_id | `id` do status do formulário |
| status_code | Código do status: `draft`, `active` ou `inactive` |
| requires_signature | `1` só formulários que exigem assinatura; `0` só os que não exigem |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de formulários com `id`, `uuid`, `title`, `description`, `version`,
`parent_evaluation_form_id`, `status_id`, `draft_at`, `active_at`, `inactive_at`,
`requires_signature`, `signature_default_file_type_id`, `validity_months`, `scoring_enabled`,
`score_threshold`, `score_threshold_type_id`, `requires_evaluation_form_approval`, os objetos
`status`, `score_threshold_type` e `signature_default_file_type`, e as contagens
`sections_count`, `questions_count` e `responses_count`.

```bash
curl "https://api.kemis.app/administrative/evaluation-forms/forms?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 8,
      "uuid": "3f1c0b6e-8a2d-4c57-9b1e-2d7a5f0e6a11",
      "title": "Formulário Exemplo",
      "version": 1,
      "status": { "id": 2, "code": "active", "name": "Ativo" },
      "requires_signature": false,
      "scoring_enabled": true,
      "score_threshold": "70.00",
      "sections_count": 3,
      "questions_count": 12,
      "responses_count": 5
    }
  ],
  "per_page": 20,
  "total": 1
}
```

## GET /administrative/evaluation-forms/forms/\{uuid\}

Consulta um formulário com toda a estrutura.

**Resposta** (200): o formulário com `sections` (cada uma com `questions` e as `options` de cada
pergunta), `questions` (com `options` e `question_type`), `status`, `score_threshold_type`,
`signature_default_file_type`, `signature_upload` e `signature_template`. Se não for do
cliente atual, 404.

## Seções

### GET /administrative/evaluation-forms/forms/\{form_uuid\}/sections

Lista as seções do formulário, na ordem de exibição.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no título e na descrição |
| requires_approval | `1` só seções que exigem aprovação própria; `0` só as que não exigem |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de seções com `id`, `uuid`, `evaluation_form_id`, `title`,
`description`, `order`, `requires_approval` e `questions`.

### POST /administrative/evaluation-forms/forms/\{form_uuid\}/sections

Cadastra uma seção no fim do formulário.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| title | **Sim** | Texto | Título, até 255 caracteres |
| description | Não | Texto | Descrição |
| requires_approval | Não | Booleano | A seção exige aprovação própria (padrão `false`) |

**Resposta** (201): a seção criada. 409 se o formulário não está em rascunho ou já tem resposta
iniciada.

### PUT /administrative/evaluation-forms/forms/\{form_uuid\}/sections/\{uuid\}

Altera uma seção. Os campos são os do cadastro; envie só os que mudam.

**Resposta** (200): a seção alterada. 409 nas mesmas condições do cadastro.

### PATCH /administrative/evaluation-forms/forms/\{form_uuid\}/sections/\{uuid\}/move

Troca a seção de lugar com a vizinha.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| direction | **Sim** | Texto | `up` ou `down` |

**Resposta** (200): `{"success": true}`. Na primeira ou na última posição, nada muda. 409 nas
mesmas condições do cadastro.

## Perguntas

### GET /administrative/evaluation-forms/forms/\{form_uuid\}/questions

Lista as perguntas do formulário, na ordem das seções e das perguntas.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no enunciado e no texto de ajuda |
| section_uuid | `uuid` da seção |
| question_type_id | `id` do tipo de pergunta |
| column | Coluna para ordenar: `label`, `help_text`, `order`, `required`, `has_comment`, `config`, `created_at`, `updated_at` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de perguntas com `id`, `uuid`, `evaluation_form_id`, `section_id`,
`label`, `help_text`, `question_type_id`, `required`, `has_comment`, `order`, `config` e os
objetos `section`, `question_type` e `options`.

### POST /administrative/evaluation-forms/forms/\{form_uuid\}/questions

Cadastra uma pergunta no fim da seção. As opções podem ir junto.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| section_uuid | **Sim** | Texto | `uuid` da seção do formulário |
| label | **Sim** | Texto | Enunciado, até 255 caracteres |
| question_type_id | **Sim** | Número inteiro | `id` do tipo de pergunta (lista em `GET /administrative/evaluation-forms/question-types`) |
| help_text | Não | Texto | Texto de ajuda |
| required | Não | Booleano | Resposta obrigatória (padrão `false`) |
| has_comment | Não | Booleano | Pede comentário junto da resposta (padrão `false`) |
| config | Não | Objeto | Configurações do tipo de pergunta |
| options | Não | Lista | Opções da pergunta. Cada item: `label` (**obrigatório**, até 255), `value` (padrão: o `label`), `order`, `score` (número, padrão 0), `is_disqualifying` (booleano) e, para alterar uma existente, `uuid` |

**Resposta** (201): a pergunta criada. 409 se o formulário não está em rascunho ou já tem
resposta iniciada.

### PUT /administrative/evaluation-forms/forms/\{form_uuid\}/questions/\{uuid\}

Altera uma pergunta. Os campos são os do cadastro; envie só os que mudam. Com `section_uuid`, a
pergunta muda de seção.

Se `options` for enviado, ele passa a ser a lista completa: opções com `uuid` são alteradas, sem
`uuid` são criadas e **as que ficarem de fora são removidas**. Para mexer em uma opção só, use
os endpoints de opções.

**Resposta** (200): a pergunta alterada. 409 nas mesmas condições do cadastro.

### PATCH /administrative/evaluation-forms/forms/\{form_uuid\}/questions/\{uuid\}/move

Troca a pergunta de lugar com a vizinha, dentro da mesma seção.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| direction | **Sim** | Texto | `up` ou `down` |

**Resposta** (200): `{"success": true}`. 409 nas mesmas condições do cadastro.

## Opções

### GET /administrative/evaluation-forms/forms/\{form_uuid\}/questions/\{question_uuid\}/options

Lista as opções da pergunta, na ordem de exibição.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no texto e no valor da opção |
| is_disqualifying | `1` só opções desclassificatórias; `0` só as demais |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de opções com `id`, `uuid`, `question_id`, `label`, `value`, `order`,
`score`, `is_disqualifying` e `question`.

### POST /administrative/evaluation-forms/forms/\{form_uuid\}/questions/\{question_uuid\}/options

Cadastra uma opção na pergunta.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| label | **Sim** | Texto | Texto da opção, até 255 caracteres |
| value | Não | Texto | Valor gravado na resposta. Padrão: o `label` |
| order | Não | Número inteiro | Posição. Padrão: no fim |
| score | Não | Número | Pontuação da opção (padrão 0) |
| is_disqualifying | Não | Booleano | Escolher esta opção desclassifica o fornecedor (padrão `false`) |

**Resposta** (201): a opção criada. 409 se o formulário não está em rascunho ou já tem resposta
iniciada.

### PUT /administrative/evaluation-forms/forms/\{form_uuid\}/questions/\{question_uuid\}/options/\{uuid\}

Altera uma opção. Os campos são os do cadastro; envie só os que mudam.

**Resposta** (200): a opção alterada. 409 nas mesmas condições do cadastro.

### PATCH /administrative/evaluation-forms/forms/\{form_uuid\}/questions/\{question_uuid\}/options/\{uuid\}/move

Troca a opção de lugar com a vizinha.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| direction | **Sim** | Texto | `up` ou `down` |

**Resposta** (200): `{"success": true}`. 409 nas mesmas condições do cadastro.

## Aprovadores

Quem aprova as respostas do formulário: aprovadores do formulário inteiro ou de uma seção.

### GET /administrative/evaluation-forms/forms/\{uuid\}/approvers

Lista os aprovadores do formulário.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome e no e-mail do usuário, no escopo e no título da seção |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista com `id`, `scope_id`, `scope_name`, `scope_code`
(`evaluation_form` ou `section`), `section_id`, `section_title`, `user_id`, `user_name` e
`user_email`.

### POST /administrative/evaluation-forms/forms/\{uuid\}/approvers

Adiciona um aprovador. Se o mesmo aprovador já existe no mesmo escopo, ele é devolvido sem
duplicar.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| scope_id | **Sim** | Número inteiro | `id` do escopo (lista em `GET /administrative/evaluation-forms/approval-scopes`) |
| user_id | **Sim** | Número inteiro | `id` do usuário aprovador (lista em `GET /administrative/evaluation-forms/forms/users`). Deve ser usuário do cliente |
| section_id | Não | Número inteiro | `id` da seção, quando o escopo é de seção (ignorado no escopo de formulário). Precisa ser do formulário |

**Resposta** (201): o aprovador, com `scope`, `section` e `user`.

## Respostas

### GET /administrative/evaluation-forms/responses

Lista as respostas dos fornecedores, da mais recente para a mais antiga. Inclui pontuação e
resultado.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome do fornecedor e no título do formulário |
| customer_vendor_id | `id` numérico do fornecedor |
| customer_vendor_uuid | `uuid` do fornecedor |
| evaluation_form_id | `id` do formulário |
| form_uuid | `uuid` do formulário |
| status_id | `id` do status da resposta |
| status | Código do status: `pending`, `in_progress`, `awaiting_signature`, `submitted`, `under_review`, `approved`, `approved_with_remarks`, `rejected`, `correction_requested`, `expired` |
| score_result_id | `id` do resultado da pontuação |
| has_signature_file | `1` só respostas com documento de assinatura |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de respostas com `id`, `uuid`, `customer_vendor_id`,
`evaluation_form_id`, `status_id`, `due_date`, `validity_date`, `submitted_at`,
`submitted_contact_name`, `submitted_contact_email`, `score_total`, `score_max`,
`score_result_id`, e os objetos `vendor`, `evaluation_form`, `status`, `score_result` e
`signature_document` (`uuid`, `title`, `status`).

### GET /administrative/evaluation-forms/responses/\{uuid\}

Consulta uma resposta completa.

**Resposta** (200): a resposta com `vendor` (com categoria e classificação), `evaluation_form`
(com seções, perguntas e opções), `status`, `score_result`, `answers` (com a pergunta, as opções
escolhidas e o arquivo enviado), `approvals` (decisão, escopo e seção) e `logs` (histórico de
eventos). Se não for do cliente atual, 404.

### GET /administrative/evaluation-forms/responses/\{uuid\}/approvals

Mostra o que falta aprovar na resposta, para montar a decisão.

**Resposta** (200): objeto com `required` (escopos exigidos), `pending` (escopos em aberto, cada
um com `scope_id`, `section_id`, `scope_name`, `section_title`, `is_section`, `can_approve`
para o usuário atual, `waiting_for_sections` e `allowed_outcomes`) e `approvals` (decisões já
registradas).

### POST /administrative/evaluation-forms/responses/\{uuid\}/approvals

Registra a decisão do usuário atual sobre um escopo da resposta (uma seção ou o formulário
inteiro). O escopo do formulário só pode ser decidido depois das seções. Quando não sobra escopo
pendente, o status final é fechado: reprovado, correção solicitada, aprovado com ressalvas ou
aprovado. "Correção solicitada" reabre a resposta para o fornecedor na hora.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| scope_id | **Sim** | Número inteiro | `id` do escopo, de `pending` em `GET .../approvals` |
| section_id | Não | Número inteiro | `id` da seção, quando o escopo é de seção. Precisa ser do formulário da resposta |
| outcome_id | **Sim** | Número inteiro | `id` da decisão (lista em `GET /administrative/evaluation-forms/approval-outcomes`). Precisa estar em `allowed_outcomes` do escopo |
| comment | Não | Texto | Comentário |

**Resposta** (201): a resposta atualizada, como na consulta. 403 se o usuário não é aprovador
do escopo, 409 se o escopo não está em aberto, não é exigido ou a decisão não é permitida, 404 se
a resposta não for do cliente atual.

### PATCH /administrative/evaluation-forms/responses/\{uuid\}/rescore

Recalcula a pontuação da resposta com a pontuação atual das opções e grava o total e o
resultado. Não tem corpo.

**Resposta** (200): a resposta com a pontuação recalculada (`score_total`, `score_max`,
`score_result_id`). 404 se não for do cliente atual.

## Listas de apoio

Sem `per_page`, devolvem a lista direta. Todas aceitam `search`.

| Caminho | Conteúdo |
| --- | --- |
| `GET /administrative/evaluation-forms/statuses` | Status de formulário (`id`, `code`, `name`): `draft`, `active`, `inactive` |
| `GET /administrative/evaluation-forms/question-types` | Tipos de pergunta (`id`, `code`, `name`): `short_text`, `long_text`, `number`, `date`, `email`, `single_choice`, `multiple_choice`, `yes_no`, `file_upload`, `section_header` |
| `GET /administrative/evaluation-forms/approval-scopes` | Escopos de aprovação (`id`, `code`, `name`): `evaluation_form`, `section` |
| `GET /administrative/evaluation-forms/approval-outcomes` | Decisões (`id`, `code`, `name`): `approved`, `approved_with_remarks`, `rejected`, `correction_requested` |
| `GET /administrative/evaluation-forms/response-statuses` | Status de resposta (`id`, `code`, `name`) com a quantidade de respostas; aceita `form_uuid` para contar só um formulário |
| `GET /administrative/evaluation-forms/score-results` | Resultados de pontuação (`id`, `code`, `name`): `apt`, `not_apt` |
| `GET /administrative/evaluation-forms/forms/users` | Usuários do cliente, para `user_id` do aprovador. Aceita também `name` e `email`; campos principais `id`, `name`, `email` |

Criar, alterar, publicar, despublicar e clonar formulários, as regras de formulário e os
modelos de regra não fazem parte desta referência (envolvem envio de arquivo ou propagam para
todos os fornecedores).

Exclusões, envio de arquivos e ações em massa desta tela não fazem parte desta referência.
