---
title: Centros de custo
slug: /administrative/cost-centers
sidebar_position: 5
---

# Centros de custo

Centros de custo do cliente, usados para classificar despesas e lançamentos.
Corresponde à tela **Centros de custo** do módulo Administrativo.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/administrative/cost-centers` | Lista os centros de custo |
| POST | `/administrative/cost-centers` | Cadastra um centro de custo |
| PUT | `/administrative/cost-centers/{id}` | Altera um centro de custo |

O `{id}` é o id numérico do centro de custo.

Para autenticação, formato de respostas, paginação e erros, veja
[Autenticação](../authentication.md) e [Convenções](../conventions.md).

## GET /administrative/cost-centers

Lista os centros de custo do cliente, em ordem alfabética, salvo se `column` for informado.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome do centro de custo |
| column | Coluna para ordenar: `cost_center`, `code`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de centros de custo com `id`, `cost_center`, `code`, `created_at`,
`updated_at`, `user_create_name` e `user_update_name`.

```bash
curl "https://api.kemis.app/administrative/cost-centers?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 5,
      "cost_center": "Centro de custo Exemplo",
      "code": "CC-01",
      "user_create_name": "Usuário Exemplo",
      "user_update_name": null
    }
  ],
  "per_page": 20,
  "total": 1
}
```

## POST /administrative/cost-centers

Cadastra um centro de custo. Se já existe um centro de custo com o mesmo nome no cliente, ele é
alterado em vez de criar outro.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| cost_center | **Sim** | Texto | Nome do centro de custo |
| code | Não | Texto | Código interno |

**Resposta** (201): o centro de custo criado.

## PUT /administrative/cost-centers/\{id\}

Altera um centro de custo. Os campos são os do cadastro; `cost_center` continua obrigatório.

**Resposta** (200): o centro de custo alterado. Se não for do cliente atual, 404.

Exclusões, envio de arquivos e ações em massa desta tela não fazem parte desta referência.
