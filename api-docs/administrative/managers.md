---
title: Gestores
slug: /administrative/managers
sidebar_position: 6
---

# Gestores

A hierarquia de gestores do cliente: cada gestor é um usuário, com empresa, departamento, seção
e cargo, e pode responder a outro gestor. Corresponde à tela **Gestores** do módulo
Administrativo, que mostra a hierarquia em árvore.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/administrative/managers` | Devolve a árvore de gestores |
| POST | `/administrative/managers` | Cadastra um gestor |
| PUT | `/administrative/managers/{id}` | Altera um gestor |
| GET | `/administrative/managers/managers` | Lista de apoio: gestores (lista plana) |
| GET | `/administrative/managers/users` | Lista de apoio: usuários |
| GET | `/administrative/managers/companies` | Lista de apoio: empresas |
| GET | `/administrative/managers/departments` | Lista de apoio: departamentos |
| GET | `/administrative/managers/departments/{department_id}/sections` | Lista de apoio: seções do departamento |

O `{id}` é o id numérico do registro de gestor (não o id do usuário). O `{department_id}` é o id
numérico do departamento.

Para autenticação, formato de respostas, paginação e erros, veja
[Autenticação](../authentication.md) e [Convenções](../conventions.md).

## GET /administrative/managers

Devolve a árvore: os gestores do topo (sem `manager_id`) e, em cada um, `subordinates` com os
gestores que respondem a ele, recursivamente. A árvore vem inteira; não envie `per_page`.
Em cada nível, a ordem é pelo nome do usuário, salvo se `column` for informado.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| column | Coluna para ordenar em cada nível: `position`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc` |

**Resposta** (200): lista de gestores com `id`, `user_id`, `manager_id`, `company_id`,
`department_id`, `section_id`, `position`, os objetos `user`, `company`, `department` e
`section`, `user_create_name`, `user_update_name` e `subordinates` (mesma estrutura).

```bash
curl "https://api.kemis.app/administrative/managers" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

```json
[
  {
    "id": 1,
    "user_id": 7,
    "manager_id": null,
    "position": "Diretor Exemplo",
    "user": { "id": 7, "name": "Gestor Exemplo" },
    "department": { "id": 12, "department": "Departamento Exemplo" },
    "subordinates": [
      {
        "id": 2,
        "user_id": 9,
        "manager_id": 1,
        "position": "Coordenador Exemplo",
        "user": { "id": 9, "name": "Usuário Exemplo" },
        "subordinates": []
      }
    ]
  }
]
```

## POST /administrative/managers

Cadastra um gestor na hierarquia. Uma pessoa pode ter mais de um registro de gestor (empresa,
departamento ou seção diferentes).

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| user_id | **Sim** | Número inteiro | `id` do usuário (lista em `GET /administrative/managers/users`). Deve ser usuário do cliente |
| manager_id | Não | Número inteiro | `id` do registro do gestor superior (lista em `GET /administrative/managers/managers`). Vazio coloca o gestor no topo |
| company_id | Não | Número inteiro | `id` da empresa (lista em `GET /administrative/managers/companies`) |
| department_id | Não | Número inteiro | `id` do departamento (lista em `GET /administrative/managers/departments`) |
| section_id | Não | Número inteiro | `id` da seção, de um departamento do cliente |
| position | Não | Texto | Cargo, até 255 caracteres |

**Resposta** (201): o registro de gestor criado.

## PUT /administrative/managers/\{id\}

Altera um gestor. Os campos são os do cadastro; `user_id` continua obrigatório.

**Resposta** (200): o registro alterado. Se não for do cliente atual, 404.

## Listas de apoio

### GET /administrative/managers/managers

Lista plana de gestores, para o campo `manager_id`. Aceita `distinct_user=1` (uma linha por
pessoa), `ceo=1` (só o topo), `manager_id` (subordinados diretos de um gestor), `column`/`order`
e `per_page`/`page`. Mesmos campos da árvore, sem `subordinates`.

### GET /administrative/managers/users

Usuários do cliente, para o campo `user_id`. Aceita `search` (nome, e-mail, celular, grupo de
acesso e departamento), `name`, `email` e `per_page`/`page`. Campos principais: `id`, `name`,
`email`, `department_name`, `access_group`.

### GET /administrative/managers/companies

Empresas do cliente, para o campo `company_id`. Aceita `search` (nome, nome fantasia e
documento) e `per_page`/`page`. Campos principais: `id`, `name`, `company_name`, `document`.

### GET /administrative/managers/departments

Departamentos do cliente, para o campo `department_id`. Mesmos parâmetros e campos de
`GET /administrative/departments` (veja [Departamentos](./departments.md)).

### GET /administrative/managers/departments/\{department_id\}/sections

Seções do departamento, para o campo `section_id`. Mesmos parâmetros e campos da lista de
seções em [Departamentos](./departments.md).

Exclusões, envio de arquivos e ações em massa desta tela não fazem parte desta referência.
