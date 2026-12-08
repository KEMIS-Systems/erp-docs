---
title: Colaboradores
slug: /human-resources/employees
sidebar_position: 4
---

# Colaboradores

O cadastro dos colaboradores do cliente e as abas da ficha de cada um: contratos, atividades críticas,
arquivos, treinamentos, matriz de treinamentos, matriz de exames e programações. Corresponde à tela
**Colaboradores** do módulo Recursos Humanos.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/human-resources/employees` | Lista os colaboradores |
| POST | `/human-resources/employees` | Cadastra um colaborador (efeito externo) |
| GET | `/human-resources/employees/{id}` | Consulta um colaborador |
| PUT | `/human-resources/employees/{id}` | Altera um colaborador (efeito externo) |
| POST | `/human-resources/employees/{id}/sync-kognes` | Cria ou atualiza o aluno na Kognes (efeito externo) |
| GET | `/human-resources/employees/{employee_id}/contracts` | Lista os contratos do colaborador |
| GET | `/human-resources/employees/{employee_id}/critical-activities` | Lista as atividades críticas do colaborador |
| GET | `/human-resources/employees/{employee_id}/files` | Lista os arquivos do colaborador |
| GET | `/human-resources/employees/{employee_id}/files/{file_id}` | Baixa um arquivo do colaborador |
| PATCH | `/human-resources/employees/{employee_id}/files/{id}/obsolete` | Marca ou desmarca o arquivo como obsoleto |
| PATCH | `/human-resources/employees/{employee_id}/files/{id}/create-signature` | Cria o documento de assinatura digital do arquivo |
| PATCH | `/human-resources/employees/{employee_id}/files/{id}/resend-link` | Reenvia o link de assinatura (efeito externo) |
| GET | `/human-resources/employees/{employee_id}/trainings` | Lista os treinamentos do colaborador |
| GET | `/human-resources/employees/{employee_id}/training-matrix` | Lista a matriz de treinamentos do colaborador |
| GET | `/human-resources/employees/{employee_id}/medical-examinations` | Lista a matriz de exames do colaborador |
| GET | `/human-resources/employees/{employee_id}/schedules` | Lista as programações de situação do colaborador |

O `{id}` e o `{employee_id}` são o `id` numérico do colaborador. Nas rotas de arquivos, `{id}` e `{file_id}`
são o `id` numérico do arquivo do colaborador. Colaborador de outro cliente devolve 404.

## GET /human-resources/employees

Lista os colaboradores do cliente, em ordem alfabética pelo nome, salvo se `column` for informado. Usuário
ligado a uma empresa e com acesso só de leitura vê apenas os colaboradores dessa empresa.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome, CPF, matrícula, passaporte, e-mail, categoria funcional, departamento, contrato, posto de trabalho, empresa, situação, gestor, técnico de segurança e responsável administrativo |
| document | CPF exato, no formato gravado (`000.000.000-00`) |
| role_id | `id` da categoria funcional (aceita lista) |
| department_id | `id` do departamento |
| cost_center_id | `id` do centro de custo |
| company_id | `id` da empresa |
| contract_id | `id` de um contrato vinculado ao colaborador (aba Contratos) |
| work_place_id | `id` do posto de trabalho |
| manager_id | `id` do gestor |
| safety_technician_id | `id` do usuário técnico de segurança (aceita lista) |
| administrative_user_id | `id` do usuário responsável administrativo (aceita lista) |
| status_id | `id` da situação do colaborador (aceita lista) |
| activeStatus | Quando informado, exclui os desligados (situação 2) |
| course_matrix_id | `id` de um curso: só colaboradores que têm o curso na matriz de treinamentos |
| medical_examination_matrix_id | `id` de um exame: só colaboradores que têm o exame na matriz de exames |
| training_compliance_status_id | Situação de conformidade dos treinamentos (aceita lista) |
| medical_examination_compliance_status_id | Situação de conformidade dos exames (aceita lista) |
| signature | `1`: só quem tem assinatura cadastrada; `0`: só quem não tem |
| withCellphone, withMail, withCellphoneOrMail | `1`: só quem tem celular, e-mail ou um dos dois; `0`: só quem não tem |
| sex | Sexo |
| driver_license_category | Categoria da CNH |
| driver_license_expiration_date_start, driver_license_expiration_date_end | Faixa de vencimento da CNH |
| column | Coluna para ordenar: `name`, `enroll`, `document`, `role_name`, `company_name`, `department`, `section_name`, `cost_center_name`, `contract_number`, `contract_customer`, `work_place`, `manager_name`, `safety_technician_name`, `administrative_user_name`, `status`, `has_signature`, `date_admission`, `date_dismissal`, `training_compliance_status`, `medical_examination_compliance_status`, `created_at`, `updated_at` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista de colaboradores, direta ou paginada. Campos principais: `id`, `name`, `enroll`,
`document`, `email`, `cellphone`, `role_id`, `role_name`, `company_name`, `department`, `section_name`,
`cost_center_name`, `contract_number`, `contract_customer`, `work_place`, `status_id`, `status`,
`manager_name`, `has_signature`, `date_admission`, `date_dismissal`, `photo_url` e os objetos
`training_compliance_status` e `medical_examination_compliance_status`.

Pelo MCP, a listagem mascara CPF, telefone e e-mail; o CPF completo continua aceito como filtro.

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 5012,
      "name": "Colaborador Exemplo",
      "enroll": "00042",
      "document": "000.000.000-00",
      "role_id": 31,
      "role_name": "Função Exemplo",
      "company_name": "Empresa Exemplo",
      "department": "Departamento Exemplo",
      "status_id": 1,
      "status": "Ativo",
      "has_signature": 1
    }
  ],
  "per_page": 20,
  "total": 1
}
```

