---
title: Central de Fornecedores
slug: /administrative/vendor-hub
sidebar_position: 8
---

# Central de Fornecedores

Visão de todos os arquivos de fornecedores do cliente, para conferir, aprovar ou reprovar o que
os fornecedores enviaram, acompanhar os documentos em assinatura e as respostas dos formulários
de avaliação. Corresponde à tela **Central de Fornecedores** do módulo Administrativo.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/administrative/vendor-hub` | Lista os arquivos de fornecedores |
| GET | `/administrative/vendor-hub/{id}` | Baixa um arquivo |
| POST | `/administrative/vendor-hub/{id}/approve-file` | Aprova um arquivo enviado |
| POST | `/administrative/vendor-hub/{id}/reject-file` | Reprova um arquivo enviado |
| GET | `/administrative/vendor-hub/evaluation-forms/responses` | Lista as respostas de formulários de avaliação |
| GET | `/administrative/vendor-hub/evaluation-forms/responses/{uuid}` | Consulta uma resposta |
| GET | `/administrative/vendor-hub/evaluation-forms/responses/{uuid}/approvals` | Escopos de aprovação da resposta |
| POST | `/administrative/vendor-hub/evaluation-forms/responses/{uuid}/approvals` | Registra uma decisão de aprovação |
| GET | `/administrative/vendor-hub/vendors` | Lista de apoio: fornecedores |
| GET | `/administrative/vendor-hub/file-types` | Lista de apoio: tipos de arquivo |
| GET | `/administrative/vendor-hub/file-statuses` | Lista de apoio: status de arquivo, com contagem |
| GET | `/administrative/vendor-hub/signature-statuses` | Lista de apoio: status de assinatura, com contagem |
| GET | `/administrative/vendor-hub/origins` | Lista de apoio: origens de arquivo |
| GET | `/administrative/vendor-hub/responsibles` | Lista de apoio: usuários responsáveis |
| GET | `/administrative/vendor-hub/evaluation-forms/response-statuses` | Lista de apoio: status de resposta, com contagem |
| GET | `/administrative/vendor-hub/evaluation-forms/approval-outcomes` | Lista de apoio: decisões de aprovação |

O `{id}` é o id numérico do arquivo de fornecedor. O `{uuid}` é o `uuid` da resposta do
formulário.

Para autenticação, formato de respostas, paginação e erros, veja
[Autenticação](../authentication.md) e [Convenções](../conventions.md).

## GET /administrative/vendor-hub

Lista os arquivos de todos os fornecedores do cliente (exigências geradas e arquivos enviados).
Arquivos privados só aparecem para quem tem nível 3 (Avançado) na página.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca na descrição, no tipo de arquivo e no nome, nome fantasia ou documento do fornecedor |
| customer_vendor_name | Trecho do nome, nome fantasia ou documento do fornecedor |
| customer_vendor_id | `id` numérico do fornecedor |
| file_type_id | `id` do tipo de arquivo |
| file_status_id | `id` do status do arquivo |
| origin_id | `id` da origem do arquivo |
| has_signature | `1` só arquivos que viraram documento de assinatura (aba "Documentos em assinatura") |
| signature_status_id | `id` do status do documento de assinatura |
| category_id | `id` da categoria do fornecedor |
| classification_id | `id` da classificação do fornecedor |
| vendor_status_id | `id` do status do fornecedor (também aceito como `supplier_status_id`) |
| representative_id | `id` do usuário responsável pelo fornecedor |
| start_date e end_date | Período do vencimento (`due_date`), `AAAA-MM-DD`. Só com `start_date`, entram também arquivos sem vencimento |
| column | Coluna para ordenar: `description`, `file_type_name`, `due_date`, `reference_date`, `reference_month`, `reference_year`, `sequence`, `requested_at`, `uploaded_at`, `approved_at`, `rejected_at`, `waived_at`, `waived_reason`, `review_comments`, `matrix`, `private`, `is_required_snapshot`, `is_recurring_snapshot`, `digital_signature_status`, `digital_signature_status_id`, `digital_signature_updated_at`, `customer_vendor_name`, `customer_vendor_document`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc`. Sem `column`, a ordem é pelo `id` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de arquivos com `id`, `customer_vendor_id`, `customer_vendor_name`,
`customer_vendor_document`, `file_type_id`, `file_type_name`, `rule_id`, `description`,
`status_id`, `status`, `origin`, `due_date`, `reference_date`, `requested_at`, `uploaded_at`,
`approved_at`, `rejected_at`, `review_comments`, `private`, `upload` (dados do arquivo enviado,
quando houver), os dados da assinatura (`digital_signature_uuid`,
`digital_signature_status_id`, `digital_signature_status`, `digital_signature_updated_at`) e os
nomes de quem criou e alterou.

```bash
curl "https://api.kemis.app/administrative/vendor-hub?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 880,
      "customer_vendor_id": 57,
      "customer_vendor_name": "Fornecedor Exemplo",
      "customer_vendor_document": "00.000.000/0001-00",
      "file_type_id": 4,
      "file_type_name": "Tipo de arquivo Exemplo",
      "description": "Arquivo Exemplo",
      "status_id": 2,
      "status": { "id": 2, "status": "Uploaded" },
      "due_date": "2026-12-31T00:00:00.000000Z",
      "private": false,
      "digital_signature_uuid": null,
      "digital_signature_status": null
    }
  ],
  "per_page": 20,
  "total": 1
}
```

## GET /administrative/vendor-hub/\{id\}

