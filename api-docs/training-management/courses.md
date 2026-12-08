---
title: Cursos
slug: /training-management/courses
sidebar_position: 4
---

# Cursos

Cadastro dos cursos do cliente, com instrutores, funções que exigem o curso,
conteúdo programático e integrações. Corresponde à tela **Cursos** do módulo
Gestão de Treinamentos. Os treinamentos dos colaboradores apontam para um
curso; a página [Treinamentos](./trainings.md) usa o `id` do curso.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/training-management/courses` | Lista os cursos |
| POST | `/training-management/courses` | Cadastra um curso |
| GET | `/training-management/courses/{id}` | Consulta um curso |
| PUT | `/training-management/courses/{id}` | Altera um curso |
| GET | `/training-management/courses/{course_id}/instructors` | Lista os instrutores vinculados ao curso |
| POST | `/training-management/courses/{course_id}/instructors` | Vincula um instrutor ao curso ou altera o vínculo |
| PATCH | `/training-management/courses/{course_id}/instructors/{id}/signature-link` | Gera o link público de assinatura do instrutor do vínculo |
| GET | `/training-management/courses/{course_id}/roles` | Lista as funções que exigem o curso |
| POST | `/training-management/courses/{course_id}/roles` | Vincula funções ao curso |
| PUT | `/training-management/courses/{course_id}/roles/{id}` | Altera um vínculo curso × função |
| GET | `/training-management/courses/{course_id}/syllabus` | Lista o conteúdo programático |
| POST | `/training-management/courses/{course_id}/syllabus` | Cadastra tópicos do conteúdo programático |
| PUT | `/training-management/courses/{course_id}/syllabus/{id}` | Altera um tópico |
| GET | `/training-management/courses/{course_id}/integrations` | Lista as integrações do curso |
| POST | `/training-management/courses/{course_id}/kognes` | Cria o curso na Kognes e grava o vínculo (efeito externo) |
| GET | `/training-management/courses/groups` | Lista de apoio: grupos |
| GET | `/training-management/courses/instructors` | Lista de apoio: instrutores ativos |
| GET | `/training-management/courses/companies` | Lista de apoio: empresas do cliente |
| GET | `/training-management/courses/roles` | Lista de apoio: funções |
| GET | `/training-management/courses/contracts` | Lista de apoio: contratos |

## GET /training-management/courses

Lista os cursos do cliente, ordenados por grupo e depois por nome do curso,
salvo se `column` for informado.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Trecho do nome do curso, do código ou do nome do grupo |
| course_id | `id` de um curso |
| group_id | `id` do grupo |
| not_course_id | Exclui da lista o curso com este `id` |
| integration_id | `id` de uma integração. Com `has_integration=0`, traz os cursos **sem** essa integração |
| has_integration | Usado com `integration_id`: `1` (padrão) com a integração, `0` sem |
| kognes_linked | `1` traz só cursos vinculados à Kognes |
| column | Coluna para ordenar: `course`, `code`, `group`, `norm`, `norm_english`, `validity`, `workload`, `created_at`, `updated_at`, `user_create_name` ou `user_update_name` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de cursos, direta ou paginada. Campos principais:
`id`, `course`, `code`, `group_id`, `group` (nome do grupo), `workload`
(carga horária), `validity` (validade em meses), `norm`, `norm_english`,
`course_id` (curso que este substitui, quando houver), `replace_to` (dados
desse curso), `instructors` (vínculos com instrutores), `pedagogo_count`,
`user_create_name` e `user_update_name`.

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 45,
      "course": "Curso exemplo",
      "code": "CUR-01",
      "group_id": 12,
      "group": "Grupo exemplo",
      "workload": "8",
      "validity": 24,
      "norm": "NR-00",
      "course_id": null,
      "replace_to": null,
      "instructors": [],
      "pedagogo_count": 0
    }
  ],
  "per_page": 20,
  "total": 1
}
```

Exemplo:

