---
title: Dashboard
slug: /dms/dashboard
sidebar_position: 5
---

# Dashboard

O painel de vencimentos dos arquivos: quantos já venceram e quantos vencem em
30, 60, 90, 120 e 180 dias, no geral, por departamento e por responsável.
Corresponde à tela **Dashboard** do módulo Gestão de documentos. Só entram
arquivos com data de vencimento.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/dms/dashboard/overdues` | Contagem geral de vencimentos |
| GET | `/dms/dashboard/overdues-by-department` | Contagem de vencimentos por departamento |
| GET | `/dms/dashboard/overdues-by-responsible` | Contagem de vencimentos por responsável |
| GET | `/dms/dashboard/filters/departments` | Lista de apoio: departamentos |
| GET | `/dms/dashboard/filters/categories` | Lista de apoio: categorias |
| GET | `/dms/dashboard/filters/responsibles` | Lista de apoio: responsáveis |

## GET /dms/dashboard/overdues

Conta os arquivos do cliente com data de vencimento, por faixa. As faixas não
se sobrepõem: "Due in 60 days" conta os que vencem entre 31 e 60 dias, e assim
por diante.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| category_id | `id` da categoria. Aceita um valor ou uma lista (`category_id[]=1&category_id[]=2`) |
| department_id | `id` do departamento dono do arquivo |
| responsible_id | `id` do usuário responsável pelo arquivo |

**Resposta** (200): um objeto com as contagens.

| Campo | Descrição |
| --- | --- |
| files | Total de arquivos com data de vencimento |
| Overdue | Vencidos (vencimento até agora) |
| Due in 30 days | Vencem em até 30 dias |
| Due in 60 days | Vencem entre 31 e 60 dias |
| Due in 90 days | Vencem entre 61 e 90 dias |
| Due in 120 days | Vencem entre 91 e 120 dias |
| Due in 180 days | Vencem entre 121 e 180 dias |

```json
{
  "files": 120,
  "Overdue": 7,
  "Due in 30 days": 4,
  "Due in 60 days": 3,
  "Due in 90 days": 5,
  "Due in 120 days": 2,
  "Due in 180 days": 6
}
```

Exemplo:

```bash
curl "https://api.kemis.app/dms/dashboard/overdues" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

## GET /dms/dashboard/overdues-by-department

As mesmas contagens, separadas por departamento dono do arquivo, em ordem
alfabética. Só aparecem departamentos com algum arquivo que vence em até 180
dias (ou já vencido).

**Parâmetros de URL**: `category_id`, `department_id` e `responsible_id`, como
em `GET /dms/dashboard/overdues`.

**Resposta** (200): lista de `{ "department": "<nome>", "overdues": { ... } }`,
em que `overdues` tem os campos de `GET /dms/dashboard/overdues`.

## GET /dms/dashboard/overdues-by-responsible

As mesmas contagens, separadas por usuário responsável, em ordem alfabética.
Só aparecem responsáveis com algum arquivo que vence em até 180 dias (ou já
vencido).

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| category_id | `id` da categoria. Aceita um valor ou uma lista |
| department_id | `id` do departamento dono do arquivo |

**Resposta** (200): lista de `{ "responsible": "<nome>", "overdues": { ... } }`,
em que `overdues` tem os campos de `GET /dms/dashboard/overdues`.

## Listas de apoio

### GET /dms/dashboard/filters/departments

Departamentos do cliente, para o filtro `department_id`. Aceita `search`
(trecho do nome), `per_page` e `page`. Campos principais: `id`, `department`,
`code` e `manager_name`.

### GET /dms/dashboard/filters/categories

Categorias do cliente, para o filtro `category_id`. Aceita os mesmos
parâmetros e devolve a mesma resposta de `GET /dms/categories`, descritos em
[Categorias](./categories.md).

### GET /dms/dashboard/filters/responsibles

Usuários que são responsáveis por algum arquivo do cliente, para o filtro
`responsible_id`, em ordem alfabética. Aceita `category_id` e `department_id`
para restringir aos arquivos dessa categoria ou departamento. Resposta (200):
lista de `id` e `name`, sem paginação.

Esta tela só tem consultas: não há exclusões, envio de arquivos nem ações em
massa. Relatórios semanais de vencimento não fazem parte desta referência.