Baixa o arquivo. Quando o arquivo veio de assinatura digital, o download traz o documento do
módulo de assinatura (a versão assinada, quando concluída).

**Resposta** (200): o conteúdo do arquivo para download. 204 se o arquivo ainda não foi enviado,
401 se é privado e o usuário não tem nível 3, 404 se não for encontrado.

## POST /administrative/vendor-hub/\{id\}/approve-file

Aprova um arquivo enviado pelo fornecedor. Só vale para arquivo no status "Uploaded" (enviado). O
sistema grava a data, o histórico de status e recalcula o status do fornecedor.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| review_comments | Não | Texto | Comentário da análise |

**Resposta** (200): o arquivo atualizado. 422 se o status atual não permite aprovar, 401 se o
arquivo é privado e o usuário não tem nível 3, 404 se não for encontrado.

## POST /administrative/vendor-hub/\{id\}/reject-file

Reprova um arquivo enviado pelo fornecedor. Só vale para arquivo no status "Uploaded". O motivo
fica visível para o fornecedor no portal, para ele corrigir o envio.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| review_comments | **Sim** | Texto | Motivo da reprovação |

**Resposta** (200): o arquivo atualizado. 422 se faltar o motivo ou se o status atual não
permite reprovar, 401 se o arquivo é privado e o usuário não tem nível 3, 404 se não for
encontrado.

## Formulários de avaliação

### GET /administrative/vendor-hub/evaluation-forms/responses

Lista as respostas dos fornecedores aos formulários de avaliação, da mais recente para a mais
antiga. Inclui pontuação e resultado.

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
`score_result_id`, e os objetos
`vendor`, `evaluation_form`, `status`, `score_result` e `signature_document` (`uuid`, `title`,
`status`).

### GET /administrative/vendor-hub/evaluation-forms/responses/\{uuid\}

Consulta uma resposta completa.

**Resposta** (200): a resposta com `vendor` (com categoria e classificação), `evaluation_form`
(com seções, perguntas e opções), `status`, `score_result`, `answers` (com a pergunta, as opções
escolhidas e o arquivo enviado), `approvals` (decisão, escopo e seção) e `logs` (histórico de
eventos). Se não for do cliente atual, 404.

### GET /administrative/vendor-hub/evaluation-forms/responses/\{uuid\}/approvals

Mostra o que falta aprovar na resposta, para montar a decisão.

**Resposta** (200): objeto com `required` (escopos exigidos), `pending` (escopos em aberto, cada
um com `scope_id`, `section_id`, `scope_name`, `section_title`, `is_section`, `can_approve`
para o usuário atual, `waiting_for_sections` e `allowed_outcomes`) e `approvals` (decisões já
registradas).

### POST /administrative/vendor-hub/evaluation-forms/responses/\{uuid\}/approvals

Registra a decisão do usuário atual sobre um escopo da resposta (uma seção ou o formulário
inteiro). O escopo do formulário só pode ser decidido depois das seções. Quando não sobra escopo
pendente, o status final da resposta é fechado: reprovado, correção solicitada, aprovado com
ressalvas ou aprovado. "Correção solicitada" reabre a resposta para o fornecedor na hora.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| scope_id | **Sim** | Número inteiro | `id` do escopo (seção ou formulário), de `pending` em `GET .../approvals` |
| section_id | Não | Número inteiro | `id` da seção, quando o escopo é de seção. Precisa ser do formulário da resposta |
| outcome_id | **Sim** | Número inteiro | `id` da decisão (lista em `GET /administrative/vendor-hub/evaluation-forms/approval-outcomes`). Precisa estar em `allowed_outcomes` do escopo |
| comment | Não | Texto | Comentário |

**Resposta** (201): a resposta atualizada, como na consulta. 403 se o usuário não é aprovador
do escopo, 409 se o escopo não está em aberto, não é exigido ou a decisão não é permitida, 404 se
a resposta não for do cliente atual.

## Listas de apoio

Sem `per_page`, devolvem a lista direta.

| Caminho | Conteúdo |
| --- | --- |
| `GET /administrative/vendor-hub/vendors` | Fornecedores, para os filtros de fornecedor. Mesmos parâmetros e campos de `GET /administrative/vendors` (veja [Fornecedores](./vendors.md)) |
| `GET /administrative/vendor-hub/file-types` | Tipos de arquivo do cliente (`id`, `type`). Aceita `search` |
| `GET /administrative/vendor-hub/file-statuses` | Status de arquivo (`id`, `status`) com a quantidade de arquivos em cada um. Aceita `search` |
| `GET /administrative/vendor-hub/signature-statuses` | Status de documento de assinatura com a quantidade de documentos de fornecedor em cada um |
| `GET /administrative/vendor-hub/origins` | Origens de arquivo (`id`, `origin`), para `origin_id` |
| `GET /administrative/vendor-hub/responsibles` | Usuários do cliente, para `representative_id`. Aceita `search`, `name` e `email` |
| `GET /administrative/vendor-hub/evaluation-forms/response-statuses` | Status de resposta (`id`, `code`, `name`) com a quantidade de respostas; aceita `form_uuid` para contar só um formulário |
| `GET /administrative/vendor-hub/evaluation-forms/approval-outcomes` | Decisões de aprovação (`id`, `code`, `name`): `approved`, `approved_with_remarks`, `rejected`, `correction_requested` |

Exclusões, envio de arquivos e ações em massa desta tela não fazem parte desta referência.
