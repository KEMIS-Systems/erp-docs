---
title: Dashboard
slug: /administrative/dashboard
sidebar_position: 11
---

# Dashboard

Indicadores de fornecedores, clientes e arquivos do módulo Administrativo. Corresponde à tela
**Dashboard** do módulo Administrativo, com as abas Fornecedores, Clientes e Arquivos. Cada
número da tela tem uma listagem (drilldown) com os registros que o compõem.

Todos os endpoints desta página só leem dados. Relatórios em Excel e o relatório semanal não
fazem parte desta referência.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/administrative/dashboard/vendors` | Fornecedores (listagem) |
| GET | `/administrative/dashboard/vendors/vendor-statuses` | Fornecedores por status |
| GET | `/administrative/dashboard/vendors/file-statuses` | Arquivos de fornecedores por status |
| GET | `/administrative/dashboard/vendors/maturities` | Arquivos de fornecedores por faixa de vencimento |
| GET | `/administrative/dashboard/vendors/file-maturities` | Arquivos de fornecedores por vencimento (formato antigo) |
| GET | `/administrative/dashboard/vendors/files` | Arquivos de fornecedores (drilldown) |
| GET | `/administrative/dashboard/customers/indicators` | Indicadores de clientes |
| GET | `/administrative/dashboard/customers/by-state` | Clientes por UF |
| GET | `/administrative/dashboard/customers/by-city` | Clientes por cidade |
| GET | `/administrative/dashboard/customers` | Clientes (drilldown) |
| GET | `/administrative/dashboard/customers/file-maturities` | Arquivos de clientes por faixa de vencimento |
| GET | `/administrative/dashboard/customers/files` | Arquivos de clientes (drilldown) |
| GET | `/administrative/dashboard/files` | Arquivos de clientes e fornecedores |
| GET | `/administrative/dashboard/filters/categories` | Lista de apoio: categorias |
| GET | `/administrative/dashboard/filters/classifications` | Lista de apoio: classificações |
| GET | `/administrative/dashboard/filters/vendors-statuses` | Lista de apoio: status de fornecedor |
| GET | `/administrative/dashboard/filters/file-types` | Lista de apoio: tipos de arquivo |
| GET | `/administrative/dashboard/filters/file-statuses` | Lista de apoio: status de arquivo |
| GET | `/administrative/dashboard/filters/responsibles` | Lista de apoio: usuários responsáveis |

Para autenticação, formato de respostas, paginação e erros, veja
[Autenticação](../authentication.md) e [Convenções](../conventions.md).

## Filtros das abas

As abas Fornecedores e Clientes aceitam os filtros do cadastro de clientes e fornecedores, como
parâmetros de URL:

| Parâmetro | Descrição |
| --- | --- |
| name | Trecho do nome ou do nome fantasia |
| category_id | `id` da categoria |
| classification_id | `id` da classificação |
| vendor_status_id | `id` do status de fornecedor (também aceito como `supplier_status_id`) |
| has_supplier | `1` só cadastros com conta no Portal do Fornecedor; `0` só os sem conta |
| representative_id | `id` do usuário responsável |

Nas faixas de vencimento e nos drilldowns de arquivo, `name` filtra pelo nome, nome fantasia ou
documento do cliente ou fornecedor.

## Fornecedores

### GET /administrative/dashboard/vendors

Lista de fornecedores. Mesmos parâmetros e campos de `GET /administrative/vendors` (veja
[Fornecedores](./vendors.md)).

```bash
curl "https://api.kemis.app/administrative/dashboard/vendors?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

### GET /administrative/dashboard/vendors/vendor-statuses

Quantos fornecedores há em cada status. Aceita os filtros das abas e `search`.

**Resposta** (200): lista com `id`, `status` e `total`. O primeiro item é sempre
`{"id": 0, "status": "Total", "total": n}`, com o total de fornecedores sem filtro.

```json
[
  { "id": 0, "status": "Total", "total": 40 },
  { "id": 1, "status": "Status Exemplo", "total": 25 },
  { "id": 2, "status": "Outro status Exemplo", "total": 15 }
]
```

### GET /administrative/dashboard/vendors/file-statuses

Quantos arquivos de fornecedores há em cada status de arquivo. Aceita os filtros das abas e os
filtros de arquivo de `GET /administrative/vendor-hub` (por exemplo `file_type_id`,
`start_date` e `end_date`). Arquivos privados só contam para quem tem nível 3.

**Resposta** (200): lista com `id`, `status` e `total`.

### GET /administrative/dashboard/vendors/maturities

Arquivos de fornecedores por faixa de vencimento. As faixas não se sobrepõem: a soma é o total
de arquivos com vencimento. Aceita os filtros das abas e os filtros de arquivo (as datas da tela
não entram: cada faixa usa a própria).

**Resposta** (200): objeto com a contagem de cada faixa:

| Chave | Faixa de `due_date` |
| --- | --- |
| `overdue` | Antes de hoje |
| `due_30` | De hoje até 30 dias |
| `due_60` | De 31 a 60 dias |
| `due_90` | De 61 a 90 dias |
| `in_day` | A partir de 91 dias |

### GET /administrative/dashboard/vendors/file-maturities

