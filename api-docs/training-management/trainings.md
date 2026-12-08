---
title: Treinamentos
slug: /training-management/trainings
sidebar_position: 5
---

# Treinamentos

Treinamentos feitos ou agendados para os colaboradores, com status,
certificado e assinatura. Corresponde à tela **Treinamentos** do módulo
Gestão de Treinamentos. Cada treinamento liga um colaborador a um curso da
página [Cursos](./courses.md).

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/training-management/trainings` | Lista os treinamentos |
| POST | `/training-management/trainings` | Cadastra um treinamento (efeito externo) |
| GET | `/training-management/trainings/{id}` | Consulta um treinamento |
| PUT | `/training-management/trainings/{id}` | Altera um treinamento (efeito externo) |
| GET | `/training-management/trainings/{training_id}/logs` | Lista o histórico do treinamento |
| POST | `/training-management/trainings/{training_id}/logs` | Registra um comentário no histórico |
| PATCH | `/training-management/trainings/{id}/create-signature` | Cria o documento de assinatura do certificado |
| POST | `/training-management/trainings/{id}/store-certificate` | Gera o certificado e guarda nos arquivos do colaborador (efeito externo com `send_to_sign`) |
| GET | `/training-management/trainings/{id}/certificate` | Baixa o certificado em PDF |
| PATCH | `/training-management/trainings/{id}/update-training-matrix` | Lança o treinamento concluído na matriz do colaborador |
| PATCH | `/training-management/trainings/{id}/check-status-integration` | Consulta a conclusão no Moodle (efeito externo) |
| POST | `/training-management/trainings/{training_id}/enroll-student-on-kognes` | Matricula o colaborador na Kognes (efeito externo) |
| GET | `/training-management/trainings/employees` | Lista de apoio: colaboradores |
| GET | `/training-management/trainings/courses` | Lista de apoio: cursos |
| GET | `/training-management/trainings/status` | Lista de apoio: status de treinamento |
| GET | `/training-management/trainings/vendors` | Lista de apoio: fornecedores (treinamento externo) |
| GET | `/training-management/trainings/file-types` | Lista de apoio: tipos de arquivo do colaborador |

O `{id}` e o `{training_id}` são o `id` numérico do treinamento. Treinamento
de outro cliente devolve 404.

## GET /training-management/trainings

Lista os treinamentos do cliente, do término mais recente para o mais antigo
e depois pelo nome do colaborador, salvo se `column` for informado.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Trecho do curso, do nome ou do e-mail do colaborador, ou a matrícula exata |
| employee | Trecho do nome do colaborador ou a matrícula exata |
| employee_id | `id` do colaborador |
| course | Trecho do nome do curso |
| status | `id` do status (lista de apoio `trainings/status`) |
| complementary_status | Trecho do status complementar |
| customer_vendor_id | `id` do fornecedor do treinamento externo |
| external | `1` só treinamentos com fornecedor, `0` só internos |
| signed | `1` só com assinatura do colaborador, `0` só sem |
| ead | `1` só com integração Moodle, `0` só sem |
| integration_presence | `1` com integração, `0` sem. Combina com `integration_id` |
| integration_id | `id` de uma integração |
| start_date_from, start_date_to | Período da data de início |
| end_date_from, end_date_to | Período da data de término |
| start_expiration, end_expiration | Período do vencimento (término + validade) |
| start_created_at, end_created_at | Período de cadastro do registro |
| user_create_id, user_update_id | `id` do usuário que cadastrou ou alterou |
| column | Coluna para ordenar: `employee_name`, `enroll`, `course_name`, `course_code`, `department_name`, `cost_center_name`, `status_name`, `vendor_name`, `start_date`, `end_date`, `validity`, `expiration_date`, `days_to_expiration`, `integrations_count`, `certificate_number`, `signature_status`, `created_at` ou `updated_at` |
| order | Sentido da ordenação: `desc` (padrão) ou `asc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

Atenção: nesta listagem, `order` sem valor ordena de forma **decrescente**.

