---
title: Fornecedores
slug: /administrative/vendors
sidebar_position: 3
---

# Fornecedores

Fornecedores são as empresas e pessoas que prestam serviço ao cliente KEMIS. Corresponde à tela
**Fornecedores** do módulo Administrativo, com as abas Contatos, Arquivos, Regras de arquivo,
Mensagens e Formulários.

Fornecedor e cliente são o **mesmo registro** (`customers_vendors`), marcado com `vendor = true`.
Veja também [Clientes](./customers.md). Várias escritas desta tela geram exigências, e-mails ou
documentos para assinatura: elas estão marcadas como efeito externo.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/administrative/vendors` | Lista os fornecedores |
| GET | `/administrative/vendors/{uuid}` | Consulta um fornecedor |
| POST | `/administrative/vendors` | Cadastra um fornecedor (efeito externo) |
| PUT | `/administrative/vendors/{uuid}` | Altera um fornecedor (efeito externo) |
| PATCH | `/administrative/vendors/{uuid}` | Bloqueia ou desbloqueia um fornecedor |
| GET | `/administrative/vendors/{customer_vendor_uuid}/contacts` | Lista os contatos do fornecedor |
| POST | `/administrative/vendors/{customer_vendor_uuid}/contacts` | Cadastra um contato (efeito externo) |
| PUT | `/administrative/vendors/{customer_vendor_uuid}/contacts/{id}` | Altera um contato (efeito externo) |
| GET | `/administrative/vendors/{customer_vendor_uuid}/files` | Lista os arquivos do fornecedor |
| GET | `/administrative/vendors/{customer_vendor_uuid}/file-rules` | Lista as regras de arquivo do fornecedor |
| POST | `/administrative/vendors/{customer_vendor_uuid}/file-rules` | Cadastra uma regra de arquivo (efeito externo) |
| PUT | `/administrative/vendors/{customer_vendor_uuid}/file-rules/{id}` | Altera uma regra de arquivo (efeito externo) |
| GET | `/administrative/vendors/{customer_vendor_uuid}/messages` | Lista as mensagens enviadas ao fornecedor |
| POST | `/administrative/vendors/{customer_vendor_uuid}/messages` | Envia uma mensagem ao fornecedor (efeito externo) |
| POST | `/administrative/vendors/{customer_vendor_uuid}/evaluation-forms` | Atribui um formulário de avaliação ao fornecedor (efeito externo) |
| GET | `/administrative/vendors/categories` | Lista de apoio: categorias |
| GET | `/administrative/vendors/classifications` | Lista de apoio: classificações |
| GET | `/administrative/vendors/statuses` | Lista de apoio: status de fornecedor |
| GET | `/administrative/vendors/responsibles` | Lista de apoio: usuários responsáveis |
| GET | `/administrative/vendors/cnae-classes` | Lista de apoio: classes CNAE |
| GET | `/administrative/vendors/file-types` | Lista de apoio: tipos de arquivo |
| GET | `/administrative/vendors/evaluation-forms/forms` | Lista de apoio: formulários de avaliação |

`{uuid}` e `{customer_vendor_uuid}` são o `uuid` do fornecedor. O `{id}` de contatos e regras é o
id numérico do contato ou da regra.

Para autenticação, formato de respostas, paginação e erros, veja
[Autenticação](../authentication.md) e [Convenções](../conventions.md).

## GET /administrative/vendors

Lista os registros marcados como fornecedor (`vendor = true`). Sem `per_page`, a resposta é a
lista direta; com `per_page`, é paginada.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca em nome, nome fantasia e documento (CNPJ/CPF) |
| name | Trecho do nome ou do nome fantasia |
| id | `id` numérico do registro |
| category_id | `id` da categoria |
| classification_id | `id` da classificação |
| vendor_status_id | `id` do status de fornecedor (também aceito como `supplier_status_id`) |
| has_supplier | `1` só fornecedores cujo documento tem cadastro no Portal do Fornecedor; `0` só os que não têm |
| representative_id | `id` do usuário responsável |
| column | Coluna para ordenar: `name`, `company_name`, `document`, `email`, `phonenumber`, `url`, `zip_code`, `street`, `number`, `complement`, `neighborhood`, `city`, `state`, `comments`, `customer`, `vendor`, `external_code`, `anual_billing`, `portal_status`, `portal_synced_at`, `status_updated_at`, `global_partner_uuid`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de fornecedores. Campos principais: `id`, `uuid`, `name`,
`company_name`, `document`, `is_foreign`, `email`, `phonenumber`, `url`, endereço (`zip_code`,
`street`, `number`, `complement`, `neighborhood`, `city`, `state`), `comments`, `customer`,
`vendor`, `inactive`, `responsible_id`, `external_code`, `anual_billing`, `category_id`,
`classification_id`, `cnae_class_id`, `status_id`, `status_updated_at`, `portal_status`, os
objetos `category`, `classification`, `cnae_class` e `status`, `has_supplier` e os nomes de quem
criou e alterou (`user_create_name`, `user_update_name`).

```bash
curl "https://api.kemis.app/administrative/vendors?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 57,
      "uuid": "3f1c0b6e-8a2d-4c57-9b1e-2d7a5f0e6a11",
      "name": "Fornecedor Exemplo Ltda",
      "company_name": "Fornecedor Exemplo",
      "document": "00.000.000/0001-00",
      "email": "contato@exemplo.com.br",
      "customer": 0,
      "vendor": 1,
      "inactive": 0,
      "category_id": 3,
      "category": { "id": 3, "category": "Categoria Exemplo" },
      "classification": null,
      "status": { "id": 1, "status": "Status Exemplo" },
      "has_supplier": 1,
      "user_create_name": "Usuário Exemplo"
    }
  ],
  "per_page": 20,
  "total": 1
}
```

## GET /administrative/vendors/\{uuid\}

Consulta um fornecedor pelo `uuid`.

**Resposta** (200): o registro completo, com os mesmos campos da listagem e os objetos
`category`, `classification` e `cnae_class`. Se o `uuid` não for do cliente atual, 404.

## POST /administrative/vendors

:::caution Efeito externo
O cadastro dispara `CustomerVendorProfileChanged`: gera as exigências de arquivo e os
formulários de avaliação que as regras do cliente preveem para a categoria e a classificação
do fornecedor (com e-mail ao fornecedor e a usuários) e pode enviar documento de template para
assinatura (Firmou/PlugSign). Pelo MCP, esta escrita pede confirmação em duas etapas.
:::

Cadastra um fornecedor. O sistema marca `vendor = true`, gera o `uuid` e registra quem criou.
Se o documento já existe no cliente (mesmo apagado), o cadastro existente é restaurado e
alterado em vez de criar outro.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| name | **Sim** | Texto | Nome ou razão social |
| document | **Sim** | Texto | CNPJ ou CPF válido, no formato `00.000.000/0000-00` ou `000.000.000-00`. Com `is_foreign: true`, texto livre de até 50 caracteres |
| is_foreign | Não | Booleano | Indica fornecedor estrangeiro (documento sem validação de CNPJ/CPF) |
| company_name | Não | Texto | Nome fantasia |
| email | Não | Texto | E-mail. É para ele que vão as mensagens e avisos ao fornecedor |
| phonenumber | Não | Texto | Telefone |
| url | Não | Texto | Site |
| zip_code | Não | Texto | CEP |
| street | Não | Texto | Endereço (rua) |
| number | Não | Texto | Número |
| complement | Não | Texto | Complemento |
| neighborhood | Não | Texto | Bairro |
| city | Não | Texto | Cidade |
| state | Não | Texto | Estado |
| comments | Não | Texto | Observações |
| external_code | Não | Texto | Código em sistema externo |
| anual_billing | Não | Número | Faturamento anual |
| responsible_id | Não | Número inteiro | `id` do usuário responsável (lista em `GET /administrative/vendors/responsibles`) |
| category_id | Não | Número inteiro | `id` da categoria (lista em `GET /administrative/vendors/categories`) |
| classification_id | Não | Número inteiro | `id` da classificação (lista em `GET /administrative/vendors/classifications`) |
| cnae_class_id | Não | Número inteiro | `id` da classe CNAE (lista em `GET /administrative/vendors/cnae-classes`) |
| customer | Não | Booleano | Marca o registro também como cliente |

O status do fornecedor (`status_id`) e os campos do portal não são gravados pelo corpo.

**Resposta** (201): o cadastro criado (ou o existente reaproveitado), com o `uuid`.

## PUT /administrative/vendors/\{uuid\}

:::caution Efeito externo
Quando a alteração muda `category_id` ou `classification_id`, o sistema dispara
`CustomerVendorProfileChanged`: gera exigências de arquivo e formulários de avaliação (com
e-mail ao fornecedor e a usuários) e pode enviar documento de template para assinatura. As
demais alterações não disparam o evento. Pelo MCP, esta escrita pede confirmação em duas etapas.
:::

Altera um fornecedor. Todos os campos são opcionais; envie só os que mudam. Os campos e as
validações são os mesmos do cadastro.

**Resposta** (200): o cadastro alterado. Se o `uuid` não for do cliente atual, 404.

## PATCH /administrative/vendors/\{uuid\}

Inverte o bloqueio do fornecedor: se está ativo, passa a inativo (`inactive = 1`), e vice-versa.
Não tem corpo.

**Resposta** (200): `true`.

## Contatos

### GET /administrative/vendors/\{customer_vendor_uuid\}/contacts

Lista os contatos do fornecedor.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome e no documento do contato e no nome fantasia do fornecedor |
| column | Coluna para ordenar: `name`, `email`, `phone_number`, `cell_phone_number`, `department`, `position`, `document`, `birth_date`, `can_sign`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de contatos com `id`, `customer_vendor_id`, `name`, `email`,
`phone_number`, `cell_phone_number`, `department`, `position`, `document`, `birth_date`,
`can_sign`, `user_create_name` e `user_update_name`.

### POST /administrative/vendors/\{customer_vendor_uuid\}/contacts

:::caution Efeito externo
A gravação dispara `CustomerVendorContactChanged`, que reprocessa as regras de template de
assinatura do fornecedor. Um contato novo apto a assinar pode liberar o envio de documento para
assinatura (Firmou/PlugSign). Pelo MCP, esta escrita pede confirmação em duas etapas.
:::

Cadastra um contato no fornecedor. O fornecedor vem da URL.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| name | **Sim** | Texto | Nome do contato |
| email | Não | Texto | E-mail |
| phone_number | Não | Texto | Telefone |
| cell_phone_number | Não | Texto | Celular |
| department | Não | Texto | Departamento |
| position | Não | Texto | Cargo |
| document | Não | Texto | CPF |
| birth_date | Não | Data (`AAAA-MM-DD`) | Data de nascimento |
| can_sign | Não | Booleano | Indica se o contato pode assinar documentos pelo fornecedor |

**Resposta** (201): o contato criado. Se o fornecedor não for encontrado, 404.

### PUT /administrative/vendors/\{customer_vendor_uuid\}/contacts/\{id\}

:::caution Efeito externo
O mesmo do cadastro de contato: a gravação reprocessa as regras de template e pode enviar
documento para assinatura. Pelo MCP, esta escrita pede confirmação em duas etapas.
:::

Altera um contato. Os campos são os do cadastro, todos opcionais. O contato precisa ser do
fornecedor da URL.

**Resposta** (200): o contato alterado. Se não for encontrado, 404.

## Arquivos

### GET /administrative/vendors/\{customer_vendor_uuid\}/files

Lista os arquivos do fornecedor (exigências geradas e arquivos enviados). Arquivos privados só
aparecem para quem tem nível 3 (Avançado) na página.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca na descrição, no tipo de arquivo e no nome ou documento do fornecedor |
| file_type_id | `id` do tipo de arquivo |
| file_status_id | `id` do status do arquivo |
| origin_id | `id` da origem do arquivo |
| has_signature | `1` só arquivos que viraram documento de assinatura |
| signature_status_id | `id` do status do documento de assinatura |
| start_date e end_date | Período do vencimento (`due_date`), `AAAA-MM-DD` |
| column | Coluna para ordenar: `description`, `file_type_name`, `due_date`, `reference_date`, `reference_month`, `reference_year`, `sequence`, `requested_at`, `uploaded_at`, `approved_at`, `rejected_at`, `waived_at`, `waived_reason`, `review_comments`, `matrix`, `private`, `is_required_snapshot`, `is_recurring_snapshot`, `digital_signature_status`, `digital_signature_status_id`, `digital_signature_updated_at`, `customer_vendor_name`, `customer_vendor_document`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc`. Sem `column`, a ordem é pelo `id` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de arquivos com `id`, `file_type_id`, `file_type_name`, `rule_id`,
`description`, `status_id`, `status`, `origin`, `is_required_snapshot`, `is_recurring_snapshot`,
`due_date`, `reference_date`, `requested_at`, `uploaded_at`, `approved_at`, `rejected_at`,
`waived_at`, `review_comments`, `private`, `upload` (dados do arquivo enviado, quando houver),
os dados da assinatura (`digital_signature_uuid`, `digital_signature_status_id`,
`digital_signature_status`, `digital_signature_updated_at`) e os nomes de quem criou e alterou.

