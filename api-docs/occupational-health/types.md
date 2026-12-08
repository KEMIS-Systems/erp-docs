---
title: Tipos de exames
slug: /occupational-health/types
sidebar_position: 3
---

# Tipos de exames

Os tipos de exame, cadastrados pelo cliente e usados nos agendamentos.
Corresponde à tela **Tipos de exames** do módulo Saúde Ocupacional.
Pelo canal MCP, as leituras desta página ficam no log de auditoria (veja a
[Visão geral](./index.md)).

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/occupational-health/types` | Lista os tipos de exame |
| POST | `/occupational-health/types` | Cadastra um tipo de exame |
| PUT | `/occupational-health/types/{id}` | Altera um tipo de exame |

O `{id}` é o `id` numérico do tipo. Não há consulta individual de tipo: a rota
existe, mas não tem método no controller.

## GET /occupational-health/types

Lista os tipos de exame do cliente.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome do tipo |
| column | Coluna para ordenar: `type`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de tipos, direta ou paginada. Campos principais: `id`,
`type`, `user_create_name` e `user_update_name`.

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 4,
      "type": "Tipo Exemplo",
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
curl "https://api.kemis.app/occupational-health/types?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

## POST /occupational-health/types

Cadastra um tipo de exame.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| type | **Sim** | Texto | Nome do tipo de exame |

**Resposta** (201): o tipo criado, com o `id`.

## PUT /occupational-health/types/\{id\}

Altera um tipo de exame.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| type | Não | Texto | Nome do tipo de exame |

**Resposta** (200): o tipo alterado.

Exclusões, envio de arquivos e ações em massa desta tela não fazem parte desta referência.
