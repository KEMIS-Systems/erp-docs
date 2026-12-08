---
title: Categorias de arquivos
slug: /human-resources/file-types
sidebar_position: 2
---

# Categorias de arquivos

As categorias (tipos) dos arquivos guardados no cadastro do colaborador, por exemplo RG, CNH ou contrato
de trabalho. Corresponde à tela **Categorias de arquivos** do módulo Recursos Humanos. Cada categoria pode
ser exigida de uma ou mais categorias funcionais.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/human-resources/file-types` | Lista as categorias de arquivos |
| POST | `/human-resources/file-types` | Cadastra uma categoria |
| GET | `/human-resources/file-types/{id}` | Consulta uma categoria |
| PUT | `/human-resources/file-types/{id}` | Altera uma categoria |
| GET | `/human-resources/file-types/{file_type_id}/roles` | Lista as categorias funcionais que exigem a categoria |
| POST | `/human-resources/file-types/{file_type_id}/roles` | Vincula categorias funcionais à categoria |
| GET | `/human-resources/file-types/roles` | Lista de apoio: categorias funcionais |
| GET | `/human-resources/file-types/contracts` | Lista de apoio: contratos |

O `{id}` e o `{file_type_id}` são o `id` numérico da categoria de arquivo.

## GET /human-resources/file-types

Lista as categorias de arquivos do cliente, em ordem alfabética pelo nome, salvo se `column` for informado.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome da categoria |
| file_type | Trecho do nome da categoria |
| role_id | `id` de uma categoria funcional: devolve só as categorias que ainda **não** estão vinculadas a ela |
| column | Coluna para ordenar: `file_type`, `default`, `sole`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de categorias, direta ou paginada. Campos principais: `id`, `file_type`,
`default`, `sole`, `user_create_name` e `user_update_name`.

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 12,
      "file_type": "Exemplo de categoria",
      "default": 0,
      "sole": 0,
      "user_create_name": "Usuário Exemplo",
      "user_update_name": null
    }
  ],
  "per_page": 20,
  "total": 1
}
```

Exemplo:

```bash
curl "https://api.kemis.app/human-resources/file-types?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

## POST /human-resources/file-types

Cadastra uma categoria de arquivo. O sistema registra o usuário que criou o cadastro.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| file_type | **Sim** | Texto (até 100 caracteres) | Nome da categoria |
| default | Não | Booleano | Marca a categoria como padrão |
| sole | Não | Booleano | Indicador `sole` da categoria (padrão `false`) |

**Resposta** (201): a categoria criada, com o `id`.

## GET /human-resources/file-types/\{id\}

Consulta uma categoria de arquivo do cliente.

**Resposta** (200): a categoria, com `id`, `file_type`, `default` e `sole`. Categoria de outro cliente ou
inexistente devolve 404.

## PUT /human-resources/file-types/\{id\}

Altera uma categoria de arquivo. Aceita os mesmos campos da criação; `file_type` continua obrigatório.

**Resposta** (200): a categoria alterada.

## GET /human-resources/file-types/\{file_type_id\}/roles

Lista os vínculos da categoria de arquivo com categorias funcionais (e, quando houver, com um contrato).

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome da categoria de arquivo, da categoria funcional ou do contrato |
| role_id | `id` da categoria funcional |
| contract_id | `id` do contrato |
| column | Coluna para ordenar: `file_type`, `role`, `contract`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de vínculos, direta ou paginada. Campos principais: `id` (do vínculo),
`file_type_id`, `role_id`, `contract_id`, `file_type`, `role`, `contract`, `user_create_name` e
`user_update_name`.

## POST /human-resources/file-types/\{file_type_id\}/roles

Vincula a categoria de arquivo a uma ou mais categorias funcionais. Um vínculo já apagado com a mesma
categoria funcional e o mesmo contrato é restaurado em vez de duplicado. Depois de gravar, o sistema cria
as pendências de arquivo dos colaboradores que passam a precisar da categoria.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| role_id | **Sim** | Lista de números inteiros | `id` das categorias funcionais. Devem ser do cliente. Veja a lista de apoio `GET /human-resources/file-types/roles` |
| contract_id | Não | Número inteiro | `id` do contrato, quando a exigência vale só para um contrato. Veja a lista de apoio `GET /human-resources/file-types/contracts` |

**Resposta** (201): sem conteúdo relevante.

## Listas de apoio

### GET /human-resources/file-types/roles

Categorias funcionais do cliente, para preencher `role_id`. Aceita os mesmos parâmetros e devolve a mesma
resposta de `GET /human-resources/roles`, descritos em [Categorias funcionais](./roles.md). Com
`file_type_id`, devolve só as categorias funcionais que ainda não estão vinculadas a essa categoria de arquivo.

### GET /human-resources/file-types/contracts

Contratos do cliente, para preencher `contract_id`. Aceita `search` (nome do contrato ou do cliente do
contrato), `per_page` e `page`. Campos principais: `id`, `contract`, `customer_name`.

Exclusões, envio de arquivos e ações em massa desta tela não fazem parte desta referência.