**Resposta** (200): lista de treinamentos, direta ou paginada. Campos
principais: `id`, `employee_id`, `employee_name`, `enroll`, `course_id`,
`course_name`, `course_code`, `department_name`, `cost_center_name`,
`start_date`, `end_date`, `validity`, `workload`, `amount`, `status_id`,
`status_name`, `complementary_status`, `expiration_date`,
`days_to_expiration`, `customer_vendor_id`, `vendor_name`,
`certificate_number`, `signature_id`, `digital_signature_id`,
`integrations_count` e `kognes_integrations_count`.

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 9120,
      "employee_id": 310,
      "employee_name": "Colaborador Exemplo",
      "enroll": "0001",
      "course_id": 45,
      "course_name": "Curso exemplo",
      "start_date": "2026-11-03T00:00:00.000000Z",
      "end_date": "2026-11-04T00:00:00.000000Z",
      "validity": 24,
      "workload": "8",
      "status_id": 2,
      "status_name": "Concluído",
      "expiration_date": "2028-11-04",
      "days_to_expiration": -697,
      "customer_vendor_id": null,
      "vendor_name": null,
      "certificate_number": 1532,
      "integrations_count": 0
    }
  ],
  "per_page": 20,
  "total": 1
}
```

Exemplo:

```bash
curl "https://api.kemis.app/training-management/trainings?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

## POST /training-management/trainings

:::caution Efeito externo
Se o cliente tiver a matrícula automática na Kognes ligada e o curso estiver
vinculado à Kognes, o colaborador é matriculado na Kognes (na data de início,
se ela for futura). Se o treinamento já nascer concluído (`status_id` 2, com
`end_date`) e o cliente tiver `auto_send_certificate_for_signature`, o
certificado é enviado para assinatura do colaborador. Pelo MCP, esta escrita
pede confirmação em duas etapas.
:::

Cadastra um treinamento. Sem `status_id`, ele nasce Agendado (`1`). O sistema
gera o número do certificado.

Antes de gravar:

- Se já existir treinamento (mesmo apagado) do mesmo colaborador e curso com a
  mesma data de início, ele é restaurado e alterado, em vez de criar outro.
- Conforme os parâmetros do cliente, a data de início pode ser deslocada para
  não conflitar com outro treinamento do colaborador, e o término pode ser
  encurtado pela carga horária.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| employee_id | **Sim** | Número inteiro | `id` do colaborador (lista de apoio `trainings/employees`) |
| course_id | **Sim** | Número inteiro | `id` do curso (lista de apoio `trainings/courses`) |
| start_date | **Sim** | Data | Início |
| workload | **Sim** | Número | Carga horária |
| end_date | Não | Data | Término. Obrigatório quando `status_id` é `2` (concluído). Igual ou posterior a `start_date` |
| status_id | Não | Número inteiro | `id` do status (lista de apoio `trainings/status`). Padrão `1` |
| validity | Não | Número | Validade em meses |
| amount | Não | Número | Valor do treinamento |
| complementary_status | Não | Texto (até 255) | Status complementar livre |
| customer_vendor_id | Não | Número inteiro | `id` do fornecedor, para treinamento externo (lista de apoio `trainings/vendors`) |

**Resposta** (201): o treinamento gravado, com o `id`.

## GET /training-management/trainings/\{id\}

Consulta um treinamento.

**Resposta** (200): o treinamento, com `course` (dados do curso) e
`digital_signature_document` (documento de assinatura do certificado, quando
houver).

## PUT /training-management/trainings/\{id\}

:::caution Efeito externo
Se o treinamento ficar concluído (`status_id` 2, com `end_date`), ainda não
tiver documento de assinatura e o cliente tiver
`auto_send_certificate_for_signature`, o certificado é enviado para
assinatura do colaborador. Pelo MCP, esta escrita pede confirmação em duas
etapas.
:::

Altera um treinamento. `status_id` é obrigatório na alteração.

**Corpo** (JSON): os mesmos campos do cadastro, com `status_id` obrigatório.

Ao concluir, o treinamento também pode receber a assinatura cadastrada do
colaborador (se o cliente usa assinatura automática) e entrar na matriz de
treinamento.

**Resposta** (200): o treinamento alterado.

## GET /training-management/trainings/\{training_id\}/logs

Histórico do treinamento: comentários de usuários e eventos das integrações.
Do mais recente para o mais antigo, salvo se `column` for informado.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Trecho do comentário, do autor ou da integração |
| column | Coluna para ordenar: `created_at`, `comments`, `user_create_name`, `integration_name` ou `status` |
| order | Sentido da ordenação: `asc` (padrão) ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista. Campos: `id`, `event`, `status`, `comments`,
`created_at`, `integration_name` e `user_create_name` ("Sistema" quando o
registro veio de integração).

## POST /training-management/trainings/\{training_id\}/logs

Registra um comentário no histórico.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| comments | **Sim** | Texto | Comentário |

**Resposta** (201): o registro criado.