Formato antigo do gráfico de vencimentos, com faixas sobrepostas e chaves `In Day`, `Overdue`,
`Due in 30 days`, `Due in 60 days` e `Due in 90 days`. Prefira
`GET /administrative/dashboard/vendors/maturities`.

### GET /administrative/dashboard/vendors/files

Drilldown: os arquivos de fornecedores que compõem um número da aba.

**Parâmetros de URL**: os filtros das abas, os filtros e a ordenação de
`GET /administrative/vendor-hub` e mais:

| Parâmetro | Descrição |
| --- | --- |
| maturity | Faixa de vencimento: `overdue`, `due_30`, `due_60`, `due_90` ou `in_day`. Substitui `start_date` e `end_date` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): a mesma listagem de arquivos de `GET /administrative/vendor-hub` (veja
[Central de Fornecedores](./vendor-hub.md)).

## Clientes

### GET /administrative/dashboard/customers/indicators

Cartões de indicadores de clientes. Aceita os filtros das abas e `search` (nome, nome fantasia
e documento).

**Resposta** (200): lista de `{ "key", "total" }` com as chaves `total`, `with_contacts`,
`without_contacts`, `with_files` (com arquivo anexado), `without_files`, `with_contracts` (com
contrato vigente: ativo e sem término ou com término de hoje em diante) e
`without_contracts`. Cada par com/sem soma o total.

```json
[
  { "key": "total", "total": 18 },
  { "key": "with_contacts", "total": 12 },
  { "key": "without_contacts", "total": 6 },
  { "key": "with_files", "total": 9 },
  { "key": "without_files", "total": 9 },
  { "key": "with_contracts", "total": 7 },
  { "key": "without_contracts", "total": 11 }
]
```

### GET /administrative/dashboard/customers/by-state

Clientes por UF, para o gráfico. Aceita os filtros das abas e `search`.

**Resposta** (200): lista com `state` (UF em maiúsculas, ou `null` quando não informada) e
`total`, do maior para o menor.

### GET /administrative/dashboard/customers/by-city

Clientes por cidade e UF, para a tabela. Aceita os filtros das abas.

**Parâmetros de URL** (além dos filtros das abas)

| Parâmetro | Descrição |
| --- | --- |
| search | Busca na cidade e na UF |
| column | Coluna para ordenar: `state`, `city`, `total` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista com `state`, `city` e `total`. Sem `column`, a ordem é do maior total
para o menor.

### GET /administrative/dashboard/customers

Drilldown: os clientes que compõem um indicador ou uma localidade.

**Parâmetros de URL** (além dos filtros das abas)

| Parâmetro | Descrição |
| --- | --- |
| search | Busca em nome, nome fantasia e documento |
| indicator | Uma das chaves de indicador: `with_contacts`, `without_contacts`, `with_files`, `without_files`, `with_contracts`, `without_contracts` |
| state | UF. Use `__empty__` para clientes sem UF |
| city | Cidade. Use `__empty__` para clientes sem cidade |
| column | Coluna para ordenar: `name`, `document`, `email`, `phonenumber`, `city`, `state`, `contacts_count`, `files_count`, `contracts_count`, `created_at` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de clientes com os campos do cadastro (veja
[Clientes](./customers.md)), os objetos `category`, `classification` e `status`, as contagens
`contacts_count`, `files_count` (arquivos com anexo) e `contracts_count` (contratos vigentes) e
os nomes de quem criou e alterou. Sem `column`, a ordem é pelo nome.

### GET /administrative/dashboard/customers/file-maturities

Arquivos de clientes por faixa de vencimento. Mesmo formato e mesmas faixas de
`GET /administrative/dashboard/vendors/maturities`.

### GET /administrative/dashboard/customers/files

Drilldown dos arquivos de clientes. Mesmos parâmetros e resposta de
`GET /administrative/dashboard/vendors/files`, restrito a clientes.

## Arquivos

### GET /administrative/dashboard/files

Arquivos de clientes e fornecedores do cliente. Aceita os filtros e a ordenação de
`GET /administrative/vendor-hub` e também `vendor=1` (só fornecedores) e `customer=1` (só
clientes). Arquivos privados só aparecem para quem tem nível 3.

**Resposta** (200): a mesma listagem de arquivos de `GET /administrative/vendor-hub` (veja
[Central de Fornecedores](./vendor-hub.md)).

## Listas de apoio

Sem `per_page`, devolvem a lista direta. Todas aceitam `search`.

| Caminho | Conteúdo |
| --- | --- |
| `GET /administrative/dashboard/filters/categories` | Categorias (`id`, `category`), para `category_id` |
| `GET /administrative/dashboard/filters/classifications` | Classificações (`id`, `classification`), para `classification_id` |
| `GET /administrative/dashboard/filters/vendors-statuses` | Status de fornecedor (`id`, `status`), para `vendor_status_id` |
| `GET /administrative/dashboard/filters/file-types` | Tipos de arquivo (`id`, `type`), para `file_type_id` |
| `GET /administrative/dashboard/filters/file-statuses` | Status de arquivo (`id`, `status`) com a quantidade de arquivos, para `file_status_id` |
| `GET /administrative/dashboard/filters/responsibles` | Usuários do cliente, para `representative_id`. Aceita também `name` e `email` |

Exclusões, envio de arquivos e ações em massa desta tela não fazem parte desta referência.
