---
title: Atividades críticas
slug: /human-resources/critical-activities
sidebar_position: 7
---

# Atividades críticas

Atividades críticas são tarefas que exigem cursos e exames próprios, além dos da categoria funcional (por
exemplo, trabalho em altura). Corresponde à tela **Atividades críticas** do módulo Recursos Humanos. Os
colaboradores recebem atividades críticas na própria ficha, e as exigências entram nas matrizes deles.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/human-resources/critical-activities` | Lista as atividades críticas |
| POST | `/human-resources/critical-activities` | Cadastra uma atividade crítica |
| GET | `/human-resources/critical-activities/{uuid}` | Consulta uma atividade crítica |
| PUT | `/human-resources/critical-activities/{uuid}` | Altera uma atividade crítica |
| GET | `/human-resources/critical-activities/{critical_activity_uuid}/courses` | Lista os cursos exigidos |
| POST | `/human-resources/critical-activities/{critical_activity_uuid}/courses` | Vincula um curso |
| PUT | `/human-resources/critical-activities/{critical_activity_uuid}/courses/{id}` | Altera o vínculo com um curso |
| GET | `/human-resources/critical-activities/{critical_activity_uuid}/medical-examinations` | Lista os exames exigidos |
| POST | `/human-resources/critical-activities/{critical_activity_uuid}/medical-examinations` | Vincula um exame |
| PUT | `/human-resources/critical-activities/{critical_activity_uuid}/medical-examinations/{id}` | Altera o vínculo com um exame |
| GET | `/human-resources/critical-activities/courses` | Lista de apoio: cursos |
| GET | `/human-resources/critical-activities/medical-examinations` | Lista de apoio: exames |
| GET | `/human-resources/critical-activities/requirement-levels` | Lista de apoio: níveis de exigência |

O `{uuid}` e o `{critical_activity_uuid}` são o `uuid` da atividade crítica. O `{id}` é o `id` numérico do
vínculo com o curso ou com o exame.

## GET /human-resources/critical-activities

Lista as atividades críticas do cliente.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome da atividade |
| column | Coluna para ordenar: `critical_activity`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista, direta ou paginada. Campos principais: `id`, `uuid`, `critical_activity`,
`user_create_name` e `user_update_name`.

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 7,
      "uuid": "3f1c0b6e-8a2d-4c57-9b1e-2d7a5f0e6a11",
      "critical_activity": "Atividade Exemplo",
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
curl "https://api.kemis.app/human-resources/critical-activities?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

## POST /human-resources/critical-activities

Cadastra uma atividade crítica. O sistema gera o `uuid`.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| critical_activity | **Sim** | Texto | Nome da atividade crítica |

**Resposta** (201): a atividade criada, com o `uuid`.

## GET /human-resources/critical-activities/\{uuid\}

Consulta uma atividade crítica do cliente.

**Resposta** (200): a atividade, com `id`, `uuid` e `critical_activity`.

## PUT /human-resources/critical-activities/\{uuid\}

Altera uma atividade crítica.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| critical_activity | Não | Texto | Nome da atividade crítica |

**Resposta** (200): a atividade alterada.

## GET /human-resources/critical-activities/\{critical_activity_uuid\}/courses

Lista os cursos exigidos pela atividade crítica.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome e na validade do curso e no nome da atividade |
| course_id | `id` do curso |
| column | Coluna para ordenar: `course`, `course_id`, `course_validity`, `critical_activity`, `critical_activity_id`, `requirement_level_id`, `requirement_level_code`, `requirement_level_name`, `validity`, `renewal_required` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista, direta ou paginada. Campos: `id` (do vínculo), `critical_activity_id`,
`critical_activity`, `course_id`, `course`, `course_validity` (validade do curso), `requirement_level_id`,
`requirement_level_code`, `requirement_level_name`, `validity` (validade na atividade) e `renewal_required`.

## POST /human-resources/critical-activities/\{critical_activity_uuid\}/courses

Vincula um curso à atividade crítica, com o nível de exigência padrão (obrigatório). Um vínculo já apagado
com o mesmo curso é restaurado. Depois de gravar, o sistema recalcula em segundo plano a matriz de
treinamentos dos colaboradores com a atividade.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| course_id | **Sim** | Número inteiro | `id` do curso do cliente. Veja `GET /human-resources/critical-activities/courses` |

**Resposta** (201): o vínculo criado (ou restaurado).

## PUT /human-resources/critical-activities/\{critical_activity_uuid\}/courses/\{id\}

Altera o vínculo com um curso e recalcula em segundo plano a matriz de treinamentos dos colaboradores com a
atividade. Vínculo de outra atividade devolve 404.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| course_id | Não | Número inteiro | `id` do curso do cliente |
| requirement_level_id | Não | Número inteiro | `id` do nível de exigência. Veja `GET /human-resources/critical-activities/requirement-levels` |
| validity | Não | Número inteiro | Validade, em meses, para esta atividade |
| renewal_required | Não | Booleano | Se o curso precisa ser renovado ao vencer |

**Resposta** (200): o vínculo alterado.

## GET /human-resources/critical-activities/\{critical_activity_uuid\}/medical-examinations

Lista os exames exigidos pela atividade crítica. É a regra de exigência, sem dados de colaborador nem
resultado clínico.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome e na validade do exame e no nome da atividade |
| examination_id | `id` do exame |
| column | Coluna para ordenar: `medical_examination`, `medical_examination_id`, `medical_examination_uuid`, `critical_activity`, `critical_activity_id`, `validity` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista, direta ou paginada. Campos: `id` (do vínculo), `medical_examination_id`,
`medical_examination_uuid`, `medical_examination`, `validity` (validade do exame), `critical_activity_id` e
`critical_activity`.

## POST /human-resources/critical-activities/\{critical_activity_uuid\}/medical-examinations

Vincula um exame à atividade crítica. Um vínculo já apagado com o mesmo exame é restaurado. Depois de gravar,
o sistema recalcula em segundo plano a matriz de exames dos colaboradores com a atividade.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| medical_examination_id | **Sim** | Número inteiro | `id` numérico (não o `uuid`) do exame do cliente. Veja `GET /human-resources/critical-activities/medical-examinations` |

**Resposta** (201): o vínculo criado (ou restaurado).

## PUT /human-resources/critical-activities/\{critical_activity_uuid\}/medical-examinations/\{id\}

Troca o exame do vínculo e recalcula em segundo plano a matriz de exames. Vínculo de outra atividade devolve
404.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| medical_examination_id | Não | Número inteiro | `id` numérico do exame do cliente |

**Resposta** (200): o vínculo.

## Listas de apoio

### GET /human-resources/critical-activities/courses

Cursos do cliente, para `course_id`. Aceita `search` (nome, código ou grupo do curso), `group_id`,
`per_page` e `page`. Campos principais: `id`, `course`, `code`.

### GET /human-resources/critical-activities/medical-examinations

Cadastro de exames do cliente (o catálogo, sem dados de colaborador), para `medical_examination_id`. Aceita
`search`, `per_page` e `page`.

### GET /human-resources/critical-activities/requirement-levels

Níveis de exigência, para `requirement_level_id`: `none` (None), `required` (Required) e `recommended`
(Recommended). Campos: `id`, `code`, `name`.

Exclusões e ações em massa desta tela não fazem parte desta referência.
