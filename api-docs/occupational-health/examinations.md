---
title: Exames
slug: /occupational-health/examinations
sidebar_position: 2
---

# Exames

O cadastro de exames ocupacionais do cliente, cada um com a sua validade, e as
categorias funcionais (funções) que exigem cada exame. Corresponde à tela
**Exames** do módulo Saúde Ocupacional. Pelo canal MCP, as leituras desta página
ficam no log de auditoria (veja a [Visão geral](./index.md)).

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/occupational-health/examinations` | Lista os exames |
| POST | `/occupational-health/examinations` | Cadastra um exame |
| PUT | `/occupational-health/examinations/{uuid}` | Altera um exame |
| PATCH | `/occupational-health/examinations/{uuid}/fix-matrix` | Recalcula a matriz de exames dos colaboradores |
| GET | `/occupational-health/examinations/{examination_uuid}/roles` | Lista as funções que exigem o exame |
| POST | `/occupational-health/examinations/{examination_uuid}/roles` | Vincula funções a exames |

O `{uuid}` e o `{examination_uuid}` são o `uuid` do exame. Não há consulta
individual de exame: a rota existe, mas não tem método no controller.

## GET /occupational-health/examinations

Lista os exames do cliente, em ordem alfabética pelo nome, salvo se `column`
for informado.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome do exame e na validade |
| column | Coluna para ordenar: `medical_examination`, `validity`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de exames, direta ou paginada. Campos principais:
`id`, `uuid`, `medical_examination` (nome), `validity` (validade em meses),
`user_create_name` e `user_update_name`.

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 12,
      "uuid": "3f1c0b6e-8a2d-4c57-9b1e-2d7a5f0e6a11",
      "medical_examination": "Exame Exemplo",
      "validity": 12,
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
curl "https://api.kemis.app/occupational-health/examinations?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

## POST /occupational-health/examinations

Cadastra um exame. O sistema gera o `uuid`.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| medical_examination | **Sim** | Texto | Nome do exame |
| validity | Não | Número inteiro | Validade do exame, em meses |

**Resposta** (201): o exame criado, com o `uuid`.

## PUT /occupational-health/examinations/\{uuid\}

Altera um exame. Os campos são os mesmos da criação, todos opcionais.

**Resposta** (200): o exame alterado.

## PATCH /occupational-health/examinations/\{uuid\}/fix-matrix

Recalcula a matriz de exames dos colaboradores: para cada função vinculada ao
exame, sincroniza a matriz dos colaboradores daquela função. Não recebe corpo.

**Resposta** (200): `{"success": true}`.

## GET /occupational-health/examinations/\{examination_uuid\}/roles

Lista os vínculos entre o exame e as funções, em ordem de exame e de função,
salvo se `column` for informado.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome do exame, no número do contrato e no nome do cliente do contrato |
| role_id | `id` da função |
| contract_id | `id` do contrato |
| column | Coluna para ordenar: `medical_examination`, `medical_examination_uuid`, `role`, `contract`, `customer_name`, `company_name`, `changed`, `validity`, `renewal_required`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de vínculos, direta ou paginada. Campos principais:
`id` (do vínculo), `medical_examination_id`, `medical_examination_uuid`,
`medical_examination`, `role_id`, `role`, `contract_id`, `contract`,
`customer_name`, `company_id`, `company_name`, `changed` (validade própria do
vínculo), `validity`, `requirement_level_id`, `renewal_required`,
`user_create_name` e `user_update_name`.

## POST /occupational-health/examinations/\{examination_uuid\}/roles

Vincula uma ou mais funções a um ou mais exames: cria um vínculo para cada
combinação de `role_id` e `examination_uuid` do corpo. O exame do caminho
precisa ser do cliente; os vínculos são criados para os exames do corpo. Se o
vínculo já existir (inclusive apagado) para o mesmo contrato e a mesma empresa,
ele é reaproveitado. Depois de gravar, a matriz de exames dos colaboradores das
funções é recalculada em segundo plano.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| examination_uuid | **Sim** | Lista de textos | `uuid` dos exames a vincular |
| medical_examination_id | **Sim** | Número inteiro | `id` de um exame do cliente (exigido pela validação) |
| role_id | **Sim** | Lista de números inteiros | `id` das funções |
| contract_id | Não | Número inteiro | `id` do contrato. Sem ele, o vínculo vale sem contrato |
| company_id | Não | Número inteiro | `id` da empresa |
| changed | Não | Booleano | `true` para usar a validade enviada em `validity` em vez da validade do exame |
| validity | Não | Número inteiro | Validade em meses, usada só com `changed` igual a `true` |
| requirement_level_id | Não | Número inteiro | `id` do nível de exigência. Sem ele, usa o `id` 2 |

Para escolher `role_id`, `contract_id` e `company_id`, use as listas de apoio da
página [Matriz de exames](./examinations-matrices.md). Elas exigem acesso
àquela página.

**Resposta** (201): sem conteúdo relevante.

Exclusões, envio de arquivos e ações em massa desta tela não fazem parte desta referência.
