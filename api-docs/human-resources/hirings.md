---
title: Contratações
slug: /human-resources/hirings
sidebar_position: 8
---

# Contratações

As contratações em andamento: o candidato, a categoria funcional prevista e os arquivos pedidos a ele.
Corresponde à tela **Contratações** do módulo Recursos Humanos. Cada contratação tem um `hash`, que dá
acesso ao portal onde o candidato completa os dados e envia os arquivos.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/human-resources/hirings` | Lista as contratações |
| POST | `/human-resources/hirings` | Cadastra uma contratação |
| PUT | `/human-resources/hirings/{id}` | Altera uma contratação |
| GET | `/human-resources/hirings/{hiring_id}/files` | Lista os arquivos da contratação |
| GET | `/human-resources/hirings/{hiring_id}/show-file/{file_id}` | Baixa um arquivo da contratação |
| GET | `/human-resources/hirings/roles` | Lista de apoio: categorias funcionais |
| GET | `/human-resources/hirings/file-types` | Lista de apoio: categorias de arquivos |
| GET | `/human-resources/hirings/statuses` | Lista de apoio: situações da contratação |

O `{id}` e o `{hiring_id}` são o `id` numérico da contratação. O `{file_id}` é o `id` numérico do arquivo da
contratação.

## GET /human-resources/hirings

Lista as contratações do cliente.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome e no e-mail do candidato, na situação e na categoria funcional |
| role_id | `id` da categoria funcional |
| status_id | `id` da situação da contratação |
| employee_id | `id` do colaborador gerado pela contratação |
| column | Coluna para ordenar: `name`, `document`, `passport`, `email`, `phone`, `cellphone`, `birth_date`, `role`, `employee`, `zip_code`, `street`, `neighborhood`, `city`, `state`, `observation`, `guidelines`, `about_me`, `hash`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista, direta ou paginada. Campos principais: `id`, `hash`, `name`, `document`, `email`,
`cellphone`, `role_id`, `role`, `status_id`, `employee_id`, `employee` (nome do colaborador gerado),
`observation`, `guidelines` e `user_update_name`.

Pelo MCP, a listagem mascara CPF, telefone e e-mail.

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 301,
      "hash": "AbCdEfGhIjKlMnOpQrSt",
      "name": "Candidato Exemplo",
      "document": "000.000.000-00",
      "email": "candidato@exemplo.com",
      "role_id": 31,
      "role": "Função Exemplo",
      "status_id": 1,
      "employee_id": null,
      "employee": null
    }
  ],
  "per_page": 20,
  "total": 1
}
```

Exemplo:

```bash
curl "https://api.kemis.app/human-resources/hirings?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

## POST /human-resources/hirings

Cadastra uma contratação. O sistema gera o `hash` de acesso ao portal e, para cada categoria em
`file_types`, cria um arquivo pendente na contratação. Não envia mensagem ao candidato.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| name | **Sim** | Texto | Nome do candidato |
| role_id | **Sim** | Número inteiro | `id` da categoria funcional do cliente. Veja `GET /human-resources/hirings/roles` |
| document | Não | Texto | CPF válido. É gravado formatado |
| file_types | Não | Lista de números inteiros | `id` das categorias de arquivos pedidas ao candidato. Veja `GET /human-resources/hirings/file-types` |
| status_id | Não | Número inteiro | `id` da situação. Veja `GET /human-resources/hirings/statuses` |
| email | Não | Texto | E-mail |
| cellphone, phone | Não | Texto | Celular e telefone |
| passport | Não | Texto | Passaporte |
| birth_date | Não | Data | Nascimento |
| zip_code, street, neighborhood, city, state | Não | Texto | Endereço |
| observation | Não | Texto | Observação interna |
| guidelines | Não | Texto | Orientações ao candidato |
| about_me | Não | Texto | Apresentação do candidato |

**Resposta** (201): a contratação criada, com o `id` e o `hash`.

## PUT /human-resources/hirings/\{id\}

Altera uma contratação. Aceita os mesmos campos da criação; `name` e `role_id` continuam obrigatórios. O
`hash` e o colaborador gerado não mudam por esta chamada. Para cada categoria em `file_types`, o arquivo da
contratação daquela categoria é mantido ou criado, se ainda não existir.

**Resposta** (200): a contratação alterada.

## GET /human-resources/hirings/\{hiring_id\}/files

Lista os arquivos da contratação.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca na categoria de arquivo e no nome do candidato |
| file_type_id | `id` da categoria de arquivo |
| column | Coluna para ordenar: `file_type`, `description`, `expiration_date`, `matrix`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista, direta ou paginada. Campos principais: `id`, `hiring_id`, `file_type_id`,
`file_type`, `description`, `expiration_date`, `upload_id` (vazio quando o candidato ainda não enviou),
`matrix` (maior que zero quando a categoria é exigida pela categoria funcional da contratação) e o objeto
`upload`.

## GET /human-resources/hirings/\{hiring_id\}/show-file/\{file_id\}

Baixa o arquivo da contratação.

Pelo MCP, o download é recusado quando a categoria do arquivo está ligada a exame.

**Resposta** (200): o arquivo, para download. Arquivo ainda não enviado devolve 204; contratação ou arquivo
de outro cliente devolve 404.

## Listas de apoio

### GET /human-resources/hirings/roles

Categorias funcionais do cliente, para `role_id`. Mesmos parâmetros de `GET /human-resources/roles`, descritos
em [Categorias funcionais](./roles.md).

### GET /human-resources/hirings/file-types

Categorias de arquivos do cliente, para `file_types`. Mesmos parâmetros de `GET /human-resources/file-types`,
descritos em [Categorias de arquivos](./file-types.md).

### GET /human-resources/hirings/statuses

Situações possíveis da contratação, para `status_id`.

Exclusões e envio de arquivos desta tela não fazem parte desta referência.
