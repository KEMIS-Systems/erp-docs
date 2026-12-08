---
title: Configurações
slug: /administrative/settings
sidebar_position: 10
---

# Configurações

Cadastros auxiliares do módulo Administrativo: categorias e classificações de clientes e
fornecedores, tipos de arquivo de clientes e fornecedores e categorias de arquivo de contratos.
Corresponde à tela **Configurações** do módulo Administrativo.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/administrative/settings/categories` | Lista as categorias |
| GET | `/administrative/settings/categories/{id}` | Consulta uma categoria |
| POST | `/administrative/settings/categories` | Cadastra uma categoria |
| PUT | `/administrative/settings/categories/{id}` | Altera uma categoria |
| GET | `/administrative/settings/classifications` | Lista as classificações |
| GET | `/administrative/settings/classifications/{id}` | Consulta uma classificação |
| POST | `/administrative/settings/classifications` | Cadastra uma classificação |
| PUT | `/administrative/settings/classifications/{id}` | Altera uma classificação |
| GET | `/administrative/settings/file-types` | Lista os tipos de arquivo |
| GET | `/administrative/settings/file-types/{id}` | Consulta um tipo de arquivo |
| POST | `/administrative/settings/file-types` | Cadastra um tipo de arquivo |
| PUT | `/administrative/settings/file-types/{id}` | Altera um tipo de arquivo |
| GET | `/administrative/settings/contracts/file-categories` | Lista as categorias de arquivo de contratos |
| POST | `/administrative/settings/contracts/file-categories` | Cadastra uma categoria de arquivo de contratos |
| PUT | `/administrative/settings/contracts/file-categories/{id}` | Altera uma categoria de arquivo de contratos |
| GET | `/administrative/settings/recurrences-types` | Lista de apoio: tipos de recorrência |

O `{id}` é sempre o id numérico do registro.

Para autenticação, formato de respostas, paginação e erros, veja
[Autenticação](../authentication.md) e [Convenções](../conventions.md).

## Categorias

Categorias agrupam clientes e fornecedores (campo `category_id` do cadastro). As regras de
arquivo, de formulário e de template do cliente usam a categoria para decidir o que exigir de
cada fornecedor.

### GET /administrative/settings/categories

Lista as categorias do cliente, em ordem alfabética, salvo se `column` for informado.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome da categoria |
| column | Coluna para ordenar: `category`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de categorias com `id`, `category`, `created_at`, `updated_at`,
`user_create_name` e `user_update_name`.

```bash
curl "https://api.kemis.app/administrative/settings/categories?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 3,
      "category": "Categoria Exemplo",
      "user_create_name": "Usuário Exemplo",
      "user_update_name": null
    }
  ],
  "per_page": 20,
  "total": 1
}
```

### GET /administrative/settings/categories/\{id\}

Consulta uma categoria.

**Resposta** (200): a categoria com `id` e `category`. Se não for do cliente atual, 404.

### POST /administrative/settings/categories

Cadastra uma categoria.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| category | **Sim** | Texto | Nome da categoria |

**Resposta** (201): a categoria criada.

### PUT /administrative/settings/categories/\{id\}

Altera uma categoria. `category` é opcional nesta chamada.

**Resposta** (200): a categoria alterada. Se não for do cliente atual, 404.

## Classificações

Classificações são o segundo critério de agrupamento de clientes e fornecedores (campo
`classification_id` do cadastro), também usado pelas regras do cliente.

### GET /administrative/settings/classifications

Lista as classificações do cliente, em ordem alfabética, salvo se `column` for informado.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome da classificação |
| column | Coluna para ordenar: `classification`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de classificações com `id`, `classification`, `created_at`,
`updated_at`, `user_create_name` e `user_update_name`.

### GET /administrative/settings/classifications/\{id\}

Consulta uma classificação.

**Resposta** (200): a classificação com `id` e `classification`. Se não for do cliente atual, 404.

### POST /administrative/settings/classifications

Cadastra uma classificação. Se já existe uma com o mesmo nome no cliente (mesmo apagada), ela é
restaurada e devolvida em vez de criar outra.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| classification | **Sim** | Texto | Nome da classificação |

**Resposta** (201): a classificação criada ou restaurada.

### PUT /administrative/settings/classifications/\{id\}

Altera uma classificação. `classification` é opcional nesta chamada.

**Resposta** (200): a classificação alterada. Se não for do cliente atual, 404.

## Tipos de arquivo

Tipos de arquivo que clientes e fornecedores entregam (contrato social, certidões etc.), usados
nas regras de arquivo e na Central de Fornecedores.

### GET /administrative/settings/file-types

Lista os tipos de arquivo do cliente, em ordem alfabética, salvo se `column` for informado.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome do tipo |
| column | Coluna para ordenar: `type`, `description`, `default`, `active`, `requires_approval`, `accept_multiple`, `has_expiration_date`, `private_by_default`, `expiration_alert_days`, `created_at`, `updated_at` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de tipos com `id`, `type`, `description`, `default`, `active`,
`requires_approval`, `accept_multiple`, `has_expiration_date`, `private_by_default` e
`expiration_alert_days`.

### GET /administrative/settings/file-types/\{id\}

Consulta um tipo de arquivo.

**Resposta** (200): o tipo com os mesmos campos da listagem. Se não for do cliente atual, 404.

### POST /administrative/settings/file-types

Cadastra um tipo de arquivo.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| type | **Sim** | Texto | Nome do tipo |
| description | Não | Texto | Descrição |
| active | Não | Booleano | Tipo ativo |
| default | Não | Booleano | Tipo padrão |
| requires_approval | Não | Booleano | Arquivos deste tipo precisam ser aprovados na Central de Fornecedores |
| accept_multiple | Não | Booleano | Aceita mais de um arquivo do tipo |
| has_expiration_date | Não | Booleano | O arquivo tem data de validade |
| private_by_default | Não | Booleano | Arquivos deste tipo nascem privados (visíveis só com nível 3) |
| expiration_alert_days | Não | Número inteiro | Dias de antecedência do aviso de vencimento |

**Resposta** (201): o tipo criado.

### PUT /administrative/settings/file-types/\{id\}

Altera um tipo de arquivo. Os campos são os do cadastro, todos opcionais.

**Resposta** (200): o tipo alterado. Se não for do cliente atual, 404.

## Categorias de arquivo de contratos

Categorias para organizar os arquivos dos contratos (campo `group_id` do arquivo, mostrado como
`group_name` em [Contratos](./contracts.md)).

### GET /administrative/settings/contracts/file-categories

Lista as categorias de arquivo de contratos do cliente.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome da categoria |
| column | Coluna para ordenar: `group`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de categorias com `id`, `group`, `created_at`, `updated_at`,
`user_create_name` e `user_update_name`.

Não há rota de consulta individual: use a listagem.

### POST /administrative/settings/contracts/file-categories

Cadastra uma categoria de arquivo de contratos.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| group | **Sim** | Texto | Nome da categoria |

**Resposta** (201): a categoria criada.

### PUT /administrative/settings/contracts/file-categories/\{id\}

Altera uma categoria de arquivo de contratos. `group` é opcional nesta chamada.

**Resposta** (200): a categoria alterada. Se não for do cliente atual, 404.

## Listas de apoio

### GET /administrative/settings/recurrences-types

Tipos de recorrência, para o campo `recurrence_type_id` das regras de arquivo de fornecedor
([Fornecedores](./vendors.md)) e das regras de tarefa de contrato ([Contratos](./contracts.md)).
Aceita `search` (nome e período) e `per_page`/`page`. Campos principais: `id`,
`recurrence_type`, `period`.

Exclusões, envio de arquivos e ações em massa desta tela não fazem parte desta referência.
