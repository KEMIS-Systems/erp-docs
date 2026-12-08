---
title: Matriz de arquivos
slug: /human-resources/file-matrices
sidebar_position: 6
---

# Matriz de arquivos

As matrizes de arquivos definem, para um contrato (ou para o cliente em geral), quais categorias de arquivos
cada categoria funcional precisa ter. Corresponde à tela **Matriz de arquivos** do módulo Recursos Humanos.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/human-resources/file-matrices` | Lista as matrizes |
| POST | `/human-resources/file-matrices` | Cadastra uma matriz |
| GET | `/human-resources/file-matrices/{uuid}` | Consulta uma matriz |
| PUT | `/human-resources/file-matrices/{uuid}` | Altera uma matriz |
| GET | `/human-resources/file-matrices/{matrix_uuid}/matrix` | Consulta a grade categoria funcional x categoria de arquivo |
| POST | `/human-resources/file-matrices/{matrix_uuid}/matrix` | Marca uma categoria de arquivo para categorias funcionais |
| GET | `/human-resources/file-matrices/{matrix_uuid}/employees` | Lista os arquivos dos colaboradores ativos do contrato da matriz |
| GET | `/human-resources/file-matrices/contracts` | Lista de apoio: contratos |
| GET | `/human-resources/file-matrices/file-types` | Lista de apoio: categorias de arquivos |
| GET | `/human-resources/file-matrices/roles` | Lista de apoio: categorias funcionais |

O `{uuid}` e o `{matrix_uuid}` são o `uuid` da matriz.

## GET /human-resources/file-matrices

Lista as matrizes de arquivos do cliente.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no título da matriz e no contrato |
| contract_id | `id` do contrato |
| company_id | `id` da empresa |
| column | Coluna para ordenar: `title`, `revision`, `revision_date`, `contract_number`, `contract_customer`, `work_place_name`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista, direta ou paginada. Campos principais: `id`, `uuid`, `title`, `company_id`,
`contract_id`, `contract_number`, `contract_customer`, `work_place_id`, `work_place_name`, `revision` e
`revision_date`.

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 4,
      "uuid": "3f1c0b6e-8a2d-4c57-9b1e-2d7a5f0e6a11",
      "title": "Matriz Exemplo",
      "contract_id": 210,
      "contract_number": "Contrato Exemplo",
      "contract_customer": "Cliente Exemplo",
      "revision": "01",
      "revision_date": "2026-11-30"
    }
  ],
  "per_page": 20,
  "total": 1
}
```

Exemplo:

```bash
curl "https://api.kemis.app/human-resources/file-matrices?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

## POST /human-resources/file-matrices

Cadastra uma matriz. Sem `contract_id`, a matriz é a geral do cliente: se ela já existir, a chamada devolve
a existente sem alterar nada.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| title | **Sim** | Texto | Título da matriz |
| contract_id | Não | Número inteiro | `id` do contrato do cliente. Veja `GET /human-resources/file-matrices/contracts` |
| company_id | Não | Número inteiro | `id` da empresa do cliente |
| work_place_id | Não | Número inteiro | `id` do posto de trabalho do contrato |
| revision | Não | Texto | Revisão |
| revision_date | Não | Data | Data da revisão |

**Resposta** (201): a matriz criada (ou a geral já existente), com o `uuid`.

## GET /human-resources/file-matrices/\{uuid\}

Consulta uma matriz do cliente.

**Resposta** (200): a matriz, com o objeto `contract` (e o `customer` do contrato).

## PUT /human-resources/file-matrices/\{uuid\}

Altera uma matriz. Aceita os mesmos campos da criação, todos opcionais. Uma matriz geral (sem contrato) não
pode receber contrato: se `contract_id` for enviado para ela, a chamada devolve a matriz sem alterar nada.

**Resposta** (200): a matriz.

## GET /human-resources/file-matrices/\{matrix_uuid\}/matrix

Monta a grade da matriz para o contrato dela: as categorias de arquivos e as categorias funcionais
vinculadas, e totais de situação dos arquivos dos colaboradores.

**Resposta** (200): objeto com:

- `file_types`: colunas da grade (`id`, `file_type`), em ordem alfabética.
- `roles`: linhas da grade (`id`, `role` e `file_types`). Em `file_types`, cada posição corresponde à coluna
  de mesmo índice e traz o `id` do vínculo, ou `null` quando a categoria funcional não exige a categoria de
  arquivo.
- `totals`: listas com uma posição por coluna, com as chaves `employees`, `In Day`, `Overdue`,
  `Due in 30 days`, `Due in 60 days` e `Due in 90 days` (quantidades de arquivos por faixa de vencimento).

## POST /human-resources/file-matrices/\{matrix_uuid\}/matrix

Marca uma categoria de arquivo como exigida para uma ou mais categorias funcionais, no contrato da matriz.
Um vínculo já apagado é restaurado. Depois de gravar, o sistema cria as pendências de arquivo dos
colaboradores que passam a precisar da categoria.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| file_type_id | **Sim** | Número inteiro | `id` da categoria de arquivo do cliente. Veja `GET /human-resources/file-matrices/file-types` |
| role_id | **Sim** | Lista de números inteiros | `id` das categorias funcionais do cliente. Veja `GET /human-resources/file-matrices/roles` |

**Resposta** (201): sem conteúdo relevante.

## GET /human-resources/file-matrices/\{matrix_uuid\}/employees

Lista os arquivos dos colaboradores ativos ligados ao contrato da matriz (contrato principal ou contrato
vinculado ao colaborador). Aceita os mesmos parâmetros e devolve a mesma resposta de
`GET /human-resources/file-manager`, descritos em [Gerenciador de arquivos](./file-manager.md); o contrato e a
situação (ativo) vêm da matriz.

O ASO também pode aparecer aqui (arquivo com `employee_medical_examination_id` preenchido). Pelo MCP, a
listagem mostra só que o arquivo existe, sem resultado clínico.

## Listas de apoio

### GET /human-resources/file-matrices/contracts

Contratos do cliente, para `contract_id`. Aceita `search` (nome do contrato ou do cliente do contrato),
`per_page` e `page`. Campos principais: `id`, `contract`, `customer_name`.

### GET /human-resources/file-matrices/file-types

Categorias de arquivos do cliente, para `file_type_id`. Mesmos parâmetros de `GET /human-resources/file-types`,
descritos em [Categorias de arquivos](./file-types.md).

### GET /human-resources/file-matrices/roles

Categorias funcionais do cliente, para `role_id`. Mesmos parâmetros de `GET /human-resources/roles`,
descritos em [Categorias funcionais](./roles.md).

Exclusões, relatórios em Excel e ações em massa desta tela não fazem parte desta referência.
