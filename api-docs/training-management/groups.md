---
title: Grupos
slug: /training-management/groups
sidebar_position: 2
---

# Grupos

Grupos organizam os cursos, por exemplo "Segurança" ou "Operação".
Corresponde à tela **Grupos** do módulo Gestão de Treinamentos. O grupo é
escolhido no cadastro do curso pelo campo `group_id`.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/training-management/groups` | Lista os grupos |
| POST | `/training-management/groups` | Cadastra um grupo |
| PUT | `/training-management/groups/{id}` | Altera um grupo |

Não há consulta de um grupo isolado: a rota `GET /training-management/groups/{id}`
existe, mas não tem método no controller.

## GET /training-management/groups

Lista os grupos do cliente. Sem `column`, a ordem é a do banco.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Trecho do nome do grupo |
| column | Coluna para ordenar: `group`, `user_create_name` ou `user_update_name` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

O filtro `course_id` não deve ser usado: a consulta não faz junção com a
tabela de cursos e a chamada falha.

**Resposta** (200): lista de grupos, direta ou paginada. Campos: `id`,
`group` (nome), `user_create_name` e `user_update_name` (quem criou e quem
alterou por último).

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 12,
      "group": "Grupo exemplo",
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
curl "https://api.kemis.app/training-management/groups?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

## POST /training-management/groups

Cadastra um grupo. O sistema registra o usuário que criou.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| group | **Sim** | Texto | Nome do grupo |

**Resposta** (201): o grupo criado, com o `id`.

## PUT /training-management/groups/\{id\}

Altera o nome de um grupo. `{id}` é o `id` numérico do grupo.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| group | **Sim** | Texto | Nome do grupo |

**Resposta** (200): o grupo alterado.

Exclusões, envio de arquivos e ações em massa desta tela não fazem parte
desta referência.