## PATCH /training-management/trainings/\{id\}/create-signature

Gera o PDF do certificado e cria, no módulo de documentos, o documento de
assinatura com o colaborador como signatário e o usuário logado como
observador. O documento fica criado, sem envio. Exige pacote de assinaturas
ativo (400 sem ele) e recusa treinamento que já tem documento (400).

Sem corpo.

**Resposta** (200): `message`, `document_uuid` e `status_id` do documento.

## POST /training-management/trainings/\{id\}/store-certificate

:::caution Efeito externo
Com `send_to_sign=true`, o certificado é enviado para assinatura do colaborador
(provedor de assinatura e e-mail). Pelo MCP, esta escrita pede confirmação em
duas etapas quando `send_to_sign=true`.
:::

Gera o certificado em PDF e o guarda nos arquivos do colaborador, ligado à
matriz de treinamento. O treinamento precisa estar concluído e ter
`end_date` (400 caso contrário).

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| file_type_id | **Sim** | Número inteiro | `id` do tipo de arquivo (lista de apoio `trainings/file-types`) |
| send_to_sign | Não | Booleano | `true` cria o documento de assinatura do arquivo e o envia para assinatura do colaborador |

**Resposta** (201): `message`.

## GET /training-management/trainings/\{id\}/certificate

Gera e baixa o certificado do treinamento.

**Resposta** (200): o arquivo PDF.

## PATCH /training-management/trainings/\{id\}/update-training-matrix

Lança na matriz de treinamento do colaborador o treinamento concluído, com a
data de término como data de conclusão. Não faz nada se o treinamento não
estiver concluído.

Sem corpo.

**Resposta** (200): `false` quando o treinamento já estava na matriz; vazio
nos demais casos.

## PATCH /training-management/trainings/\{id\}/check-status-integration

:::caution Efeito externo
Consulta o Moodle e, se ele indicar conclusão, conclui o treinamento, o que
pode enviar o certificado para assinatura. Pelo MCP, esta escrita pede
confirmação em duas etapas.
:::

Consulta no Moodle se o colaborador concluiu o curso. Só vale para
treinamento Agendado com vínculo no Moodle. Se o Moodle indicar conclusão, o
treinamento é concluído com a data de término do Moodle, o que dispara os
mesmos efeitos de uma alteração para concluído (ver `PUT` acima).

Sem corpo.

**Resposta** (200): `false` quando o treinamento não se enquadra; senão
`trainingData` (o treinamento) e `resultData` (o retorno do Moodle).

## POST /training-management/trainings/\{training_id\}/enroll-student-on-kognes

:::caution Efeito externo
Matricula o colaborador no curso correspondente da Kognes (API Kognes). Pelo
MCP, esta escrita pede confirmação em duas etapas.
:::

Só matricula treinamento interno (sem fornecedor), de curso vinculado à
Kognes, ainda sem matrícula na Kognes e de colaborador com e-mail. Fora
disso, a resposta volta com a lista vazia. Se o colaborador já foi
matriculado no mesmo curso nos últimos 30 dias, a resposta é 422 com
`code: "RECENT_ENROLLMENT_COOLDOWN"`, `last_enrollment_id` e
`last_start_date`; reenvie com `force: true` para matricular mesmo assim.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| force | Não | Booleano | `true` ignora o bloqueio de 30 dias |

**Resposta** (200): `enrolled`, lista com os `id` dos treinamentos
matriculados.

## Listas de apoio

### GET /training-management/trainings/employees

Colaboradores do cliente, exceto os de status `2`, para o campo
`employee_id`.
Aceita `search` (nome, documento, matrícula, e-mail, função, entre outros) e
`per_page`. Campos principais: `id`, `name`, `enroll`, `role_name` e
`email`.

### GET /training-management/trainings/courses

Cursos para o campo `course_id`. Mesmos parâmetros e resposta de
`GET /training-management/courses`, na página [Cursos](./courses.md).

### GET /training-management/trainings/status

Status de treinamento para `status_id`. Aceita `search`. Campos: `id` e
`status`. O status `2` é o concluído.

### GET /training-management/trainings/vendors

Fornecedores do cliente, para `customer_vendor_id`. Aceita `search` e
`per_page`.

### GET /training-management/trainings/file-types

Tipos de arquivo do colaborador, para `file_type_id`. Aceita `search` e
`per_page`. Campos principais: `id` e `file_type`.

Exclusões, importações, relatórios, download de certificados em lote,
integração com o Moodle e ações em massa desta tela não fazem parte desta
referência.