```bash
curl "https://api.kemis.app/training-management/courses?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

## POST /training-management/courses

Cadastra um curso. Se já existir um curso ativo do cliente com o mesmo
`code`, nada é criado e a resposta traz o curso existente.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| course | **Sim** | Texto | Nome do curso |
| workload | **Sim** | Número | Carga horária |
| group_id | Não | Número inteiro | `id` do grupo (lista de apoio `courses/groups`) |
| code | Não | Texto | Código do curso |
| validity | Não | Número inteiro | Validade em meses |
| norm | Não | Texto | Norma de referência |
| norm_english | Não | Texto | Norma de referência em inglês |
| course_id | Não | Número inteiro | `id` do curso principal que este curso substitui. Os colaboradores que têm o principal na matriz recebem o substituto |

**Resposta** (201): o curso criado (ou o existente com o mesmo código), com o
`id`.

## GET /training-management/courses/\{id\}

Consulta um curso. `{id}` é o `id` numérico do curso.

**Resposta** (200): o curso, com `user_create_name` e `user_update_name`.

## PUT /training-management/courses/\{id\}

Altera um curso. Envie `course` e `workload` sempre; os demais campos do
cadastro só mudam quando enviados.

**Corpo** (JSON): os mesmos campos do cadastro.

A carga horária e a validade são copiadas para os treinamentos do curso.
Mudar a validade também atualiza os vínculos com funções não alterados à mão e
recalcula a matriz dos colaboradores.

**Resposta** (200): o curso alterado.

## GET /training-management/courses/\{course_id\}/instructors

Instrutores vinculados ao curso. `{course_id}` é o `id` numérico do curso.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Trecho do nome, e-mail, cargo, designação, documento, empresa ou ordem |
| column | Coluna para ordenar: `name`, `email`, `role`, `designation`, `document`, `company_name`, `course_name`, `order`, `start_date`, `end_date`, `created_at`, `updated_at`, `user_create_name` ou `user_update_name` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de vínculos. Campos principais: `id` (do vínculo),
`instructor_id`, `company_id`, `company_name`, `order`, `start_date`,
`end_date`, `course_name`, `instructor_inactive` e `instructor_company_id`.

## POST /training-management/courses/\{course_id\}/instructors

Vincula um instrutor ao curso. Com `id` no corpo, altera esse vínculo em vez
de criar outro.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| instructor_id | **Sim** | Número inteiro | `id` do instrutor (lista de apoio `courses/instructors`). Instrutor inativo é recusado, salvo se já for o do vínculo alterado |
| id | Não | Número inteiro | `id` do vínculo a alterar |
| company_id | Não | Número inteiro | `id` da empresa do vínculo. Ignorado quando o instrutor tem empresa no cadastro |
| order | Não | Número inteiro | Ordem no certificado. Sem ela, o vínculo novo entra no fim |
| start_date | Não | Data | Início da vigência do vínculo |
| end_date | Não | Data | Fim da vigência. Igual ou posterior a `start_date` |

**Resposta** (201): o vínculo, com o instrutor (`instructor`).

## PATCH /training-management/courses/\{course_id\}/instructors/\{id\}/signature-link

Gera o token da página pública de assinatura. `{id}` é o `id` do vínculo.
Quando o vínculo aponta para um instrutor do cadastro central, o link é o do
instrutor e a assinatura vale para todos os cursos dele. O token vale 7 dias.
Nada é enviado ao instrutor.

Sem corpo.

**Resposta** (200): `token` e `expires_at`.

## GET /training-management/courses/\{course_id\}/roles

Funções que exigem o curso, ordenadas por curso e função, salvo se `column`
for informado.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Trecho do nome da função, do contrato ou do cliente do contrato |
| contract_id | `id` do contrato. Enviado vazio, traz só os vínculos sem contrato |
| column | Coluna para ordenar: `role`, `contract`, `customer_name`, `company_name`, `course`, `changed`, `validity`, `renewal_required`, `created_at`, `updated_at`, `user_create_name` ou `user_update_name` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de vínculos. Campos principais: `id`, `course_id`,
`role_id`, `role`, `contract_id`, `contract`, `customer_name`,
`company_name`, `changed`, `validity`, `requirement_level_id` e
`renewal_required`.

## POST /training-management/courses/\{course_id\}/roles

Vincula uma ou mais funções ao curso. Um vínculo apagado antes com a mesma
função e o mesmo contrato é restaurado. A matriz dos colaboradores das
funções é recalculada em segundo plano.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| role_id | **Sim** | Número inteiro ou lista | `id` da função (lista de apoio `courses/roles`); aceita uma lista de `id` |
| contract_id | Não | Número inteiro | `id` do contrato (lista de apoio `courses/contracts`) |
| changed | Não | Booleano | `true` usa a `validity` informada em vez da validade do curso |
| validity | Não | Número inteiro | Validade em meses, quando `changed` é `true` |
| requirement_level_id | Não | Número inteiro | Nível de exigência. Padrão `2` (`required`) |

**Resposta** (201): o último vínculo gravado.

## PUT /training-management/courses/\{course_id\}/roles/\{id\}

Altera um vínculo curso × função. `{id}` é o `id` do vínculo. O curso do
vínculo não muda.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| role_id | Não | Número inteiro | `id` da função |
| contract_id | Não | Número inteiro | `id` do contrato |
| changed | Não | Booleano | `true` usa a `validity` informada; sem ele, volta a valer a validade do curso |
| validity | Não | Número inteiro | Validade em meses |
| requirement_level_id | Não | Número inteiro | Nível de exigência |
| renewal_required | Não | Booleano | Exige renovação |

**Resposta** (200): o vínculo alterado.

## GET /training-management/courses/\{course_id\}/syllabus

Conteúdo programático do curso, pela ordem dos tópicos, salvo se `column`
for informado.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Trecho do conteúdo |
| column | Coluna para ordenar: `order`, `content`, `content_english`, `workload`, `created_at`, `updated_at`, `user_create_name` ou `user_update_name` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de tópicos. Campos: `id`, `course_id`, `order`,
`content`, `content_english`, `workload`, `user_create_name` e
`user_update_name`.

## POST /training-management/courses/\{course_id\}/syllabus

Cadastra um tópico. Com `broken: true`, cada linha de `content` vira um
tópico, em ordem; linhas vazias são descartadas.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| content | **Sim** | Texto | Conteúdo do tópico |
| broken | Não | Booleano | `true` quebra o conteúdo em um tópico por linha |
| content_english | Não | Texto | Conteúdo em inglês |
| workload | Não | Número | Carga horária do tópico |
| order | Não | Número inteiro | Ordem do tópico. Sem ela, entra no fim |

**Resposta** (201): o tópico criado (com `broken`, o último).

## PUT /training-management/courses/\{course_id\}/syllabus/\{id\}

Altera um tópico. `{id}` é o `id` do tópico.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| content | **Sim** | Texto | Conteúdo do tópico |
| content_english | Não | Texto | Conteúdo em inglês |
| workload | Não | Número | Carga horária do tópico |
| order | Não | Número inteiro | Ordem do tópico |

**Resposta** (200): o tópico alterado.

## GET /training-management/courses/\{course_id\}/integrations

Integrações do curso (por exemplo Moodle ou Kognes), com o código do curso no
sistema integrado.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Trecho da descrição, do código ou do nome da integração |
| column | Coluna para ordenar: `integration`, `code`, `description`, `course`, `created_at`, `updated_at`, `user_create_name` ou `user_update_name` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de vínculos. Campos principais: `id`, `course_id`,
`integration_id`, `integration` (nome), `code`, `description` e `course`.

## POST /training-management/courses/\{course_id\}/kognes

:::caution Efeito externo
Cria o curso na plataforma Kognes (API Kognes) e grava o vínculo no KEMIS.
Pelo MCP, esta escrita pede confirmação em duas etapas.
:::

Exporta o curso para a Kognes. Curso que já tem vínculo ativo com a Kognes é
recusado com 422.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| title | **Sim** | Texto (até 200) | Título do curso na Kognes |
| description | Não | Texto | Descrição |
| category | Não | Texto (até 50) | Categoria na Kognes |
| workload_minutes | Não | Número inteiro | Carga horária em minutos (mínimo 1) |
| status | Não | Texto | `RASCUNHO`, `PUBLICADO` ou `ARQUIVADO` |

**Resposta** (201): o vínculo criado, com `code` (id do curso na Kognes) e
`description` (título devolvido pela Kognes).

## Listas de apoio

### GET /training-management/courses/groups

Grupos para o campo `group_id`. Mesmos parâmetros e resposta de
`GET /training-management/groups`, na página [Grupos](./groups.md).

### GET /training-management/courses/instructors

Instrutores ativos para o campo `instructor_id`, em ordem alfabética, sem
paginação. `include_id` mantém na lista um instrutor inativo (o do vínculo em
edição). Campos: `id`, `name`, `email`, `document`, `role`, `designation`,
`inactive`, `company_id` e `company_name`.

### GET /training-management/courses/companies

Empresas do cliente, para o campo `company_id` do vínculo com instrutor.
Aceita `search` e `per_page`. Campos principais: `id`, `name`,
`company_name` e `document`.

### GET /training-management/courses/roles

Funções do cliente, para o campo `role_id`. Aceita `search` (nome, código ou
BCO) e `per_page`. Campos principais: `id`, `role` e `code`.

### GET /training-management/courses/contracts

Contratos do cliente, para o campo `contract_id`. Aceita `search` (número do
contrato ou nome do cliente) e `per_page`. Campos principais: `id` e
`contract`.

Exclusões, envio de arquivos (imagem de fundo do certificado) e ações em massa
desta tela não fazem parte desta referência.