Exemplo:

```bash
curl "https://api.kemis.app/human-resources/employees?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

## POST /human-resources/employees

:::caution Efeito externo
Depois de gravar, o sistema sincroniza o colaborador com o Meus Treinamentos (`SyncUserMTJob`) e, se o
cliente tiver a importação automática do Pedagogo ligada, dispara a sincronização de alunos com o Pedagogo
(`SyncPedagogoStudentsJob`). Pelo MCP, esta escrita pede confirmação em duas etapas.
:::

Cadastra um colaborador. Se já existir colaborador do cliente com o mesmo CPF (e a mesma matrícula, quando
enviada), inclusive apagado, ele é restaurado e alterado em vez de duplicado. Sem `enroll`, o sistema gera
uma matrícula sequencial. Quando o cliente tem limite de colaboradores no pacote e ele foi atingido, devolve
400. E-mail já usado por colaborador de outro cliente devolve 422.

**Corpo** (JSON)

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| name | **Sim** | Texto | Nome do colaborador |
| document | **Sim** | Texto | CPF válido. É gravado formatado (`000.000.000-00`) |
| role_id | **Sim** | Número inteiro | `id` da categoria funcional do cliente. Veja `GET /human-resources/employees/roles` |
| enroll | Não | Texto | Matrícula. Única por cliente e empresa |
| company_id | Não | Número inteiro | `id` da empresa do cliente. Veja `GET /human-resources/employees/companies` |
| department_id | Não | Número inteiro | `id` do departamento do cliente. Veja `GET /human-resources/employees/departments` |
| section_id | Não | Número inteiro | `id` da seção, de um departamento do cliente |
| contract_id | Não | Número inteiro | `id` do contrato do cliente. Veja `GET /human-resources/employees/contracts` |
| work_place_id | Não | Número inteiro | `id` do posto de trabalho, de um contrato do cliente |
| status_id | Não | Número inteiro | `id` da situação do colaborador. Veja `GET /human-resources/employees/status` |
| cost_center_id | Não | Número inteiro | `id` do centro de custo |
| manager_id | Não | Número inteiro | `id` do gestor. Veja `GET /human-resources/employees/managers` |
| safety_technician_id | Não | Número inteiro | `id` do usuário técnico de segurança. Veja `GET /human-resources/employees/users` |
| administrative_user_id | Não | Número inteiro | `id` do usuário responsável administrativo |
| email | Não | Texto | E-mail. Se outro colaborador do mesmo cliente usar o mesmo e-mail, o e-mail dele é apagado |
| cellphone, phone | Não | Texto | Celular e telefone |
| birth_date, date_admission | Não | Data | Nascimento e admissão |
| date_dismissal | Não | Data (`AAAA/MM/DD`) | Desligamento |
| sex | Não | Texto | Sexo |
| passport | Não | Texto | Passaporte |
| nid_number, nid_issuer, nid_issuing_state, nid_issuing_expiration_date | Não | Texto / Data | Documento de identidade: número, órgão emissor, UF e validade |
| driver_license_number, driver_license_category, driver_license_expiration_date | Não | Texto / Data | CNH: número, categoria e validade |
| zip_code, street, neighborhood, city, state | Não | Texto | Endereço |
| external_code | Não | Texto | Código em sistema externo |
| observations | Não | Texto | Observações |

**Resposta** (201): sem conteúdo relevante. Consulte o colaborador pela listagem, filtrando por `document`.

## GET /human-resources/employees/\{id\}

Consulta um colaborador do cliente com o registro completo.

**Resposta** (200): o colaborador, com os campos do cadastro, `status`, `manager_name`, `photo_url` e os
objetos `role`, `signature`, `photo`, `contract` (com `customer`), `department`,
`training_compliance_status` e `medical_examination_compliance_status`.

## PUT /human-resources/employees/\{id\}

:::caution Efeito externo
Depois de gravar, o sistema sincroniza o colaborador com o Meus Treinamentos (`SyncUserMTJob`). Pelo MCP,
esta escrita pede confirmação em duas etapas.
:::

Altera um colaborador. Aceita os mesmos campos da criação, com estas diferenças:

- `enroll` é **obrigatório** e continua único por cliente e empresa.
- `status_id` não é lido do corpo: com `date_dismissal` igual ou anterior a hoje, a situação passa a
  desligado (2); sem data de desligamento, um colaborador desligado volta a ativo (1).
- Se a categoria funcional ou o contrato mudarem, as matrizes de treinamento e de exames são recalculadas.

Cada alteração gera um registro na auditoria do colaborador.

**Resposta** (200): o colaborador alterado.

## POST /human-resources/employees/\{id\}/sync-kognes

:::caution Efeito externo
Chama a API da Kognes: cria o aluno (cadastro em modo convite) ou, se o vínculo já existe, atualiza nome,
CPF, telefones e endereço. Pelo MCP, esta escrita pede confirmação em duas etapas.
:::

Não recebe corpo. O colaborador precisa ter e-mail; sem e-mail, devolve 422.

**Resposta** (200): o vínculo de integração (`id`, `employee_id`, `integration_id`, `code` com o id do
aluno na Kognes).

## GET /human-resources/employees/\{employee_id\}/contracts

Lista os contratos aos quais o colaborador está vinculado.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome do colaborador, no contrato e no cliente do contrato |
| contract_id | `id` do contrato |
| column | Coluna para ordenar: `contract`, `customer_name`, `registration_number`, `start_date`, `end_date`, `inactive`, `contract_start_date`, `contract_end_date`, `contract_inactive`, `training_compliance_status`, `medical_examination_compliance_status`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista, direta ou paginada. Campos principais: `id`, `contract_id`, `contract`,
`customer_name`, `registration_number`, `start_date`, `end_date`, `inactive`, `contract_start_date`,
`contract_end_date`, `contract_inactive` e os objetos `training_compliance_status` e
`medical_examination_compliance_status`.

## GET /human-resources/employees/\{employee_id\}/critical-activities

Lista as atividades críticas atribuídas ao colaborador.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome do colaborador e da atividade crítica |
| critical_activity_id | `id` da atividade crítica |
| column | Coluna para ordenar: `critical_activity`, `start_date`, `end_date`, `inactive`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista, direta ou paginada. Campos principais: `id`, `critical_activity_id`,
`critical_activity`, `start_date`, `end_date` e `inactive`.

## GET /human-resources/employees/\{employee_id\}/files

Lista os arquivos do colaborador. Arquivos marcados como privados só aparecem para quem tem acesso
avançado (nível 3) à tela.

O ASO também aparece aqui: arquivo com `employee_medical_examination_id` preenchido é o arquivo de um
exame da matriz de exames. Pelo MCP, a listagem mostra só que o arquivo existe, sem resultado clínico.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca na categoria, na descrição, no colaborador, na categoria funcional, no contrato, na empresa e no curso ligado ao arquivo |
| file_type_id | `id` da categoria de arquivo |
| obsolete | `1`: só obsoletos; `0`: só vigentes |
| ok | Quando informado, só arquivos enviados, vigentes e não vencidos |
| not_ok | Quando informado, só arquivos pendentes (sem envio) ou vencidos |
| start_date, end_date | Faixa de vencimento (`expiration_date`) |
| column | Coluna para ordenar: `file_type`, `description`, `expiration_date`, `obsolete`, `private`, `matrix`, `employee_name`, `enroll`, `role_name`, `contract`, `manager_name`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista, direta ou paginada. Campos principais: `id`, `file_type_id`, `file_type`,
`description`, `expiration_date`, `obsolete`, `private`, `matrix`, `upload_id` (vazio quando o arquivo
ainda não foi enviado), `employee_training_id`, `employee_medical_examination_id`, `digital_signature_id`
e os objetos `upload` e `digital_signature_document` (com `recipients` e `status`).

## GET /human-resources/employees/\{employee_id\}/files/\{file_id\}

Baixa o arquivo. Se o arquivo foi enviado para assinatura digital, devolve o documento da assinatura.

Pelo MCP, o download é recusado quando o arquivo está ligado a um exame (`employee_medical_examination_id`
preenchido ou categoria de arquivo ligada a exame).

**Resposta** (200): o arquivo, para download. Arquivo privado para quem não tem acesso avançado devolve 400;
arquivo ainda não enviado devolve 204; arquivo de outro colaborador devolve 404.

## PATCH /human-resources/employees/\{employee_id\}/files/\{id\}/obsolete

Inverte a marcação de obsoleto do arquivo: um arquivo vigente passa a obsoleto e vice-versa. Não recebe
corpo.

**Resposta** (200): sem conteúdo relevante.

## PATCH /human-resources/employees/\{employee_id\}/files/\{id\}/create-signature

Cria, no módulo de assinatura digital, um documento em rascunho com o arquivo, tendo o colaborador como
signatário e o usuário logado como observador. O envio para assinatura é feito depois, no módulo de
assinatura digital. Não recebe corpo.

Exige pacote de assinaturas ativo, arquivo enviado em PDF e que ainda não tenha documento de assinatura;
caso contrário devolve 400 (ou 404 se o arquivo não existir).

**Resposta** (200): `message`, `document_uuid` (o `uuid` do documento de assinatura) e `status_id`.

## PATCH /human-resources/employees/\{employee_id\}/files/\{id\}/resend-link

:::caution Efeito externo
Reenvia ao colaborador o link de assinatura do documento, pelos canais de notificação da assinatura digital
(e-mail e/ou WhatsApp). Pelo MCP, esta escrita pede confirmação em duas etapas.
:::

Não recebe corpo. Exige pacote de assinaturas ativo e arquivo já enviado para assinatura; caso contrário
devolve 400.

**Resposta** (200): `{"message": "Link de assinatura reenviado com sucesso."}`.

## GET /human-resources/employees/\{employee_id\}/trainings

Lista os treinamentos realizados pelo colaborador, do mais recente para o mais antigo (data de término),
salvo se `column` for informado.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no curso, no nome, na matrícula e no e-mail do colaborador |
| course | Trecho do nome do curso |
| status | `id` da situação do treinamento |
| start_date_from, start_date_to | Faixa da data de início |
| end_date_from, end_date_to | Faixa da data de término |
| start_expiration, end_expiration | Faixa da data de vencimento |
| signed | `1`: só com documento de assinatura do certificado (`signature_id`); `0`: só sem |
| column | Coluna para ordenar: `course_name`, `course_code`, `status_name`, `vendor_name`, `start_date`, `end_date`, `validity`, `expiration_date`, `days_to_expiration`, `certificate_number`, `signature_status`, `integrations_count`, `created_at`, `updated_at` |
| order | Sentido da ordenação: `asc` ou `desc` (padrão `desc`) |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista, direta ou paginada. Campos principais: `id`, `course_id`, `course_name`,
`course_code`, `status_id`, `status_name`, `vendor_name`, `start_date`, `end_date`, `validity`,
`expiration_date`, `days_to_expiration`, `certificate_number` e `integrations_count`.

## GET /human-resources/employees/\{employee_id\}/training-matrix

Lista a matriz de treinamentos do colaborador: os cursos exigidos ou recomendados, com a última conclusão,
o vencimento e a situação de conformidade de cada um.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no curso e no nome do colaborador |
| course_id | `id` do curso |
| group_id | `id` do grupo de cursos |
| requirement_level_id | `id` do nível de exigência |
| start_date, end_date | Faixa de vencimento (`expiration_date`) |
| column | Coluna para ordenar: `course`, `completion_date`, `validity`, `expiration_date`, `days_to_expiration`, `requirement_level`, `compliance_status`, `source_summary`, `created_at`, `updated_at` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista, direta ou paginada. Campos principais: `id`, `course_id`, `course`, `workload`,
`completion_date`, `validity`, `expiration_date`, `days_to_expiration`, `requirement_level_name`,
`compliance_status_code`, `compliance_status_name`, `source_summary_name` e o agendamento (`scheduling`),
quando houver.

## GET /human-resources/employees/\{employee_id\}/medical-examinations

Lista a matriz de exames do colaborador: os exames exigidos, com a última realização, o vencimento e a
situação de conformidade. A listagem não traz resultado clínico (apto/inapto, observações); o resultado só
aparece na consulta individual do agendamento, no módulo Saúde ocupacional.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome do exame e do colaborador |
| medical_examination_id | `id` do exame |
| requirement_level_id | `id` do nível de exigência |
| compliance_status_id | `id` da situação de conformidade |
| start_date, end_date | Faixa de vencimento (`expiration_date`) |
| column | Coluna para ordenar, por exemplo `medical_examination_name`, `completion_date`, `expiration_date`, `days_to_expiration`, `validity`, `compliant`, `created_at`, `updated_at` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista, direta ou paginada. Campos principais: `id`, `medical_examination_id`,
`medical_examination_name`, `medical_examination_uuid`, `completion_date`, `validity`, `expiration_date`,
`days_to_expiration`, `compliant`, `employee_file_id` (o arquivo do exame, quando houver) e os objetos
`requirement_level`, `compliance_status` e `source_summary`.

Pelo MCP, o arquivo do exame não pode ser baixado.

## GET /human-resources/employees/\{employee_id\}/schedules

Lista as programações de situação do colaborador (por exemplo, períodos de férias ou afastamento), em ordem
de nome do colaborador.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca no nome do colaborador e na situação |
| status_id | `id` da situação programada |
| start_date, end_date | Com as duas, faixa da data de início; só `start_date`, data de início exata; só `end_date`, data de término exata |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista, direta ou paginada. Campos: `id`, `employee_id`, `start_date`, `end_date`,
`description`, `status_id`, `status_name`, `user_create_name` e `user_update_name`.

## Listas de apoio

Usadas para preencher os campos do cadastro do colaborador. Todas devolvem só registros do cliente logado.

| Caminho | Para o campo |
| --- | --- |
| `GET /human-resources/employees/roles` | `role_id`. Mesmos parâmetros de `GET /human-resources/roles` ([Categorias funcionais](./roles.md)) |
| `GET /human-resources/employees/companies` | `company_id` |
| `GET /human-resources/employees/departments` | `department_id` |
| `GET /human-resources/employees/departments/{department_id}/sections` | `section_id` |
| `GET /human-resources/employees/cost-centers` | `cost_center_id` |
| `GET /human-resources/employees/contracts` | `contract_id`. Aceita `search`, `per_page` e `page` |
| `GET /human-resources/employees/contracts/{contract_id}/work-places` | `work_place_id` |
| `GET /human-resources/employees/status` | `status_id` |
| `GET /human-resources/employees/managers` | `manager_id` |
| `GET /human-resources/employees/users` | `safety_technician_id` e `administrative_user_id` |

Exclusões, foto, envio de arquivos, relatórios, exportação por e-mail, lembrete de assinatura, importações e
ações em massa desta tela não fazem parte desta referência.
