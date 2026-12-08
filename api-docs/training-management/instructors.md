---
title: Instrutores
slug: /training-management/instructors
sidebar_position: 3
---

# Instrutores

Cadastro central dos instrutores que assinam os certificados dos cursos.
Corresponde à tela **Instrutores** do módulo Gestão de Treinamentos. O
instrutor é vinculado a cada curso na página [Cursos](./courses.md). Não há
exclusão: o instrutor sai de uso por inativação.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/training-management/instructors` | Lista os instrutores |
| POST | `/training-management/instructors` | Cadastra um instrutor |
| GET | `/training-management/instructors/{id}` | Consulta um instrutor |
| POST | `/training-management/instructors/{id}` | Altera um instrutor |
| PATCH | `/training-management/instructors/{id}/status` | Ativa ou inativa um instrutor |
| PATCH | `/training-management/instructors/{id}/signature-link` | Gera o link público para o instrutor cadastrar a assinatura |
| GET | `/training-management/instructors/{id}/courses` | Lista os cursos em que o instrutor está ativo |
| GET | `/training-management/instructors/companies` | Lista de apoio: empresas do cliente |

## GET /training-management/instructors

Lista os instrutores do cliente, em ordem alfabética pelo nome, salvo se
`column` for informado.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Texto livre que busca no nome, e-mail, documento, cargo, designação e empresa |
| inactive | `1` só inativos, `0` só ativos. Vazio traz todos |
| column | Coluna para ordenar: `name`, `email`, `document`, `role`, `designation`, `company_name`, `courses_count`, `inactive`, `upload_id`, `created_at`, `updated_at`, `user_create_name` ou `user_update_name` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de instrutores, direta ou paginada. Campos
principais: `id`, `name`, `email`, `document`, `role` (cargo), `designation`,
`company_id`, `company_name`, `inactive`, `upload_id` (assinatura cadastrada,
quando houver), `signed_at`, `token_expires_at`, `courses_count` (cursos com
vínculo vigente), `user_create_name` e `user_update_name`.

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 7,
      "name": "Instrutor Exemplo",
      "email": "instrutor@exemplo.com",
      "document": "CREA 0000",
      "role": "Engenheiro de segurança",
      "designation": "Responsável técnico",
      "company_id": null,
      "company_name": null,
      "inactive": false,
      "upload_id": 301,
      "courses_count": 3
    }
  ],
  "per_page": 20,
  "total": 1
}
```

Exemplo:

```bash
curl "https://api.kemis.app/training-management/instructors?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

## POST /training-management/instructors

Cadastra um instrutor. A imagem da assinatura é opcional e não faz parte
desta referência: o instrutor pode cadastrá-la pelo link gerado em
`signature-link`.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| name | **Sim** | Texto (até 255) | Nome do instrutor |
| email | **Sim** | E-mail (até 255) | Único entre os instrutores do cliente. É gravado em minúsculas |
| company_id | Não | Número inteiro | `id` da empresa do instrutor (lista de apoio desta página). Com empresa no cadastro, ela vale para todos os cursos do instrutor |
| role | Não | Texto (até 255) | Cargo |
| designation | Não | Texto (até 255) | Designação que aparece no certificado |
| document | Não | Texto (até 255) | Documento ou registro profissional |
| inactive | Não | Booleano | `true` cadastra já inativo |

**Resposta** (201): o instrutor criado, com o `id`.

## GET /training-management/instructors/\{id\}

Consulta um instrutor. `{id}` é o `id` numérico do instrutor.

**Resposta** (200): o cadastro do instrutor, com os campos da tabela do
cadastro, `upload_id`, `signed_at` e `token_expires_at`. Instrutor de outro
cliente devolve 404.

## POST /training-management/instructors/\{id\}

Altera um instrutor. A alteração usa POST, não PUT. Envie `name` e `email`
sempre; os demais campos só mudam quando enviados.

**Corpo** (JSON): os mesmos campos do cadastro. A unicidade do `email`
desconsidera o próprio instrutor.

Quando o instrutor passa a ter empresa (`company_id`), a empresa escolhida em
cada vínculo com curso é apagada: passa a valer a do cadastro.

**Resposta** (200): o instrutor alterado.

## PATCH /training-management/instructors/\{id\}/status

Ativa ou inativa o instrutor. Instrutor inativo não pode ser vinculado a novos
cursos.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| inactive | **Sim** | Booleano | `true` inativa, `false` ativa |

**Resposta** (200): o instrutor alterado.

## PATCH /training-management/instructors/\{id\}/signature-link

Gera um token para a página pública em que o instrutor cadastra a própria
assinatura. O token vale 7 dias. Gerar um novo link pede nova assinatura:
`signed_at` volta a ficar vazio. Nada é enviado ao instrutor; quem gera o link
o repassa.

Sem corpo.

**Resposta** (200): `token` e `expires_at`.

## GET /training-management/instructors/\{id\}/courses

Cursos em que o instrutor tem vínculo vigente hoje (vínculo e curso não
excluídos, dentro do período `start_date`–`end_date`, quando houver).

**Resposta** (200): lista, em ordem alfabética do curso. Campos: `id` (do
vínculo), `course_id`, `course`, `code`, `workload`, `validity`, `order`,
`start_date` e `end_date`.

## Listas de apoio

### GET /training-management/instructors/companies

Empresas do cliente, para o campo `company_id`. Aceita `search` (nome, razão
social ou documento) e `per_page`. Campos principais: `id`, `name`,
`company_name` e `document`.

Exclusões, envio de arquivos e ações em massa desta tela não fazem parte
desta referência.
