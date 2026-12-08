---
title: Treinamento externo
slug: /training-management/external-trainings
sidebar_position: 8
---

# Treinamento externo

Treinamentos que os colaboradores do cliente fizeram em centros de
treinamento externos, lidos dos sistemas desses centros (Pedagogo e Cemal).
Corresponde à tela **Treinamento externo** do módulo Gestão de Treinamentos.
Entram os alunos cuja empresa tem o documento do cliente ou de uma das
empresas dele. Os dados são somente leitura; a única escrita é o envio do link
para o aluno cadastrar a assinatura eletrônica.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/training-management/external-trainings` | Lista os treinamentos externos |
| GET | `/training-management/external-trainings/dashboard/years` | Painel: anos com treinamentos |
| GET | `/training-management/external-trainings/dashboard/training-managers` | Painel: centros de treinamento |
| GET | `/training-management/external-trainings/dashboard/summary` | Painel: alunos por situação |
| GET | `/training-management/external-trainings/dashboard/summary-by-courses` | Painel: alunos por situação e curso |
| GET | `/training-management/external-trainings/dashboard/expiration-dates` | Painel: vencimentos próximos |
| GET | `/training-management/external-trainings/dashboard/expiration-dates-by-courses` | Painel: vencimentos próximos por curso |
| PATCH | `/training-management/external-trainings/{customer_vendor_student_uuid}/send-registration-link-by-email` | Envia por e-mail o link de cadastro da assinatura (efeito externo) |
| PATCH | `/training-management/external-trainings/{customer_vendor_student_uuid}/send-registration-link-by-whatsapp` | Envia por WhatsApp o link de cadastro da assinatura (efeito externo) |
| GET | `/training-management/external-trainings/status` | Lista de apoio: situações do aluno |

## GET /training-management/external-trainings

Lista os treinamentos externos, do término mais recente para o mais antigo,
depois pelo início e pelo nome do aluno. A ordenação não pode ser escolhida.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Trecho do nome ou do documento do aluno, ou do nome do curso |
| student | Trecho do nome do aluno |
| course | Trecho do nome ou do nome curto do curso |
| vendor | Trecho do nome do centro de treinamento |
| status | `id` da situação do aluno (lista de apoio `external-trainings/status`); aceita vários separados por vírgula |
| signed | `1` só alunos com assinatura cadastrada, `0` só sem |
| certificate_issue | `1` só com certificado emitido, `0` só sem |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista, direta ou paginada. Campos principais: `id`,
`customer_vendor_student_uuid` (usado no envio do link), `student`,
`document`, `passport`, `email`, `cellphone`, `training_manager` (centro de
treinamento), `training_manager_phonenumber`, `course_id`, `course_name`,
`course_shortname`, `class_code`, `modality`, `start_date`, `end_date`,
`practice_date`, `training_progress`, `workload`, `validity`,
`expiration_date`, `days_to_expiration`, `students_status`, `status_class`,
`company`, `cost_center`, `certificate_key` e `certificate_signed`.

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 5021,
      "customer_vendor_student_uuid": "3f1c0b6e-8a2d-4c57-9b1e-2d7a5f0e6a11",
      "student": "Aluno Exemplo",
      "training_manager": "Centro de Treinamento Exemplo",
      "course_name": "Curso exemplo",
      "start_date": "2026-09-14",
      "end_date": "2026-09-15",
      "validity": 24,
      "expiration_date": "2028-09-15",
      "days_to_expiration": 647,
      "students_status": "Aprovado",
      "company": "Empresa Exemplo",
      "certificate_signed": 1
    }
  ],
  "per_page": 20,
  "total": 1
}
```

Exemplo:

```bash
curl "https://api.kemis.app/training-management/external-trainings?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

## Painel

Os endpoints do painel não recebem parâmetros e leem só os dados do Cemal.

### GET /training-management/external-trainings/dashboard/years

**Resposta** (200): lista com `year`. Sem dados, traz o ano corrente.

### GET /training-management/external-trainings/dashboard/training-managers

**Resposta** (200): lista com `training_manager` (nome do centro).

### GET /training-management/external-trainings/dashboard/summary

**Resposta** (200): `enrolled`, lista com `student_status_id`, `status`
(`Concluded` ou `In progress`) e `total`; e `waitingForPractice`, total de
alunos aguardando a parte prática.

### GET /training-management/external-trainings/dashboard/summary-by-courses

**Resposta** (200): lista com `course_id`, `course_name`, `status`
(`Concluded` ou `In progress`) e `total`.

### GET /training-management/external-trainings/dashboard/expiration-dates

Alunos aprovados com vencimento vencido ou nos próximos 60 dias.

**Resposta** (200): lista com `expiration_date` (`Expired`,
`Expired in 30 days` ou `Expired in 60 days`) e `total`.

### GET /training-management/external-trainings/dashboard/expiration-dates-by-courses

**Resposta** (200): lista com `course_id`, `course_name`, `expiration_date`
(mesmas faixas acima) e `total`.

## PATCH /training-management/external-trainings/\{customer_vendor_student_uuid\}/send-registration-link-by-email

:::caution Efeito externo
Envia ao aluno um e-mail com o link para cadastrar a assinatura eletrônica do
certificado. Pelo MCP, esta escrita pede confirmação em duas etapas, e o
destinatário é sempre o e-mail já cadastrado do aluno (campo `email` da
listagem); o MCP não aceita destinatário livre.
:::

`{customer_vendor_student_uuid}` é o `uuid` do aluno, o campo
`customer_vendor_student_uuid` da listagem. Aluno que não tem treinamento no
cliente devolve 404.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| email | **Sim** | E-mail | E-mail do aluno. Sem ele, a resposta é 400 |

**Resposta** (200): `message`.

## PATCH /training-management/external-trainings/\{customer_vendor_student_uuid\}/send-registration-link-by-whatsapp

:::caution Efeito externo
Envia ao aluno uma mensagem de WhatsApp com o link para cadastrar a
assinatura eletrônica do certificado. Pelo MCP, esta escrita pede confirmação
em duas etapas, e o destinatário é sempre o celular já cadastrado do aluno
(campo `cellphone` da listagem); o MCP não aceita destinatário livre.
:::

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| cellphone | **Sim** | Texto | Celular do aluno. Sem ele, a resposta é 400 |
| name | Não | Texto | Nome do aluno; o primeiro nome entra na saudação |

**Resposta** (200): `message`.

## Listas de apoio

### GET /training-management/external-trainings/status

Situações do aluno no Pedagogo, para o filtro `status`. Campos: `id` e
`status`.

Relatórios, download de certificados em lote e ações em massa desta tela não
fazem parte desta referência.