## Regras de arquivo

As regras dizem quais tipos de arquivo o fornecedor precisa entregar, se são obrigatórios e
com que recorrência. Regras criadas aqui são manuais (origem "Manual") e não vêm de modelo.

### GET /administrative/vendors/\{customer_vendor_uuid\}/file-rules

Lista as regras de arquivo do fornecedor, em ordem de `id`.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| active | `1` só regras ativas; `0` só inativas |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de regras com `id`, `customer_vendor_id`, `file_type_id`, `required`,
`recurrence_enabled`, `recurrence_type_id`, `due_day`, `starts_at`, `ends_at`, `active`,
`template_id`, `source_id`, `is_customized` e os objetos `file_type`, `template`, `source` e
`recurrence_type`.

### POST /administrative/vendors/\{customer_vendor_uuid\}/file-rules

:::caution Efeito externo
A gravação enfileira `SyncVendorFileRulesJob`, que gera as exigências de arquivo do fornecedor
e envia os e-mails de nova exigência. Pelo MCP, esta escrita pede confirmação em duas etapas.
:::

Cadastra uma regra de arquivo no fornecedor da URL.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| file_type_id | **Sim** | Número inteiro | `id` do tipo de arquivo (lista em `GET /administrative/vendors/file-types`) |
| required | Não | Booleano | Arquivo obrigatório. Se `false`, a recorrência é desligada |
| recurrence_enabled | Não | Booleano | Liga a recorrência (só vale com `required: true`) |
| recurrence_type_id | Não | Número inteiro | `id` do tipo de recorrência |
| due_day | Não | Número inteiro | Dia do vencimento, de 1 a 31 |
| starts_at | Não | Data (`AAAA-MM-DD`) | Início da vigência |
| ends_at | Não | Data (`AAAA-MM-DD`) | Fim da vigência; igual ou posterior a `starts_at` |
| active | Não | Booleano | Regra ativa |

