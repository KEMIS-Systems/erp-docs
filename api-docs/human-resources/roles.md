---
title: Categorias funcionais
slug: /human-resources/roles
sidebar_position: 3
---

# Categorias funcionais

As categorias funcionais (cargos) dos colaboradores. Corresponde à tela **Categorias funcionais** do módulo
Recursos Humanos. Cada categoria funcional define os cursos, as categorias de arquivos e os exames que
os colaboradores dela precisam ter, e é a base das matrizes de treinamento e de exames.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/human-resources/roles` | Lista as categorias funcionais |
| POST | `/human-resources/roles` | Cadastra uma categoria funcional |
| GET | `/human-resources/roles/{id}` | Consulta uma categoria funcional |
| PUT | `/human-resources/roles/{id}` | Altera uma categoria funcional |
| PATCH | `/human-resources/roles/{id}/fix-matrix` | Recalcula as matrizes da categoria funcional |
| GET | `/human-resources/roles/{role_id}/courses` | Lista os cursos exigidos |
| POST | `/human-resources/roles/{role_id}/courses` | Vincula cursos |
| GET | `/human-resources/roles/{role_id}/file-types` | Lista as categorias de arquivos exigidas |
| POST | `/human-resources/roles/{role_id}/file-types` | Vincula categorias de arquivos |
| GET | `/human-resources/roles/{role_id}/medical-examinations` | Lista os exames exigidos |
| GET | `/human-resources/roles/courses` | Lista de apoio: cursos |
| GET | `/human-resources/roles/file-types` | Lista de apoio: categorias de arquivos |
| GET | `/human-resources/roles/contracts` | Lista de apoio: contratos |

O `{id}` e o `{role_id}` são o `id` numérico da categoria funcional.

## GET /human-resources/roles

Lista as categorias funcionais do cliente, em ordem alfabética pelo nome, salvo se `column` for informado.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome, no código e no campo `bco` |
| role | Trecho do nome |
| code | Trecho do código |
| bco | Trecho do campo `bco` |
| course_id | `id` de um curso: devolve só as categorias funcionais que ainda **não** exigem o curso |
| file_type_id | `id` de uma categoria de arquivo: devolve só as que ainda **não** a exigem |
| medical_examination_id | `id` de um exame: devolve só as que ainda **não** o exigem |
| column | Coluna para ordenar: `role`, `code`, `bco`, `description`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de categorias funcionais, direta ou paginada. Campos principais: `id`, `role`,
`code`, `bco`, `description`, `user_create_name` e `user_update_name`.

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 31,
      "role": "Função Exemplo",
      "code": "FUN-01",
      "bco": null,
      "description": null,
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
curl "https://api.kemis.app/human-resources/roles?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

## POST /human-resources/roles

Cadastra uma categoria funcional. Se já existir uma categoria apagada com o mesmo nome no cliente, ela é
restaurada e recebe o `code` e o `bco` enviados.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| role | **Sim** | Texto | Nome da categoria funcional |
| code | Não | Texto | Código interno |
| bco | Não | Texto | Campo `bco` do cadastro |
| description | Não | Texto | Descrição |

**Resposta** (201): a categoria funcional criada (ou restaurada), com o `id`.

## GET /human-resources/roles/\{id\}

Consulta uma categoria funcional do cliente.

**Resposta** (200): a categoria funcional, com `id`, `role`, `code`, `bco` e `description`.

## PUT /human-resources/roles/\{id\}

Altera uma categoria funcional. Aceita os mesmos campos da criação; `role` continua obrigatório.

**Resposta** (200): a categoria funcional alterada.

## PATCH /human-resources/roles/\{id\}/fix-matrix

Recalcula, em segundo plano, a matriz de treinamentos e a matriz de exames dos colaboradores da categoria
funcional e acerta as pendências de arquivos exigidos. Não recebe corpo.

**Resposta** (200): `{"success": true}`.

## GET /human-resources/roles/\{role_id\}/courses

Lista os cursos exigidos pela categoria funcional, em ordem de curso, salvo se `column` for informado.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome da categoria funcional, do contrato ou do cliente do contrato |
| contract_id | `id` do contrato. Enviado vazio, devolve só os vínculos sem contrato |
| column | Coluna para ordenar: `course`, `role`, `contract`, `customer_name`, `company_name`, `validity`, `renewal_required`, `changed`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de vínculos, direta ou paginada. Campos principais: `id` (do vínculo),
`course_id`, `course`, `role_id`, `role`, `contract_id`, `contract`, `customer_name`, `company_name`,
`validity`, `requirement_level_id`, `renewal_required` e `changed`.

## POST /human-resources/roles/\{role_id\}/courses

Vincula um ou mais cursos à categoria funcional. Um vínculo já apagado com o mesmo curso é restaurado.
Depois de gravar, o sistema recalcula em segundo plano a matriz de treinamentos e a de exames dos
colaboradores da categoria funcional.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| course_id | **Sim** | Lista de números inteiros | `id` dos cursos. Devem ser do cliente. Veja a lista de apoio `GET /human-resources/roles/courses` |
| contract_id | Não | Número inteiro | `id` do contrato, quando a exigência vale só para um contrato. Veja `GET /human-resources/roles/contracts` |
| company_id | Não | Número inteiro | `id` da empresa do cliente. Só limita o recálculo da matriz; não é gravado no vínculo |

**Resposta** (201): o último vínculo gravado.

## GET /human-resources/roles/\{role_id\}/file-types

Lista as categorias de arquivos exigidas pela categoria funcional. Aceita os mesmos parâmetros e devolve
a mesma resposta de `GET /human-resources/file-types/{file_type_id}/roles`, descritos em
[Categorias de arquivos](./file-types.md), filtrados pela categoria funcional da URL.

## POST /human-resources/roles/\{role_id\}/file-types

Vincula uma ou mais categorias de arquivos à categoria funcional. Um vínculo já apagado é restaurado.
Depois de gravar, o sistema cria as pendências de arquivo dos colaboradores que passam a precisar da
categoria.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| file_type_id | **Sim** | Lista de números inteiros | `id` das categorias de arquivos. Devem ser do cliente. Veja a lista de apoio `GET /human-resources/roles/file-types` |
| contract_id | Não | Número inteiro | `id` do contrato, gravado nos vínculos novos. Veja `GET /human-resources/roles/contracts` |

**Resposta** (201): sem conteúdo relevante.

## GET /human-resources/roles/\{role_id\}/medical-examinations

Lista os exames exigidos pela categoria funcional, em ordem de exame, salvo se `column` for informado.
É a regra de exigência, sem dados de colaborador nem resultado clínico.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome do exame, do contrato ou do cliente do contrato |
| examination_uuid | `uuid` do exame |
| contract_id | `id` do contrato |
| column | Coluna para ordenar: `medical_examination`, `medical_examination_uuid`, `role`, `contract`, `customer_name`, `company_name`, `validity`, `renewal_required`, `changed`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de vínculos, direta ou paginada. Campos principais: `id`, `medical_examination_id`,
`medical_examination_uuid`, `medical_examination`, `role`, `contract`, `customer_name`, `company_name`,
`validity`, `renewal_required` e `changed`.

## Listas de apoio

### GET /human-resources/roles/courses

Cursos do cliente, para preencher `course_id`. Aceita `search` (nome, código ou grupo do curso),
`group_id`, `per_page` e `page`. Campos principais: `id`, `course`, `code`.

### GET /human-resources/roles/file-types

Categorias de arquivos do cliente, para preencher `file_type_id`. Aceita os mesmos parâmetros de
`GET /human-resources/file-types`, descritos em [Categorias de arquivos](./file-types.md). Com `role_id`,
devolve só as categorias que ainda não estão vinculadas a essa categoria funcional.

### GET /human-resources/roles/contracts

Contratos do cliente, para preencher `contract_id`. Aceita `search` (nome do contrato ou do cliente do
contrato), `per_page` e `page`. Campos principais: `id`, `contract`, `customer_name`.

Exclusões, importações, ações em massa (como recalcular todas as matrizes) e envio de arquivos desta tela
não fazem parte desta referência.
