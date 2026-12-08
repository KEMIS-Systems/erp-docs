---
title: Arquivos
slug: /dms/files
sidebar_position: 3
---

# Arquivos

O cadastro de documentos controlados: título, categoria, departamento dono,
validade e retenção, com responsáveis, departamentos com acesso, arquivos
relacionados, anexos e revisões. Corresponde à tela **Arquivos** do módulo
Gestão de documentos.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/dms/files` | Lista os arquivos |
| GET | `/dms/files/{id}` | Consulta um arquivo |
| GET | `/dms/files/{id}/show-file` | Baixa o conteúdo do arquivo |
| PATCH | `/dms/files/{id}/send-to-sign` | Envia o arquivo para assinatura digital (efeito externo) |
| GET | `/dms/files/{file_id}/attachments` | Lista os anexos do arquivo |
| GET | `/dms/files/{file_id}/revisions` | Lista as revisões do arquivo |
| GET | `/dms/files/{file_id}/relations` | Lista os arquivos relacionados |
| POST | `/dms/files/{file_id}/relations` | Relaciona outro arquivo |
| PUT | `/dms/files/{file_id}/relations/{id}` | Altera uma relação |
| GET | `/dms/files/{file_id}/departments` | Lista os departamentos com acesso ao arquivo |
| POST | `/dms/files/{file_id}/departments` | Dá acesso a departamentos |
| PUT | `/dms/files/{file_id}/departments/{id}` | Altera um vínculo de departamento |
| GET | `/dms/files/{file_id}/responsibles` | Lista os responsáveis do arquivo |
| POST | `/dms/files/{file_id}/responsibles` | Adiciona um responsável (efeito externo) |
| POST | `/dms/files/{file_id}/responsibles/sendmail` | Notifica os responsáveis por e-mail (efeito externo) |
| GET | `/dms/files/categories` | Lista de apoio: categorias |
| GET | `/dms/files/customers` | Lista de apoio: clientes |
| GET | `/dms/files/vendors` | Lista de apoio: fornecedores |
| GET | `/dms/files/{file_id}/departments/departments` | Lista de apoio: departamentos que ainda não têm acesso |
| GET | `/dms/files/{file_id}/responsibles/users` | Lista de apoio: usuários que ainda não são responsáveis |

O `{id}` e o `{file_id}` são o `id` numérico do arquivo. Nas rotas de
sub-recurso, o `{id}` final é o `id` numérico do vínculo (relação ou
departamento). Arquivo de outro cliente devolve 404.

## GET /dms/files

Lista os arquivos do cliente, em ordem alfabética pelo título, salvo se
`column` for informado. Com nível de acesso 1 ou 2 na página, a lista traz só
os arquivos do departamento do usuário, dos departamentos com acesso a ele e
aqueles em que o usuário é responsável. Usuário sem departamento vê os arquivos
que cadastrou e aqueles em que é responsável. O nível 3 vê todos.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Texto livre que busca no título, autor, número do documento, categoria, departamento e nome de quem cadastrou |
| category_id | `id` da categoria. Veja [Categorias](./categories.md) ou a lista de apoio desta página |
| department_id | `id` do departamento dono do arquivo |
| department_name | Nome exato do departamento dono |
| author | Trecho do autor |
| responsable_name | Valor exato do campo `author` |
| customer_vendor_id | `id` do cliente ou fornecedor vinculado ao arquivo |
| not_file_id | `id` de um arquivo a excluir da lista (útil para escolher um arquivo relacionado) |
| expiration_start_date | Vencimento a partir desta data (`AAAA-MM-DD`). Sozinho, compara com "depois de" |
| expiration_end_date | Vencimento até esta data. Sozinho, compara com "antes de". Com os dois, o intervalo inclui as pontas |
| create_start_date | Data de criação do documento (`creation_date`) a partir desta data, com a mesma regra |
| create_end_date | Data de criação do documento até esta data, com a mesma regra |
| column | Coluna para ordenar: `title`, `author`, `document_number`, `category_name`, `department_name`, `company_name`, `customer_vendor_name`, `creation_date`, `expiration_date`, `retention_date`, `validity`, `minium_retention`, `description`, `comments`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de arquivos, direta ou paginada. Campos principais:

| Campo | Descrição |
| --- | --- |
| id | `id` do arquivo |
| title | Título |
| document_number | Número do documento |
| author | Autor |
| category_id, category_name | Categoria |
| department_id, department_name | Departamento dono |
| company_id, company_name | Empresa do grupo, quando houver |
| customer_vendor_id, customer_vendor_name | Cliente ou fornecedor vinculado, quando houver |
| creation_date | Data de criação do documento |
| validity, expiration_date | Validade em meses e data de vencimento |
| minium_retention, retention_date | Retenção mínima em meses e data limite de retenção |
| description, comments | Descrição e observações |
| digital_signature_id | Documento de assinatura digital, quando o arquivo já foi enviado para assinatura |
| responsables_count | Quantidade de responsáveis |
| canEdit | Quantidade de responsáveis com permissão de editar |
| permission | O vínculo do usuário logado como responsável do arquivo (`approve`, `review`, `edit`, `delete`...), ou `null` |
| user_create_name, user_update_name | Quem cadastrou e quem alterou por último |

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 345,
      "title": "Procedimento exemplo",
      "document_number": "PR-001",
      "author": "Autor Exemplo",
      "category_id": 12,
      "category_name": "Categoria exemplo",
      "department_id": 4,
      "department_name": "Departamento exemplo",
      "company_name": null,
      "customer_vendor_name": null,
      "creation_date": "2026-01-15T00:00:00.000000Z",
      "validity": 12,
      "expiration_date": "2027-01-15T00:00:00.000000Z",
      "digital_signature_id": null,
      "responsables_count": 2,
      "canEdit": 1,
      "permission": null,
      "user_create_name": "Usuário Exemplo"
    }
  ],
  "per_page": 20,
  "total": 1
}
```