**Resposta** (201): a regra criada. Se o fornecedor não for encontrado, 404.

### PUT /administrative/vendors/\{customer_vendor_uuid\}/file-rules/\{id\}

:::caution Efeito externo
O mesmo do cadastro: a gravação enfileira `SyncVendorFileRulesJob`, que gera exigências e
e-mails. Mudar `required` também atualiza os arquivos em aberto dessa regra. Pelo MCP, esta
escrita pede confirmação em duas etapas.
:::

Altera uma regra de arquivo. Os campos são os do cadastro, todos opcionais. A regra precisa ser
do fornecedor da URL.

**Resposta** (200): a regra alterada. Se não for encontrada, 404.

## Mensagens

### GET /administrative/vendors/\{customer_vendor_uuid\}/messages

Lista as mensagens enviadas ao fornecedor, da mais recente para a mais antiga.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| column | Coluna para ordenar: `title`, `created_at`, `read_at` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de mensagens com `id`, `customer_vendor_id`, `title`, `body`,
`source_type` (`manual` para as enviadas pela tela), `source_id`, `sent_by_user_id`,
`sent_via_email_at`, `sent_via_system_at`, `read_at` e `created_at`.

### POST /administrative/vendors/\{customer_vendor_uuid\}/messages

:::caution Efeito externo
Envia a mensagem ao fornecedor: por e-mail (para o e-mail do cadastro) e/ou pelo Portal do
Fornecedor, conforme `channels`. Pelo MCP, esta escrita pede confirmação em duas etapas.
:::

