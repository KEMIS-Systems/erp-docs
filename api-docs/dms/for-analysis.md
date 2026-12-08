---
title: Para análise
slug: /dms/for-analysis
sidebar_position: 4
---

# Para análise

A fila de arquivos que aguardam revisão ou aprovação de um responsável. Cada
item é um vínculo de responsável (cadastrado na tela [Arquivos](./files.md))
com revisão ou aprovação pendente. Corresponde à tela **Para análise** do
módulo Gestão de documentos.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/dms/for-analysis` | Lista os itens pendentes de análise |
| GET | `/dms/for-analysis/{id}/view` | Baixa o conteúdo do arquivo em análise |
| PATCH | `/dms/for-analysis/{id}/review` | Marca o arquivo como revisado |
| PATCH | `/dms/for-analysis/{id}/approve` | Aprova o arquivo |
| PATCH | `/dms/for-analysis/{id}/deny` | Reprova o arquivo |

O `{id}` é o `id` numérico do vínculo de responsável (o `id` de cada item da
listagem), não o `id` do arquivo.

## GET /dms/for-analysis

Lista os vínculos de responsável que têm aprovação ou revisão pedida
(`approve` ou `review` verdadeiro) e ainda não foram concluídos (`reviewed` ou
`approved` sem valor). Com nível de acesso 1 ou 2 na página, a lista traz só
os itens do usuário logado; o nível 3 vê os de todos os usuários do cliente.
A ordem é a do banco.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| department_id | `id` do departamento dono do arquivo |
| category_id | `id` da categoria do arquivo. Veja [Categorias](./categories.md) |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de itens, direta ou paginada. Campos principais:

| Campo | Descrição |
| --- | --- |
| id | `id` do vínculo de responsável, usado nas rotas desta página |
| file_id | `id` do arquivo |
| user_id, user | `id` e nome do responsável |
| approve, review | Se foi pedida aprovação e se foi pedida revisão |
| approved, approved_at | Resultado da aprovação (`true`, `false` ou `null`) e quando foi aprovado |
| reviewed, reviewed_at | Revisão feita (`true` ou `null`) e quando |
| title, author | Título e autor do arquivo |
| category_id, category | Categoria do arquivo |
| department_id, department | Departamento dono do arquivo |
| creation_date, validity, minium_retention | Data de criação, validade e retenção mínima (meses) do arquivo |
| user_create_name, user_update_name | Quem cadastrou e quem alterou o arquivo por último |

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 88,
      "file_id": 345,
      "user_id": 21,
      "user": "Usuário Exemplo",
      "approve": 1,
      "review": 1,
      "approved": null,
      "reviewed": null,
      "title": "Procedimento exemplo",
      "author": "Autor Exemplo",
      "category_id": 12,
      "category": "Categoria exemplo",
      "department_id": 4,
      "department": "Departamento exemplo",
      "creation_date": "2026-01-15",
      "user_create_name": "Usuário Exemplo"
    }
  ],
  "per_page": 20,
  "total": 1
}
```

Exemplo:

```bash
curl "https://api.kemis.app/dms/for-analysis?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

## GET /dms/for-analysis/\{id\}/view

Baixa o conteúdo do arquivo ligado ao vínculo, com o nome original. Não há
consulta em JSON de um item: os dados vêm da listagem e, se preciso, de
`GET /dms/files/{id}` na página [Arquivos](./files.md).

**Resposta** (200): o conteúdo binário do arquivo. Sem conteúdo gravado, 404
com `{ "message": "File not found." }`.

## PATCH /dms/for-analysis/\{id\}/review

Marca o arquivo como revisado pelo responsável e grava a data e hora em
`reviewed_at`. Não tem corpo. Só o próprio usuário do vínculo pode revisar.

**Resposta** (200): `{ "message": "File reviewed successfully." }`. 403 se o
vínculo for de outro usuário.

## PATCH /dms/for-analysis/\{id\}/approve

Aprova o arquivo: `approved` passa a `true` e `approved_at` recebe a data e
hora. Não tem corpo. Só o próprio usuário do vínculo pode aprovar.

**Resposta** (200): `{ "message": "File approved successfully." }`. 403 se o
vínculo for de outro usuário.

## PATCH /dms/for-analysis/\{id\}/deny

Reprova o arquivo: `approved` passa a `false`. Não tem corpo. Só o próprio
usuário do vínculo pode reprovar.

**Resposta** (200): `{ "message": "File denied successfully." }`. 403 se o
vínculo for de outro usuário.

Exclusões, envio de arquivos e ações em massa não existem nesta tela.