Exemplo:

```bash
curl "https://api.kemis.app/dms/files?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

## GET /dms/files/\{id\}

Consulta um arquivo.

**Resposta** (200): os campos do arquivo (os mesmos da listagem, sem os nomes
de categoria, departamento, empresa e cliente/fornecedor e sem as contagens),
mais `user_create_name`, `user_update_name`, `permission` e os objetos
`category`, `department`, `upload` (dados do conteúdo enviado: `current_name`,
`size`, `type`) e `digitalSignatureDocument` (documento de assinatura, ou
`null`).

## GET /dms/files/\{id\}/show-file

Baixa o conteúdo do arquivo, com o nome original.

**Resposta** (200): o conteúdo binário do arquivo. Se não houver conteúdo
gravado, a resposta é 204, sem corpo.

## PATCH /dms/files/\{id\}/send-to-sign

:::caution Efeito externo
Cria um documento no módulo de assinatura digital com o conteúdo do arquivo,
cadastra os responsáveis do arquivo como signatários (nome, e-mail e celular),
o usuário logado como observador, e envia o documento ao provedor de
assinatura, que notifica os signatários. Pelo MCP, esta escrita pede
confirmação em duas etapas.
:::

Envia o arquivo para assinatura digital. Não tem corpo. O cliente precisa ter
o pacote de assinaturas ativo, e um arquivo só pode ser enviado uma vez: o
`digital_signature_id` passa a apontar para o documento criado.

**Resposta** (200): `{ "message": "Documento enviado para assinatura com sucesso" }`.

**Erros**: 400 se o cliente não tiver o pacote de assinaturas ativo ou se o
arquivo já tiver sido enviado; 404 se o arquivo não existir.

## GET /dms/files/\{file_id\}/attachments

Lista os anexos do arquivo. Sem `column`, a ordem é a do banco.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Trecho do título do anexo |
| column | Coluna para ordenar: `title`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de anexos, direta ou paginada, com `id`, `file_id`,
`title`, `upload_id`, `upload` (nome original, tamanho e tipo do conteúdo),
`created_at`, `updated_at`, `user_create_name` e `user_update_name`.

## GET /dms/files/\{file_id\}/revisions

Lista as revisões do arquivo. A revisão `master` (revisão `0`) guarda a versão
original, criada automaticamente na primeira revisão. Sem `column`, a ordem é
a do banco.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Trecho do título do arquivo. Como todas as revisões são do mesmo arquivo, devolve todas ou nenhuma |
| column | Coluna para ordenar: `revision`, `revision_date`, `expiration_date`, `description`, `master`, `file`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de revisões, direta ou paginada, com `id`,
`file_id`, `file` (título do arquivo), `revision`, `revision_date`,
`expiration_date`, `description`, `master`, `upload_id`,
`digital_signature_id`, `created_at`, `updated_at`, `user_create_name` e
`user_update_name`.

## GET /dms/files/\{file_id\}/relations

Lista os arquivos relacionados a este. Sem `column`, a ordem é a do banco.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Trecho do título do arquivo relacionado |
| column | Coluna para ordenar: `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de relações, direta ou paginada, com `id` (da
relação), `master_file_id` (este arquivo), `related_file_id`, `file` (o
arquivo relacionado, com `department` e `category`), `created_at`,
`updated_at`, `user_create_name` e `user_update_name`.

## POST /dms/files/\{file_id\}/relations

Relaciona outro arquivo a este. Para escolher o arquivo, use `GET /dms/files`
com `not_file_id` igual a este arquivo.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| related_file_id | **Sim** | Número inteiro | `id` do arquivo relacionado. Deve ser um arquivo do cliente |

**Resposta** (201): a lista de relações do arquivo, já com a nova (sem
paginação).

## PUT /dms/files/\{file_id\}/relations/\{id\}

Troca o arquivo de uma relação. O `{id}` é o `id` da relação.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| related_file_id | Não | Número inteiro | `id` do novo arquivo relacionado. Deve ser um arquivo do cliente |

**Resposta** (200): a relação alterada.

## GET /dms/files/\{file_id\}/departments