Envia uma mensagem ao fornecedor da URL e registra o envio.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| title | **Sim** | Texto | Título, até 255 caracteres |
| body | **Sim** | Texto | Texto da mensagem |
| channels | **Sim** | Lista de textos | Canais de envio, ao menos um: `email` e/ou `system` (Portal do Fornecedor) |

Sem e-mail no cadastro, o envio por e-mail é ignorado. O canal `system` só chega ao portal se o
documento do fornecedor tiver cadastro lá.

**Resposta** (201): a mensagem registrada, com `sent_via_email_at` e `sent_via_system_at`
preenchidos conforme os canais que funcionaram.

## Formulários de avaliação

### POST /administrative/vendors/\{customer_vendor_uuid\}/evaluation-forms

:::caution Efeito externo
Gera uma resposta pendente do formulário para o fornecedor e dispara
`VendorEvaluationFormResponseGenerated`, que aciona as regras de template de assinatura do
formulário (envio de documento para assinatura). Pelo MCP, esta escrita pede confirmação em
duas etapas.
:::

Atribui um formulário de avaliação ao fornecedor da URL.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| evaluation_form_id | **Sim** | Número inteiro | `id` do formulário (lista em `GET /administrative/vendors/evaluation-forms/forms`) |
| due_date | Não | Data (`AAAA-MM-DD`) | Prazo para o fornecedor responder |

