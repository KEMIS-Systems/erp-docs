---
title: Departamentos
slug: /administrative/departments
sidebar_position: 4
---

# Departamentos

Departamentos são as áreas da organização, por exemplo Comercial ou Financeiro. Cada
departamento pode ter um gestor, seções e empresas vinculadas (com um responsável por empresa).
Corresponde à tela **Departamentos** do módulo Administrativo.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/administrative/departments` | Lista os departamentos |
| GET | `/administrative/departments/{id}` | Consulta um departamento |
| POST | `/administrative/departments` | Cadastra um departamento |
| PUT | `/administrative/departments/{id}` | Altera um departamento |
| GET | `/administrative/departments/{department_id}/sections` | Lista as seções do departamento |
| POST | `/administrative/departments/{department_id}/sections` | Cadastra uma seção |
| PUT | `/administrative/departments/{department_id}/sections/{id}` | Altera uma seção |
| GET | `/administrative/departments/{department_id}/companies` | Lista as empresas do departamento |
| POST | `/administrative/departments/{department_id}/companies` | Vincula uma empresa ao departamento |
| PUT | `/administrative/departments/{department_id}/companies/{id}` | Altera o vínculo de uma empresa |
| GET | `/administrative/departments/managers` | Lista de apoio: usuários (gestor e responsáveis) |
| GET | `/administrative/departments/companies` | Lista de apoio: empresas do cliente |

Todos os identificadores desta página são o `id` numérico: `{id}` e `{department_id}` do
departamento, e `{id}` da seção ou do vínculo com a empresa nas sub-rotas.

Para autenticação, formato de respostas, paginação e erros, veja
[Autenticação](../authentication.md) e [Convenções](../conventions.md).

## GET /administrative/departments

Lista os departamentos do cliente, em ordem alfabética, salvo se `column` for informado.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome do departamento |
| department | Trecho do nome do departamento |
| column | Coluna para ordenar: `department`, `code`, `manager_id`, `manager_name`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de departamentos com `id`, `department`, `code`, `manager_id`,
`manager_name`, `created_at`, `updated_at`, `user_create_name` e `user_update_name`.

```bash
curl "https://api.kemis.app/administrative/departments?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 12,
      "department": "Departamento Exemplo",
      "code": "DEP-01",
      "manager_id": 7,
      "manager_name": "Gestor Exemplo",
      "user_create_name": "Usuário Exemplo",
      "user_update_name": null
    }
  ],
  "per_page": 20,
  "total": 1
}
```

## GET /administrative/departments/\{id\}

Consulta um departamento.

**Resposta** (200): o departamento com `id`, `department`, `code`, `manager_id`,
`user_create_name` e `user_update_name`. Se não for do cliente atual, 404.

## POST /administrative/departments

Cadastra um departamento. Se já existe um departamento com o mesmo nome no cliente (mesmo
apagado), ele é restaurado e alterado em vez de criar outro. Quando há gestor, o usuário
gestor passa a ter este departamento no cadastro dele.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| department | **Sim** | Texto | Nome do departamento |
| code | Não | Texto | Código interno |
| manager_id | Não | Número inteiro | `id` do usuário gestor (lista em `GET /administrative/departments/managers`). Deve ser usuário do cliente |

**Resposta** (201): o departamento criado.

## PUT /administrative/departments/\{id\}

Altera um departamento. Os campos são os do cadastro; `department` continua obrigatório.

**Resposta** (200): o departamento alterado. Se não for do cliente atual, 404.

## Seções

### GET /administrative/departments/\{department_id\}/sections

Lista as seções do departamento.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome da seção, no nome do departamento e no nome do responsável |
| user_id | `id` do usuário responsável pela seção |
| column | Coluna para ordenar: `name`, `department`, `manager_name`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de seções com `id`, `department_id`, `department`, `name`, `user_id`,
`manager_name` (nome do responsável), `user_create_name` e `user_update_name`.

### POST /administrative/departments/\{department_id\}/sections

Cadastra uma seção no departamento da URL. Se já existe uma seção com o mesmo nome no
departamento, ela é alterada em vez de criar outra.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| name | **Sim** | Texto | Nome da seção |
| user_id | Não | Número inteiro | `id` do usuário responsável. Deve ser usuário do cliente |

**Resposta** (201): a seção criada. Se o departamento não for do cliente atual, 404.

### PUT /administrative/departments/\{department_id\}/sections/\{id\}

Altera uma seção. Os campos são os do cadastro, todos opcionais. A seção precisa ser do
departamento da URL.

**Resposta** (200): a seção alterada. Se não for encontrada, 404.

## Empresas

### GET /administrative/departments/\{department_id\}/companies

Lista as empresas vinculadas ao departamento, com o responsável de cada uma.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| user_id | `id` do usuário responsável |
| column | Coluna para ordenar: `company_name`, `company_company_name`, `department`, `section_name`, `manager_name`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de vínculos com `id`, `department_id`, `department`, `company_id`,
`company_name` (nome da empresa), `company_company_name` (nome fantasia), `section_id`,
`section_name`, `user_id`, `manager_name` (nome do responsável), `user_create_name` e
`user_update_name`.

### POST /administrative/departments/\{department_id\}/companies

Vincula uma empresa ao departamento da URL. Se a empresa já está vinculada ao departamento, o
vínculo é alterado em vez de criar outro.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| company_id | **Sim** | Número inteiro | `id` da empresa (lista em `GET /administrative/departments/companies`). Deve ser empresa do cliente |
| user_id | **Sim** | Número inteiro | `id` do usuário responsável. Deve ser usuário do cliente |
| section_id | Não | Número inteiro | `id` da seção do departamento |

**Resposta** (201): o vínculo criado. Se o departamento não for do cliente atual, 404.

### PUT /administrative/departments/\{department_id\}/companies/\{id\}

Altera o vínculo de uma empresa. Os campos são os do cadastro, todos opcionais. O vínculo
precisa ser do departamento da URL.

**Resposta** (200): o vínculo alterado. Se não for encontrado, 404.

## Listas de apoio

### GET /administrative/departments/managers

Usuários do cliente, para os campos `manager_id` e `user_id`. Aceita `search` (nome, e-mail,
celular, grupo de acesso e departamento), `name`, `email` e `per_page`/`page`. Campos
principais: `id`, `name`, `email`, `department_name`, `access_group`. Ordem padrão: nome.

### GET /administrative/departments/companies

Empresas do cliente, para o campo `company_id`. Aceita `search` (nome, nome fantasia e
documento) e `per_page`/`page`. Campos principais: `id`, `name`, `company_name`, `document`.

Exclusões, envio de arquivos e ações em massa desta tela não fazem parte desta referência.
