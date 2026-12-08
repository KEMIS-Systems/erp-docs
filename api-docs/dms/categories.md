---
title: Categorias
slug: /dms/categories
sidebar_position: 2
---

# Categorias

Categorias classificam os arquivos do módulo, por exemplo Procedimentos ou
Licenças. Corresponde à tela **Categorias** do módulo Gestão de documentos.
Cada arquivo pertence a uma categoria.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/dms/categories` | Lista as categorias |
| POST | `/dms/categories` | Cadastra uma categoria |
| PUT | `/dms/categories/{id}` | Altera uma categoria |

O `{id}` é o `id` numérico da categoria. Não há consulta individual: os dados
de uma categoria vêm da listagem.

## GET /dms/categories

Lista as categorias do cliente. Sem `column`, a ordem é a do banco.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Texto livre que busca no nome da categoria |
| column | Coluna para ordenar: `category`, `expiration_alert_days`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de categorias, direta ou paginada. Campos principais:
`id`, `category`, `expiration_alert_days`, `created_at`, `updated_at`,
`user_create_name` (quem cadastrou) e `user_update_name` (quem alterou por
último).

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 12,
      "category": "Categoria exemplo",
      "expiration_alert_days": 30,
      "created_at": "2026-03-10T14:20:00.000000Z",
      "updated_at": null,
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
curl "https://api.kemis.app/dms/categories?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

## POST /dms/categories

Cadastra uma categoria. O sistema registra o usuário que criou o cadastro.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| category | **Sim** | Texto | Nome da categoria |
| expiration_alert_days | Não | Número inteiro | Quantos dias antes do vencimento o arquivo desta categoria entra no relatório semanal de vencimentos |

**Resposta** (201): a categoria criada, com o `id`.

## PUT /dms/categories/\{id\}

Altera uma categoria. Só os campos enviados são gravados.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| category | Não | Texto | Nome da categoria |
| expiration_alert_days | Não | Número inteiro | Dias antes do vencimento para o alerta do relatório semanal |

**Resposta** (200): a categoria alterada.

Exclusões desta tela não fazem parte desta referência.
