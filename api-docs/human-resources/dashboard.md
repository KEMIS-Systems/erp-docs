---
title: Dashboard
slug: /human-resources/dashboard
sidebar_position: 11
---

# Dashboard

Os indicadores do módulo Recursos Humanos: colaboradores, vencimento de arquivos, conformidade das matrizes
de treinamentos e de exames e agendamentos de exames. Corresponde à tela **Dashboard** do módulo Recursos
Humanos. Todas as chamadas são de leitura.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/human-resources/dashboard/employees` | Lista os colaboradores não desligados |
| GET | `/human-resources/dashboard/employees/count` | Conta os colaboradores |
| GET | `/human-resources/dashboard/employees/departments` | Colaboradores por departamento |
| GET | `/human-resources/dashboard/employees/status` | Colaboradores por situação |
| GET | `/human-resources/dashboard/employees/roles` | Colaboradores por categoria funcional |
| GET | `/human-resources/dashboard/files/employees-maturities` | Arquivos de colaboradores por faixa de vencimento |
| GET | `/human-resources/dashboard/trainings-matrix` | Lista a matriz de treinamentos dos colaboradores |
| GET | `/human-resources/dashboard/trainings-matrix/compliance-metrics` | Conformidade de treinamentos: totais |
| GET | `/human-resources/dashboard/trainings-matrix/compliance-employee-metrics` | Conformidade de treinamentos por situação |
| GET | `/human-resources/dashboard/medical-examinations-matrix/compliance-metrics` | Conformidade de exames: totais |
| GET | `/human-resources/dashboard/medical-examinations-matrix/compliance-employee-metrics` | Conformidade de exames por situação |
| GET | `/human-resources/dashboard/schedules` | Lista os agendamentos de exames |
| GET | `/human-resources/dashboard/schedules/by-types` | Agendamentos por tipo de exame |
| GET | `/human-resources/dashboard/schedules/by-statuses` | Agendamentos por situação |

## GET /human-resources/dashboard/employees

Lista os colaboradores do cliente, sem os desligados. Aceita os mesmos parâmetros e devolve a mesma resposta
de `GET /human-resources/employees`, descritos em [Colaboradores](./employees.md).

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 5012,
      "name": "Colaborador Exemplo",
      "enroll": "00042",
      "role_name": "Função Exemplo",
      "department": "Departamento Exemplo",
      "status": "Ativo"
    }
  ],
  "per_page": 20,
  "total": 1
}
```

Exemplo:

```bash
curl "https://api.kemis.app/human-resources/dashboard/employees?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

## GET /human-resources/dashboard/employees/count

Conta os colaboradores que atendem aos filtros. Aceita os filtros de `GET /human-resources/employees`; não
envie `per_page`, senão a contagem é só da página.

**Resposta** (200): um número.

## GET /human-resources/dashboard/employees/departments, /status e /roles

Agrupam os colaboradores do cliente por departamento, por situação ou por categoria funcional. Departamentos
e categorias funcionais contam só os não desligados; a contagem por situação inclui todas as situações.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| status_id | `id` da situação do colaborador (aceita lista) |
| department_id | `id` do departamento |
| company_id | `id` da empresa |
| cost_center_id | `id` do centro de custo |
| role_id | `id` da categoria funcional (aceita lista) |
| contract_id | `id` do contrato: principal ou vinculado ao colaborador |
| manager_id | `id` do gestor |
| sex | Sexo |
| driver_license_category | Categoria da CNH |
| driver_license_expiration_date_start, driver_license_expiration_date_end | Faixa de vencimento da CNH |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista com `total` (quantidade de colaboradores) e, conforme o agrupamento: `id`,
`department`, `code` e `manager_name` (departamentos); `id` e `status` (situação); `id` e `role` (categoria
funcional).

## GET /human-resources/dashboard/files/employees-maturities

Conta os arquivos vigentes e com data de vencimento dos colaboradores ativos, por faixa de vencimento.

**Parâmetros de URL**

Aceita os filtros de `GET /human-resources/file-manager` (por exemplo `file_type_id`, `role_id`,
`department_id`, `cost_center_id`, `contract_id`), descritos em [Gerenciador de arquivos](./file-manager.md).
As datas de vencimento são definidas pela própria chamada.

**Resposta** (200): objeto com as quantidades `In Day` (vence em mais de 90 dias), `Overdue` (vencidos),
`Due in 30 days`, `Due in 60 days` e `Due in 90 days`. As três últimas faixas são acumuladas (a de 60 dias
inclui a de 30).

## GET /human-resources/dashboard/trainings-matrix

Lista a matriz de treinamentos dos colaboradores não desligados, sem as linhas de reciclagem já
substituídas.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no curso e no nome do colaborador |
| course_id | `id` do curso |
| group_id | `id` do grupo de cursos |
| requirement_level_id | `id` do nível de exigência |
| role_id | `id` da categoria funcional (aceita lista) |
| contract_id | `id` do contrato: principal ou vinculado ao colaborador |
| department_id | `id` do departamento |
| company_id | `id` da empresa |
| status_id | `id` da situação do colaborador |
| start_date, end_date | Faixa de vencimento (`expiration_date`) |
| column | Coluna para ordenar: `employee`, `enroll`, `course`, `completion_date`, `validity`, `expiration_date`, `days_to_expiration`, `requirement_level`, `compliance_status`, `source_summary`, `created_at`, `updated_at` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista, direta ou paginada. Campos principais: `id`, `employee_id`, `employee`, `enroll`,
`role`, `contract`, `customer`, `company_name`, `course_id`, `course`, `workload`, `completion_date`,
`validity`, `expiration_date`, `days_to_expiration`, `requirement_level_name`, `compliance_status_code`,
`compliance_status_name`, `source_summary_name`, `manager_name` e o agendamento (`scheduling`), quando houver.

## GET /human-resources/dashboard/trainings-matrix/compliance-metrics

Totais de conformidade de treinamentos dos colaboradores não desligados. Aceita os filtros de
`GET /human-resources/employees` (por exemplo `role_id`, `department_id`, `company_id`, `contract_id`).

**Resposta** (200): `employees` (total de colaboradores), `compliant_metrics` (em conformidade),
`not_compliant_metrics` e `compliance_percentage` (percentual arredondado).

## GET /human-resources/dashboard/trainings-matrix/compliance-employee-metrics

Distribuição dos colaboradores não desligados pela situação de conformidade de treinamentos. Aceita os mesmos
filtros.

**Resposta** (200): `employees` (total) e `compliance_statuses`, lista com `id`, `name`, `total` e
`percentage` de cada situação de conformidade.

## GET /human-resources/dashboard/medical-examinations-matrix/compliance-metrics

Totais de conformidade de exames dos colaboradores não desligados, com a mesma forma e os mesmos filtros de
`GET /human-resources/dashboard/trainings-matrix/compliance-metrics`. Conta só a situação de conformidade
(exame em dia ou não); não traz resultado clínico (apto/inapto, observações).

**Resposta** (200): `employees`, `compliant_metrics`, `not_compliant_metrics` e `compliance_percentage`.

## GET /human-resources/dashboard/medical-examinations-matrix/compliance-employee-metrics

Distribuição dos colaboradores não desligados pela situação de conformidade de exames, sem resultado clínico.

**Resposta** (200): `employees` (total) e `compliance_statuses`, lista com `id`, `name`, `total` e
`percentage`.

## GET /human-resources/dashboard/schedules

Lista os agendamentos de exames do cliente, dos mais recentes para os mais antigos.

Pelo MCP, a listagem não traz resultado clínico nem as observações do agendamento; o resultado só aparece na
consulta individual do agendamento, no módulo Saúde ocupacional. Não há download de relatório nem de arquivo
de exame.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca na data, na clínica, no nome do colaborador, no tipo de exame e na situação |
| employee | Trecho do nome do colaborador |
| type_id | `id` do tipo de exame |
| status_id | `id` da situação do agendamento; aceita vários separados por vírgula |
| start_date, end_date | Faixa da data do agendamento |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista, direta ou paginada. Campos principais: `uuid`, `code`, `date`, `employee_id`,
`employee_name`, `employee_enroll`, `customer_vendor_id`, `customer_vendor_name`, `type_id`, `type_name`,
`status_id`, `status_name`, `conclusion_date` e `last_log`.

## GET /human-resources/dashboard/schedules/by-types e /by-statuses

Contam os agendamentos de colaboradores não desligados por tipo de exame ou por situação. Aceitam os mesmos
filtros de `GET /human-resources/dashboard/schedules`.

**Resposta** (200): lista com `total` e `type_id` e `type_name` (por tipo) ou `status_id` e `status_name`
(por situação).

Relatórios, gerações assíncronas, importações e exportações desta tela não fazem parte desta referência.
