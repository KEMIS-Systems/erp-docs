---
title: Clientes
slug: /administrative/customers
sidebar_position: 2
---

# Clientes

Clientes são as empresas e pessoas para quem o cliente KEMIS presta serviço.
Corresponde à tela **Clientes** do módulo Administrativo, com as abas Contatos e Arquivos.

Cliente e fornecedor são o **mesmo registro** (`customers_vendors`): os campos `customer` e
`vendor` dizem em qual das duas telas ele aparece. Um registro pode ser as duas coisas ao
mesmo tempo. Por isso algumas escritas desta página têm efeito externo quando o registro
também é fornecedor (veja os avisos em cada endpoint e a página [Fornecedores](./vendors.md)).

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/administrative/customers` | Lista os clientes |
| GET | `/administrative/customers/{uuid}` | Consulta um cliente |
| POST | `/administrative/customers` | Cadastra um cliente (efeito externo quando o registro também é fornecedor) |
| PUT | `/administrative/customers/{uuid}` | Altera um cliente (efeito externo quando o registro também é fornecedor) |
| PATCH | `/administrative/customers/{uuid}` | Bloqueia ou desbloqueia um cliente |
| GET | `/administrative/customers/{customer_vendor_uuid}/contacts` | Lista os contatos do cliente |
| POST | `/administrative/customers/{customer_vendor_uuid}/contacts` | Cadastra um contato (efeito externo quando o registro também é fornecedor) |
| PUT | `/administrative/customers/{customer_vendor_uuid}/contacts/{id}` | Altera um contato (efeito externo quando o registro também é fornecedor) |
| GET | `/administrative/customers/{customer_vendor_uuid}/files` | Lista os arquivos do cliente |
| GET | `/administrative/customers/{customer_vendor_uuid}/files/{id}` | Baixa um arquivo do cliente |

`{uuid}` e `{customer_vendor_uuid}` são o `uuid` do cliente. O `{id}` de contatos e arquivos é o
id numérico do contato ou do arquivo.

Para autenticação, formato de respostas, paginação e erros, veja
[Autenticação](../authentication.md) e [Convenções](../conventions.md).

## GET /administrative/customers

Lista os registros marcados como cliente (`customer = true`). Sem `per_page`, a resposta é a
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
| has_supplier | `1` só registros cujo documento tem cadastro no Portal do Fornecedor; `0` só os que não têm |
| representative_id | `id` do usuário responsável |
| column | Coluna para ordenar: `name`, `company_name`, `document`, `email`, `phonenumber`, `url`, `zip_code`, `street`, `number`, `complement`, `neighborhood`, `city`, `state`, `comments`, `customer`, `vendor`, `external_code`, `anual_billing`, `portal_status`, `portal_synced_at`, `status_updated_at`, `global_partner_uuid`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de clientes. Campos principais: `id`, `uuid`, `name`, `company_name`,
`document`, `is_foreign`, `email`, `phonenumber`, `url`, endereço (`zip_code`, `street`,
`number`, `complement`, `neighborhood`, `city`, `state`), `comments`, `customer`, `vendor`,
`inactive`, `responsible_id`, `external_code`, `anual_billing`, `category_id`,
`classification_id`, `cnae_class_id`, `status_id`, `portal_status`, os objetos `category`,
`classification`, `cnae_class` e `status`, `has_supplier` e os nomes de quem criou e alterou
(`user_create_name`, `user_update_name`).

```bash
curl "https://api.kemis.app/administrative/customers?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 42,
      "uuid": "3f1c0b6e-8a2d-4c57-9b1e-2d7a5f0e6a11",
      "name": "Cliente Exemplo Ltda",
      "company_name": "Cliente Exemplo",
      "document": "00.000.000/0001-00",
      "email": "contato@exemplo.com.br",
      "city": "Curitiba",
      "state": "PR",
      "customer": 1,
      "vendor": 0,
      "inactive": 0,
      "category": null,
      "classification": null,
      "status": null,
      "has_supplier": 0,
      "user_create_name": "Usuário Exemplo"
    }
  ],
  "per_page": 20,
  "total": 1
}
```

## GET /administrative/customers/\{uuid\}

Consulta um cliente pelo `uuid`.

**Resposta** (200): o registro completo, com os mesmos campos da listagem e os objetos
`category`, `classification` e `cnae_class`. Se o `uuid` não for do cliente atual, 404.

## POST /administrative/customers

:::caution Efeito externo
Só quando o registro também é fornecedor. Se o documento já existe no cliente (mesmo apagado),
o cadastro existente é reaproveitado e alterado; se ele já era fornecedor e a categoria ou a
classificação mudam, o sistema dispara `CustomerVendorProfileChanged`: gera exigências de
arquivo e formulários de avaliação (com e-mail ao fornecedor e a usuários) e pode enviar
documento de template para assinatura. O mesmo vale para um cadastro novo enviado com
`vendor: true`. Pelo MCP, esta escrita pede confirmação em duas etapas nesses casos.
:::

Cadastra um cliente. O sistema marca `customer = true`, gera o `uuid` e registra quem criou.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| name | **Sim** | Texto | Nome ou razão social |
| document | **Sim** | Texto | CNPJ ou CPF válido, no formato `00.000.000/0000-00` ou `000.000.000-00`. Com `is_foreign: true`, texto livre de até 50 caracteres |
| is_foreign | Não | Booleano | Indica cadastro estrangeiro (documento sem validação de CNPJ/CPF) |
| company_name | Não | Texto | Nome fantasia |
| email | Não | Texto | E-mail |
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
| responsible_id | Não | Número inteiro | `id` do usuário responsável. Deve ser usuário do cliente |
| category_id | Não | Número inteiro | `id` da categoria (veja [Configurações](./settings.md)) |
| classification_id | Não | Número inteiro | `id` da classificação (veja [Configurações](./settings.md)) |
| cnae_class_id | Não | Número inteiro | `id` da classe CNAE |
| vendor | Não | Booleano | Marca o registro também como fornecedor. Veja o aviso acima |

**Resposta** (201): o cadastro criado (ou o existente reaproveitado), com o `uuid`.

## PUT /administrative/customers/\{uuid\}

:::caution Efeito externo
Só quando o registro também é fornecedor (`vendor = true`) e a alteração muda `category_id`
ou `classification_id`: o sistema dispara `CustomerVendorProfileChanged`, que gera exigências
de arquivo e formulários de avaliação (com e-mail ao fornecedor e a usuários) e pode enviar
documento de template para assinatura. Pelo MCP, esta escrita pede confirmação em duas etapas
quando o registro também é fornecedor.
:::

Altera um cliente. Todos os campos são opcionais; envie só os que mudam. Os campos e as
validações são os mesmos do cadastro (`document` segue o mesmo formato quando informado).

**Resposta** (200): o cadastro alterado. Se o `uuid` não for do cliente atual, 404.

## PATCH /administrative/customers/\{uuid\}

Inverte o bloqueio do cliente: se está ativo, passa a inativo (`inactive = 1`), e vice-versa.
Não tem corpo.

**Resposta** (200): `true`.

## Contatos

### GET /administrative/customers/\{customer_vendor_uuid\}/contacts

Lista os contatos do cliente.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome e no documento do contato e no nome fantasia do cliente |
| column | Coluna para ordenar: `name`, `email`, `phone_number`, `cell_phone_number`, `department`, `position`, `document`, `birth_date`, `can_sign`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de contatos com `id`, `customer_vendor_id`, `name`, `email`,
`phone_number`, `cell_phone_number`, `department`, `position`, `document`, `birth_date`,
`can_sign`, `user_create_name` e `user_update_name`.

### POST /administrative/customers/\{customer_vendor_uuid\}/contacts

:::caution Efeito externo
Toda gravação de contato dispara `CustomerVendorContactChanged`, que reprocessa as regras de
template de assinatura do registro. Quando o cliente também é fornecedor, isso pode enviar
documento para assinatura (Firmou/PlugSign). Pelo MCP, esta escrita pede confirmação em duas
etapas quando o registro também é fornecedor.
:::

Cadastra um contato no cliente. O cliente vem da URL.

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
| can_sign | Não | Booleano | Indica se o contato pode assinar documentos |

**Resposta** (201): o contato criado. Se o cliente não for encontrado, 404.

### PUT /administrative/customers/\{customer_vendor_uuid\}/contacts/\{id\}

:::caution Efeito externo
O mesmo do cadastro de contato: quando o cliente também é fornecedor, a gravação pode enviar
documento para assinatura. Pelo MCP, esta escrita pede confirmação em duas etapas nesse caso.
:::

Altera um contato. Os campos são os do cadastro, todos opcionais. O contato precisa ser do
cliente da URL.

**Resposta** (200): o contato alterado. Se não for encontrado, 404.

## Arquivos

### GET /administrative/customers/\{customer_vendor_uuid\}/files

Lista os arquivos do cliente. Arquivos privados só aparecem para quem tem nível 3 (Avançado)
na página.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca na descrição, no tipo de arquivo e no nome ou documento do cliente |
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

**Resposta** (200): lista de arquivos com `id`, `file_type_id`, `file_type_name`, `description`,
`status_id`, `status`, `origin`, `due_date`, `reference_date`, `requested_at`, `uploaded_at`,
`approved_at`, `rejected_at`, `review_comments`, `private`, `upload` (dados do arquivo enviado,
quando houver), `customer_vendor_name`, `customer_vendor_document`, os dados da assinatura
(`digital_signature_uuid`, `digital_signature_status_id`, `digital_signature_status`,
`digital_signature_updated_at`) e os nomes de quem criou e alterou.

### GET /administrative/customers/\{customer_vendor_uuid\}/files/\{id\}

Baixa o arquivo. O `{id}` é o id numérico do arquivo, que precisa ser do cliente da URL.
Quando o arquivo veio de assinatura digital, o download traz o documento do módulo de
assinatura (a versão assinada, quando concluída).

**Resposta** (200): o conteúdo do arquivo para download. 204 se o arquivo ainda não foi
enviado, 401 se é privado e o usuário não tem nível 3, 404 se não for encontrado.

Exclusões, envio de arquivos, importação, relatórios e ações em massa desta tela não fazem parte
desta referência.