Lista os departamentos, além do departamento dono, que têm acesso ao arquivo.
Sem `column`, a ordem é a do banco.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| column | Coluna para ordenar: `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de vínculos, direta ou paginada, com `id` (do
vínculo), `file_id`, `department_id`, `department` (objeto do departamento),
`created_at`, `updated_at`, `user_create_name` e `user_update_name`.

## POST /dms/files/\{file_id\}/departments

Dá acesso ao arquivo a um ou mais departamentos. Um vínculo removido antes é
restaurado em vez de duplicado.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| department_id | **Sim** | Lista de números inteiros | `id` dos departamentos. Cada um deve ser do cliente. A lista de apoio desta página traz os que ainda não têm acesso |

**Resposta** (201): sem conteúdo relevante (`null`). Consulte a listagem para
ver os vínculos.

## PUT /dms/files/\{file_id\}/departments/\{id\}

Troca o departamento de um vínculo. O `{id}` é o `id` do vínculo.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| department_id | Não | Número inteiro | `id` do novo departamento. Deve ser do cliente |

**Resposta** (200): o vínculo alterado.

## GET /dms/files/\{file_id\}/responsibles

Lista os responsáveis do arquivo e o que cada um deve fazer. Sem `column`, a
ordem é a do banco.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Trecho do nome do usuário responsável |
| column | Coluna para ordenar: `approve`, `approved`, `approved_at`, `review`, `reviewed`, `reviewed_at`, `edit`, `delete`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de responsáveis, direta ou paginada. Campos
principais:

| Campo | Descrição |
| --- | --- |
| id | `id` do vínculo de responsável |
| file_id, user_id | Arquivo e usuário |
| user | Objeto do usuário responsável |
| approve, review | Se o responsável deve aprovar e se deve revisar |
| approved, approved_at | Resultado da aprovação (`true`, `false` ou `null` enquanto pendente) e quando foi aprovado |
| reviewed, reviewed_at | Revisão feita (`true` ou `null` enquanto pendente) e quando |
| edit, delete | Se o responsável pode editar e apagar o arquivo |
| user_create_name, user_update_name | Quem cadastrou e quem alterou por último |

A aprovação e a revisão são feitas pelo próprio responsável na tela
[Para análise](./for-analysis.md).

## POST /dms/files/\{file_id\}/responsibles

:::caution Efeito externo
Envia ao usuário adicionado o e-mail "KEMIS ERP - Solicitado Aprovar / Revisar
Documentos". O e-mail sai também quando o usuário já tinha sido responsável e
é readicionado. Pelo MCP, esta escrita pede confirmação em duas etapas.
:::

Adiciona um usuário como responsável do arquivo. Se o usuário já foi
responsável e foi removido, o vínculo é restaurado com os valores enviados.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| user_id | **Sim** | Número inteiro | `id` do usuário. Deve ser do cliente. A lista de apoio desta página traz os que ainda não são responsáveis |
| approve | Não | Booleano | Deve aprovar o arquivo. Padrão `false` |
| review | Não | Booleano | Deve revisar o arquivo. Padrão `false` |
| edit | Não | Booleano | Pode editar o arquivo. Padrão `false` |
| delete | Não | Booleano | Pode apagar o arquivo. Padrão `false` |

**Resposta** (201): a lista de responsáveis do arquivo, já com o novo (sem
paginação).

## POST /dms/files/\{file_id\}/responsibles/sendmail

:::caution Efeito externo
Reenvia o e-mail "KEMIS ERP - Solicitado Aprovar / Revisar Documentos" aos
responsáveis do arquivo que a regra do sistema seleciona. Pelo MCP, esta
escrita pede confirmação em duas etapas.
:::

Notifica os responsáveis do arquivo. Não tem corpo.

**Resposta** (201): sem conteúdo relevante (`null`).

## Listas de apoio

### GET /dms/files/categories

Categorias do cliente, para o filtro `category_id`. Aceita os mesmos
parâmetros e devolve a mesma resposta de `GET /dms/categories`, descritos em
[Categorias](./categories.md).

### GET /dms/files/customers e GET /dms/files/vendors

Clientes e fornecedores do cliente logado, para o filtro `customer_vendor_id`.
É a mesma listagem das telas Clientes e Fornecedores do módulo Administrativo:
`customers` traz só os registros marcados como cliente e `vendors` só os
marcados como fornecedor. Aceita `search` (nome, razão social ou documento),
`per_page` e `page`. Use o `id` de cada registro.

### GET /dms/files/\{file_id\}/departments/departments

Departamentos do cliente que ainda não têm acesso a este arquivo, para o campo
`department_id`. Aceita `search` (trecho do nome), `per_page` e `page`. Campos
principais: `id`, `department`, `code`, `manager_id` e `manager_name`.

### GET /dms/files/\{file_id\}/responsibles/users

Usuários do cliente que ainda não são responsáveis por este arquivo, para o
campo `user_id`. Aceita `search` (nome, e-mail, celular, grupo de acesso ou
departamento), `per_page` e `page`. Campos principais: `id`, `name`, `email`,
`cellphone`, `department_name` e `access_group`.

Criação e alteração do arquivo, de anexos e de revisões (envio de arquivo),
exclusões e ações em massa desta tela não fazem parte desta referência.