**Resposta** (201): a resposta gerada, com `uuid`, `status`, `evaluation_form` e `vendor`.
Responde 409 se o formulário não está ativo, se exige assinatura e o fornecedor não tem contato
apto a assinar, ou se o fornecedor já tem uma resposta em aberto para o formulário.

## Listas de apoio

Todas aceitam `search` e `per_page`/`page`. Sem `per_page`, devolvem a lista direta.

### GET /administrative/vendors/categories

Categorias do cliente, em ordem alfabética. `search` busca no nome. Campos: `id`, `category`.
Aceita `column` (`category`, `created_at`, `updated_at`, `user_create_name`, `user_update_name`)
e `order`.

### GET /administrative/vendors/classifications

Classificações do cliente, em ordem alfabética. `search` busca no nome. Campos: `id`,
`classification`. Aceita `column` (`classification`, `created_at`, `updated_at`,
`user_create_name`, `user_update_name`) e `order`.

### GET /administrative/vendors/statuses

Status de fornecedor. `search` busca no nome. Campos: `id`, `status`. Aceita `column` (`status`)
e `order`.

### GET /administrative/vendors/responsibles

Usuários do cliente, para o campo `responsible_id`. `search` busca em nome, e-mail, celular,
grupo de acesso e departamento; `name` e `email` filtram por trecho. Campos principais: `id`,
`name`, `email`, `department_name`, `access_group`. Ordem padrão: nome.

### GET /administrative/vendors/cnae-classes

Classes CNAE, em ordem de descrição. `search` busca na descrição e nos códigos. Campos
principais: `id`, `class_code`, `formatted_code`, `description`.

### GET /administrative/vendors/file-types

Tipos de arquivo do cliente, para o campo `file_type_id` das regras. `search` busca no nome.
Campos principais: `id`, `type`, `description`, `active`, `requires_approval`,
`has_expiration_date`. Mais detalhes em [Configurações](./settings.md).

### GET /administrative/vendors/evaluation-forms/forms

Formulários de avaliação do cliente, para o campo `evaluation_form_id`. Só formulários ativos
podem ser atribuídos. Filtros: `search` (título e descrição), `status_id`, `status_code`
(`draft`, `active` ou `inactive`) e `requires_signature`. Campos principais: `id`, `uuid`,
`title`, `status`, `requires_signature`. Detalhes em
[Formulários de avaliação](./evaluation-forms.md).

Exclusões, envio de arquivos e ações em massa desta tela não fazem parte desta referência.
