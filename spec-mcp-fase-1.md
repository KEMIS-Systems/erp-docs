# ERP MCP — Especificação da Fase 1

Status: rascunho para revisão. Nada implementado. Decisões tomadas em sessão de entrevista (grill-me) em
07/12/2026. Modelo: `pedagogo/pedagogo-mcp` e `pedagogo/pedagogo-api` (ver `pedagogo-mcp/docs/spec-fase-1.md`).
Onde este documento não diz nada, vale o que o pedagogo faz.

## 1. Objetivo

Um servidor MCP que permite a um usuário do ERP KEMIS consultar e operar, por meio de um agente de IA, as
páginas do painel listadas na seção 6, com as mesmas permissões que ele tem no erp-app.

Substitui o desenho anterior (agente KIRA no WhatsApp, usuário identificado pelo telefone e token de sistema),
que é removido por inteiro.

Princípio central (igual ao pedagogo): **o usuário enxerga tudo o que o MCP oferece, mas só executa o que o
grupo de acesso dele permite**, e recebe uma mensagem clara quando o perfil não dá acesso.

## 2. Decisões

| # | Decisão |
|---|---|
| 1 | Modelo do pedagogo: o usuário cola a **chave pessoal** (`users.api_token`); o MCP troca a chave por um JWT em `POST auth/login-by-token` e chama os **endpoints existentes do painel**. A API é a única autoridade de acesso (página, pack vigente, grupo, `pagePermission`, `VIEW_ONLY_MODE=enforce`). |
| 2 | A chave é a mesma `users.api_token` gerada no modal "Gerar chave" de Usuários (hoje usada também pelo `auth:webservice`). Formato novo de 64 hex (HMAC com `APP_KEY`). `login-by-token` aceita **só** o formato novo: as chaves antigas de 80 caracteres continuam valendo no `auth:webservice` (que compara o `sha256` e ignora o formato), mas não viram acesso ao MCP no dia do deploy. Para usar o MCP o usuário gera a chave de novo, o que também troca a chave dele no webservice (mesma coluna). |
| 3 | Escrita entra na v1. **Nenhuma exclusão** (nem `DELETE`, nem rota que exclui por outro verbo, p.ex. `POST employees/{eid}/integrations/{id}`). |
| 4 | Toda escrita com **efeito externo** (e-mail, WhatsApp, provedor de assinatura, Kognes, Pedagogo, Moodle, Meus Treinamentos) é em duas etapas (W2), inclusive as escritas comuns que disparam esses efeitos por evento/job (seção 7). |
| 5 | Ações em massa ficam **fora da v1**: importações por planilha, mensagens em massa, `remember-sign`, ativação de regra de vencimento, `fix-all-matrix`, sincronizações e importações com Moodle/Kognes/Pedagogo, "sincronizar fornecedores" de regras e templates, publicação de formulário de avaliação, inscrição em relatório semanal e relatórios que despacham job (`*/generate`, `report-excel`). |
| 6 | **Sem upload na v1.** Rotas multipart que exigem arquivo ficam de fora. Download segue o pedagogo: base64 na resposta, até 10 MB, tipo conferido pelo conteúdo. |
| 7 | **Barreira de canal só para o MCP** (não há gate global no erp-api; o erp-app chama a API direto do navegador). `login-by-token` só responde ao canal MCP; tokens emitidos ali são marcados com origem `mcp` e o `ManagerAuthentication` recusa token `mcp` fora do canal MCP e token do app dentro dele. Melhoria sobre o pedagogo, que separa só por canal. |
| 8 | O MCP age no **cliente atual** do usuário (`users.client_id`, lido do banco a cada requisição). `erp_permissions` e toda prévia W2 mostram o cliente; o código de confirmação fica preso ao `client_id`. Sem tool de troca de cliente na v1. |
| 9 | Remover todo o fluxo WhatsApp/KIRA (erp-mcp, erp-api, erp-app). O erp-mcp é reescrito a partir do pedagogo-mcp e mantém o domínio `mcp.kemis.app`. Colunas e tabela do WhatsApp saem numa migration posterior. |
| 10 | Dados de saúde: listagens sem resultado clínico; resultado só no `*_get` individual; sem download do relatório do agendamento nem de arquivo de exame (ASO); leituras de Saúde ocupacional entram no log de auditoria. |
| 11 | Correções de segurança do erp-api achadas no levantamento entram **antes** do MCP (seção 9, deploy 1). |
| 12 | Rotas que hoje respondem 500 ou erro de SQL ficam fora até serem consertadas (lista na seção 10). |

## 3. Arquitetura

```
Cliente MCP (claude.ai/Desktop via OAuth; Claude Code e n8n via Bearer)
  -> erp-mcp (https://mcp.kemis.app, POST /mcp, Authorization: Bearer <chave | emcp_at.…>)
     -> POST auth/login-by-token          (troca a chave por JWT; cache em memória por hash da chave)
     -> endpoints existentes do erp-api   (JWT + X-Erp-Mcp-Key + X-Origin: erp-mcp)
```

- Cópia da base do pedagogo-mcp: `app.ts`, `server.ts`, `api-client.ts`, `session.ts`, `context.ts`,
  `tool-kit.ts`, `permissions.ts`, `domains.ts`, `scope.ts`, `confirmations.ts`, `masking.ts`,
  `rate-limit.ts`, `files.ts`, `logger.ts`, `crypto.ts`, `oauth/*`. Prefixos de token e textos trocados
  para o ERP (`emcp_c.`, `emcp_at.`, `emcp_rt.`, `emcp_code.`).
- Transporte: só Streamable HTTP stateless (`POST /mcp`; GET/DELETE 405). Sai o SSE legado e o
  `X-Whatsapp-From`.
- `ERP_API_URL` é fixo no servidor. Variáveis: `ERP_API_URL`, `ERP_MCP_KEY`, `MCP_PUBLIC_URL`,
  `MCP_OAUTH_SECRET`, `MCP_OAUTH_REDIRECT_HOSTS`, `MCP_TRUST_PROXY`, `MCP_CONFIRMATION_TTL_SECONDS`.
  Saem `ERP_MCP_SYSTEM_TOKEN`, `MCP_AUTH_TOKEN` e `MAX_BASE64_BYTES`.
- Container na rede `kemis_net` com **IP fixo** (`MCP_INTERNAL_IP`), chamando o erp-api pela rede interna,
  sem passar por proxy (o canal MCP exige ausência de `X-Forwarded-For`).
- Uma réplica (o `ScopeRegistry`, o uso único dos códigos OAuth e as confirmações ficam em memória).

## 4. Autenticação e sessão

1. **Chave.** Gerada em Administrativo > Usuários > Gerar chave (`PATCH administrative/users/{id}/generate-key`),
   mostrada uma única vez. O banco guarda só `sha256(chave)`. Não expira; sem escopos.
2. **Troca.** `POST auth/login-by-token` (`throttle:10,1`, só canal MCP): valida formato (só 64 hex), acha o usuário por `sha256`, recusa usuário ou cliente inativo com 401
   genérico, emite JWT (TTL 24 h como no pedagogo) e grava em `tokens` com `origin = 'mcp'`. Não passa por 2FA
   (a chave é o segundo fator; mesma escolha do pedagogo).
3. **Cache.** O MCP guarda o JWT só em memória, por hash da chave; renova 60 s antes de vencer; uma troca por vez.
   No primeiro 401 de JWT, troca de novo uma vez; se falhar, erro claro.
4. **Revogação.** Gerar chave nova revoga, na mesma transação, todas as linhas de `tokens` do usuário com
   `origin = 'mcp'`. As sessões do painel continuam (diferença proposta em relação ao pedagogo, que derruba todas
   as sessões menos a de quem pediu a chave; possível porque aqui o token tem origem). Desativar usuário ou cliente corta na próxima chamada.
5. **OAuth (claude.ai/Desktop).** Igual ao pedagogo: registro dinâmico selado, tela de consentimento onde o
   usuário cola a chave, código e tokens selados com AES-256-GCM contendo a chave. Access 1 h, refresh 30 dias.
6. **Rate limit.** 30 req/min por chave no MCP; 10 tentativas por IP a cada 15 min na tela OAuth.
7. **Logs** do MCP nunca registram chave, JWT nem corpo.

## 5. Permissões

### 5.1 O que a API impõe

`ManagerAuthentication` usa os dois primeiros segmentos da URL como `controllers.url`, cruza com os packs
vigentes do cliente (`ClientsPacks::activeControllerIds`) e com `access_groups_controllers`, injeta
`pagePermission` (1 View only, 2 Full, 3 Advanced) e, com `VIEW_ONLY_MODE=enforce`, devolve 403 a escrita de
nível 1. O MCP herda tudo isso porque chama as mesmas rotas.

Cuidado herdado do painel: várias páginas buscam opções sob o prefixo de **outra** página (p.ex. `dms/files`
usa `administrative/departments`). O MCP sempre chama a variante cujo prefixo é a página da própria tool e,
onde não houver, declara a segunda página como requisito da tool.

### 5.2 Tool `erp_permissions`

Devolve o cliente ativo (nome e id) e, por domínio, `{ pagina, acesso, nivel, pode_escrever }`, a partir de
`GET auth/user-accesses` (o mesmo endpoint do menu do painel). Cache de 60 s por sessão.

### 5.3 Bloqueio na chamada

Toda tool declara página e nível mínimo (escrita = 2). Sem acesso: mensagem clara sem chamar a API para dados.
Tools continuam listadas mesmo sem acesso.

## 6. Matriz de tools

Tipo: **R** leitura, **W** escrita, **W2** escrita em duas etapas, **D** download.
Prefixo de domínio + ação (`*_search`, `*_get`, `*_create`, `*_update`, ações nomeadas). Os caminhos são os
levantados em 07/12/2026; nomes finais e campos de resposta fecham na implementação.
`*_search` sempre envia `per_page` (padrão 20, máximo 50) e os filtros com os nomes que o repositório lê de
verdade (não os que o front envia, quando divergem).

### Administrativo (`administrative/*`)

| Página | Tools | Tipo |
|---|---|---|
| Clientes `customers` | `customers_search`, `customers_get`, `customers_create`, `customers_update`, `customers_lock_toggle`, `customers_contacts_list`, `customers_contacts_create`, `customers_contacts_update`, `customers_files_list`, `customers_file_download` | R R W\* W\* W R W\* W\* R D |
| Fornecedores `vendors` | `vendors_search`, `vendors_get`, `vendors_create`, `vendors_update`, `vendors_lock_toggle`, `vendors_contacts_list`, `vendors_contacts_create`, `vendors_contacts_update`, `vendors_files_list`, `vendors_file_rules_list`, `vendors_file_rules_create`, `vendors_file_rules_update`, `vendors_messages_list`, `vendors_message_send`, `vendors_evaluation_assign` | R R W2 W2 W R W2 W2 R R W2 W2 R W2 W2 |
| Departamentos `departments` | `departments_search`, `departments_get`, `departments_create`, `departments_update`, `departments_sections_*` (list/create/update), `departments_companies_*` (list/create/update) | R R W W R/W R/W |
| Centros de custo `cost-centers` | `cost_centers_search`, `cost_centers_create`, `cost_centers_update` | R W W |
| Gestores `managers` | `managers_tree`, `managers_create`, `managers_update` | R W W |
| Contratos `contracts` | `contracts_search`, `contracts_get`, `contracts_create`, `contracts_update`, `contracts_dashboard`, `contracts_employees_list`, `contracts_files_list`, `contracts_file_download`, `contracts_file_move_to_customer`, `contracts_task_rules_*` (list/create/update), `contracts_task_pendencies_list`, `contracts_task_pendency_confirm`, `contracts_task_pendency_unconfirm` | R R W W R R R D W R/W R W W |
| Central de Fornecedores `vendor-hub` | `vendor_hub_search` (inclui o filtro de assinatura), `vendor_hub_get`, `vendor_hub_file_approve`, `vendor_hub_file_reject`, `vendor_hub_file_download`, `vendor_hub_evaluation_responses_search`, `vendor_hub_evaluation_response_get`, `vendor_hub_evaluation_approve` | R R W W D R R W |
| Formulários de avaliação `evaluation-forms` | `evaluation_forms_search`, `evaluation_forms_get`, `evaluation_forms_sections_*`, `evaluation_forms_questions_*`, `evaluation_forms_options_*` (list/create/update/move), `evaluation_forms_approvers_list`, `evaluation_forms_approvers_add`, `evaluation_forms_responses_search`, `evaluation_forms_response_get`, `evaluation_forms_response_approve`, `evaluation_forms_response_rescore` | R R R/W R/W R/W R W R R W W |
| Configurações `settings` | `settings_categories_*`, `settings_classifications_*`, `settings_file_types_*`, `settings_contract_file_categories_*` (search/get/create/update) | R/W |
| Dashboard `dashboard` | `admin_dashboard_vendors`, `admin_dashboard_customers`, `admin_dashboard_files` (só os GETs que devolvem dados; nada que gere relatório) | R |

`W*` em Clientes: cliente e fornecedor são o mesmo registro (`customers_vendors`). `CustomerVendorRepository` dispara `CustomerVendorProfileChanged` quando o registro tem `vendor = true` (linhas 202 e 222) e o repositório de contatos dispara `CustomerVendorContactChanged` em toda gravação. Então a tool é W2 quando o registro (ou o pai do contato) também é fornecedor, e W quando não é; a tool consulta o registro antes de decidir.

Fora nesta área: criação e atualização de formulário de avaliação (multipart com arquivo; o update ainda é
PUT multipart e está quebrado), `publish`/`unpublish`, `clone`, regras de formulário e `rule-templates`
(propagam para todos os fornecedores), `file-rule-templates` e matriz de tipo de arquivo (jobs em massa),
mensagem em massa (`vendor-hub/messages`), importações, relatórios PDF/Excel de listagem, relatório semanal,
upload de arquivo em clientes/fornecedores/contratos/central.

### Gestão de documentos (`dms/*`)

| Página | Tools | Tipo |
|---|---|---|
| Categorias `categories` | `dms_categories_search`, `dms_categories_get`, `dms_categories_create`, `dms_categories_update` | R R W W |
| Arquivos `files` | `dms_files_search`, `dms_files_get`, `dms_file_download`, `dms_files_attachments_list`, `dms_files_revisions_list`, `dms_files_relations_*`, `dms_files_departments_*`, `dms_files_responsibles_list`, `dms_files_responsible_add`, `dms_files_responsibles_notify`, `dms_file_send_to_sign` | R R D R R R/W R/W R W2 W2 W2 |
| Para análise `for-analysis` | `dms_for_analysis_search` (sem `search` até corrigir), `dms_for_analysis_get`, `dms_for_analysis_review`, `dms_for_analysis_approve`, `dms_for_analysis_deny` | R R W W W |
| Dashboard `dashboard` | `dms_dashboard_overdues` (geral, por departamento, por responsável) | R |

Fora: criar e atualizar arquivo, anexo e revisão (multipart).

### RH (`human-resources/*`)

| Página | Tools | Tipo |
|---|---|---|
| Categorias de arquivos `file-types` | `hr_file_types_search`, `hr_file_types_get`, `hr_file_types_create`, `hr_file_types_update`, `hr_file_types_roles_list`, `hr_file_types_roles_set` | R R W W R W |
| Categorias funcionais `roles` | `roles_search`, `roles_get`, `roles_create`, `roles_update`, `roles_courses_list`, `roles_courses_set`, `roles_file_types_list`, `roles_file_types_set`, `roles_medical_examinations_list`, `roles_fix_matrix` | R R W W R W R W R W |
| Colaboradores `employees` | `employees_search`, `employees_get`, `employees_create`, `employees_update`, `employees_contracts_list`, `employees_critical_activities_list`, `employees_files_list`, `employee_file_download`, `employee_file_obsolete`, `employee_file_create_signature`, `employee_file_resend_link`, `employees_trainings_list`, `employees_training_matrix_list`, `employees_medical_examinations_list`, `employees_schedules_list`, `employee_sync_kognes` | R R W2 W2 R R R D W W W2 R R R R W2 |
| Gerenciador de arquivos `file-manager` | `file_manager_search`, `file_manager_download` | R D |
| Matriz de arquivos `file-matrices` | `file_matrices_search`, `file_matrices_get`, `file_matrices_create`, `file_matrices_update`, `file_matrices_matrix_get`, `file_matrices_matrix_set`, `file_matrices_employees` | R R W W R W R |
| Atividades críticas `critical-activities` | `critical_activities_search`, `critical_activities_get`, `critical_activities_create`, `critical_activities_update`, `critical_activities_courses_*`, `critical_activities_exams_*` (list/create/update) | R R W W R/W R/W |
| Contratações `hirings` | `hirings_search`, `hirings_create`, `hirings_update`, `hirings_files_list`, `hiring_file_download` | R W W R D |
| Mobilizações `workforce-mobilizations` | `mobilizations_search`, `mobilizations_get`, `mobilizations_create`, `mobilizations_update`, `mobilizations_change_status`, `mobilizations_logs`, `mobilizations_files_list`, `mobilizations_trainings_list`, `mobilizations_medical_examinations_list`, `mobilizations_shipments_list`, `mobilizations_shipment_create`, `mobilizations_shipment_cancel`, `mobilizations_shipment_item_respond` | R R W W W R R R R R W* W* W* |
| Gestão de Vencimentos `expiration-management` | `expiration_rules_search`, `expiration_rules_get`, `expiration_rules_create`, `expiration_rules_update`, `expiration_rules_inactivate`, `expiration_rules_recipients_*`, `expiration_occurrences_list`, `expiration_occurrence_review`, `expiration_occurrence_schedule_exam`, `expiration_occurrence_schedule_training`, `expiration_occurrence_training_request` | R R W W W R/W R W W W2 W2 |
| Dashboard `dashboard` | `hr_dashboard_employees`, `hr_dashboard_files`, `hr_dashboard_trainings_matrix`, `hr_dashboard_exams_matrix` (sem resultado clínico), `hr_dashboard_schedules` | R |

`W*`: confirmar na implementação se envio/resposta de remessa notifica alguém; se notificar, vira W2.

Fora: foto do colaborador, arquivos/matriz/exames/equipamentos do colaborador por upload, `export-employee`
(e-mail com relatório), `remember-sign`, `fix-all-matrix`, importações, ativação de regra de vencimento
(dispara o pipeline de e-mail/WhatsApp), `*/generate` e `report-excel`, exclusão disfarçada em
`employees/{eid}/integrations/{id}`.

### Treinamentos (`training-management/*`)

| Página | Tools | Tipo |
|---|---|---|
| Grupos `groups` | `training_groups_search` (sem `course_id` até corrigir), `training_groups_create`, `training_groups_update` | R W W |
| Instrutores `instructors` | `instructors_search`, `instructors_get`, `instructors_create`, `instructors_update` (só se a imagem for opcional no request), `instructors_status_toggle`, `instructors_signature_link`, `instructors_courses_list` | R R W W W W R |
| Cursos `courses` | `courses_search`, `courses_get`, `courses_create`, `courses_update`, `courses_instructors_*`, `courses_roles_*`, `courses_syllabus_*`, `courses_integrations_list`, `course_export_kognes` | R R W W R/W R/W R/W R W2 |
| Treinamentos `trainings` | `trainings_search`, `trainings_get`, `trainings_create`, `trainings_update`, `trainings_logs`, `trainings_add_log`, `trainings_create_signature`, `trainings_store_certificate`, `trainings_certificate_download`, `trainings_update_matrix`, `trainings_check_integration_status`, `training_enroll_kognes` | R R W2 W2 R W W W D W W W2 |
| Matriz de treinamento `trainings-matrices` | `training_matrices_search`, `training_matrices_get`, `training_matrices_create`, `training_matrices_update`, `training_matrices_matrix_get`, `training_matrices_matrix_set`, `training_matrices_employees` | R R W W R W R |
| Solicitações `requests` | `training_requests_search`, `training_requests_create`, `training_requests_update`, `training_request_send_to_pedagogo` (um id por vez) | R W/W2 W W2 |
| Treinamento externo `external-trainings` | `external_trainings_search`, `external_trainings_dashboard`, `external_training_send_link_email`, `external_training_send_link_whatsapp` | R R W2 W2 |

`training_requests_create` é W2 quando `send_to_pedagogo=true`. O envio de link do treinamento externo usa
sempre o e-mail/telefone já cadastrado do aluno; o MCP não aceita destinatário livre.

Fora: imagem de fundo do curso, Moodle (importar, checar conclusão: roda para todos os clientes), sincronização
com o Pedagogo, importações, download de certificados em lote, `report-excel`, matrícula em lote na Kognes/EAD.

### Saúde ocupacional (`occupational-health/*`)

| Página | Tools | Tipo |
|---|---|---|
| Exames `examinations` | `exams_search`, `exams_create`, `exams_update`, `exams_roles_list`, `exams_roles_set`, `exams_fix_matrix` | R W W R W W |
| Tipos de exames `types` | `exam_types_search`, `exam_types_create`, `exam_types_update` | R W W |
| Matriz de exames `examinations-matrices` | `exam_matrices_search`, `exam_matrices_get`, `exam_matrices_create`, `exam_matrices_update`, `exam_matrices_matrix_get`, `exam_matrices_matrix_set`, `exam_matrices_employees` | R R W W R W R |
| Agendamentos `schedules` | `schedules_search` (sem resultado), `schedules_get` (com resultado), `schedules_create` (sem arquivo), `schedules_update`, `schedules_conclude`, `schedules_force_conclude`, `schedules_examinations_list`, `schedules_examinations_add`, `schedules_examinations_update`, `schedules_logs`, `schedules_add_log` | R R W W W W2 R W W R W |

Fora: `GET schedules/{uuid}/report` (PDF), arquivos do agendamento, show de exame/tipo (rota sem método).

### Geral

| Tool | Tipo |
|---|---|
| `erp_permissions` | R |

Contagem aproximada: 230 tools. Mais que o pedagogo (67) porque cobre 35 páginas. Se o número atrapalhar o
agente (contexto e escolha de tool), agrupar sub-recursos em tools com parâmetro `action` na implementação;
decidir medindo, não antes.

Cada tool leva `readOnlyHint` nas R/D e `destructiveHint` nas W2.

## 7. Confirmação em duas etapas (W2)

Mecanismo igual ao pedagogo (`confirmations.ts`): a primeira chamada não executa e devolve um resumo do efeito
e um código de uso único (16 bytes, TTL `MCP_CONFIRMATION_TTL_SECONDS`=300), preso ao usuário, à tool, ao hash
dos parâmetros **e ao `client_id`**. A segunda chamada executa. Qualquer falha queima o código. O resumo
sempre começa com "Cliente: <nome>".

Efeitos que tornam uma escrita W2 (o resumo precisa dizê-los):

| Escrita | Efeito externo |
|---|---|
| Fornecedor criar/editar | `CustomerVendorProfileChanged`: gera exigências de arquivo e formulários de avaliação (e-mail ao fornecedor e usuários) e pode enviar documento de template para assinatura (Firmou/PlugSign) |
| Contato de fornecedor criar/editar | `CustomerVendorContactChanged`: pode enviar documento para assinatura |
| Regra de arquivo do fornecedor | `SyncVendorFileRulesJob`: gera exigências e e-mails |
| Mensagem a um fornecedor | e-mail + portal do fornecedor |
| Atribuir formulário de avaliação | gera resposta e dispara envio para assinatura |
| Colaborador criar/editar | `SyncUserMTJob` (Meus Treinamentos) e, na criação, `SyncPedagogoStudentsJob` |
| Colaborador: sincronizar Kognes; reenviar link de assinatura | API Kognes; provedor de assinatura + e-mail/WhatsApp |
| Treinamento criar/editar | matrícula automática na Kognes; ao concluir, envio do certificado para assinatura se o cliente tiver `auto_send_certificate_for_signature` |
| Treinamento: matricular na Kognes | API Kognes |
| Curso: exportar para Kognes | API Kognes |
| Solicitação enviada ao Pedagogo; ocorrência de vencimento → treinamento ou solicitação | Pedagogo / Kognes |
| Treinamento externo: enviar link | e-mail ou WhatsApp ao aluno |
| DMS: enviar para assinatura; adicionar responsável; notificar responsáveis | provedor de assinatura + e-mail |
| Agendamento: forçar conclusão | ignora as regras de conclusão |

A implementação confere cada linha lendo listeners e jobs antes de marcar a tool; o que aparecer de efeito
externo novo vira W2 (por exemplo `trainings_check_integration_status`, se gravar algo a partir do provedor).

## 8. Dados pessoais e de saúde

- `*_search` mascara CPF, telefone e e-mail (regra do `masking.ts`); CPF completo pode ser filtro.
- `*_get` devolve o registro completo.
- Saúde ocupacional: nenhuma listagem (colaborador, agendamentos, matriz, dashboard) devolve resultado clínico
  (apto/inapto, observações). Resultado só em `schedules_get`. Sem download de relatório de agendamento nem
  de arquivo de exame. Atenção: `employees_files` tem `employee_medical_examination_id`, ou seja, ASO também
  aparece como arquivo do colaborador. `employee_file_download`, `file_manager_download`, `hiring_file_download`
  e os arquivos de mobilização recusam arquivo com `employee_medical_examination_id` preenchido (ou tipo de
  arquivo ligado a exame), e as listagens mostram só que o arquivo existe.
- `compact()` remove nulos, campos de auditoria, `api_token`, `password` e `client_id`.
- O MCP **nunca** envia `client_id` em query ou corpo (ver seção 9, item 1.a).

## 9. Pré-requisitos de backend

Ordem: deploy 1 (erp-api) sozinho, depois deploy 2 (erp-api), depois o erp-mcp novo, por último a limpeza.

### Deploy 1 — segurança (vale para o app também)

- **1.a Vazamento entre clientes em Agendamentos.** `MedicalExaminationsSchedulingRepository::findAll` usa
  `$clientId ?? $request->client_id ?? Auth client` sem checar se é a equipe KEMIS. Aplicar a mesma regra dos
  outros repositórios. Teste de feature: usuário comum com `client_id` de outro cliente não vê nada dele.
- **1.b SQL injection em Cursos.** `CourseRepository:60` passa `columnNames` para `orderByRaw`. Trocar por
  `ListingSort` com whitelist.
- **1.c `orderBy` sem whitelist** em regras de vencimento, agendamentos e treinamento externo (`columnName`/
  `orderData`): migrar para `ListingSort`.

### Deploy 2 — base do MCP

- **2.a Chave.** `generateKey` passa a gerar 64 hex via `hash_hmac('sha256', …, APP_KEY)`, grava
  `sha256`, confere unicidade com `withTrashed`, devolve uma vez; revoga os `tokens` do usuário com
  `origin = 'mcp'` na mesma transação. `auth:webservice` continua funcionando (o guard compara `sha256`).
- **2.b Origem do token.** Migration: `tokens.origin` `string(16)` nullable (status técnico, sem tabela de
  domínio; `null` = painel). Entregar o SQL de produção junto.
- **2.c Canal MCP.** Middleware `mcp_channel`: `hash_equals` de `X-Erp-Mcp-Key` contra `ERP_MCP_KEYS`
  (atual,anterior), `REMOTE_ADDR` em `ERP_MCP_IPS`, sem `X-Forwarded-For`. Falhou: 403 genérico. Conferir
  como o FrankenPHP/Octane do erp-api preenche `REMOTE_ADDR` para chamadas da `kemis_net` (o pedagogo roda
  outra stack) e se o `TrustProxies` reescreve o IP.
- **2.d `POST auth/login-by-token`.** Rota `guest` + `mcp_channel` + `throttle:10,1`; `AuthTokenLoginRequest`
  aceita só 64 hex (`^[a-f0-9]{64}$`); resposta `{ token, expires_in }`; grava `tokens` com `origin = 'mcp'`.
- **2.e Separação no `ManagerAuthentication`.** Token `origin = 'mcp'` sem canal MCP → 401; token do painel
  com canal MCP → 401. Teste de feature para as quatro combinações.
- **2.f Auditoria.** Middleware `LogMcpOrigin` (canal `mcp`, `storage/logs/mcp.log`, 90 dias): escritas
  autenticadas do canal MCP e **leituras** de `occupational-health/*`, com `user_id`, `client_id`, método,
  padrão da rota e status. Nunca corpo, query ou token.
- **2.g Rotas que o MCP usa e estão quebradas** (só as que entram na matriz): busca do "Para análise"
  (joins), filtro `course_id` de Grupos, filtro de fornecedor de Agendamentos, nomes de filtro divergentes
  (`responsible_id` x `representative_id` na central). Cada uma com teste.

### Deploy 3 — erp-mcp novo

Reescrita a partir do pedagogo-mcp (seção 3), `docker-compose` com IP fixo na `kemis_net`, workflow de produção
igual ao do pedagogo (testes, `compose up --build`, healthcheck, checagem do discovery OAuth). README com
Claude Code (`claude mcp add --transport http erp https://mcp.kemis.app/mcp --header "Authorization: Bearer
CHAVE"`) e claude.ai (conector com OAuth).

### Deploy 4 — limpeza do WhatsApp

- erp-api: remover `McpAuthentication` (e o alias no `Kernel`), rotas e controllers `mcp/v1/*`
  (`EmployeeMcp`, `ContractMcp`, `DashboardMcp`), módulo `WhatsappMcp` (OTP no Mongo, resolver por telefone),
  comando `whatsapp:issue-mcp-token`, `config/whatsapp_mcp.php`, `tests/Feature/Mcp/*`, docs do plano WhatsApp.
  Revogar o PAT de sistema do Sanctum com ability `whatsapp-mcp`.
- erp-app: remover `src/pages/whatsapp/access`.
- erp-mcp: remover `docs/kira-agent-profile.md`, `docs/mcp-server-implementation-prompt.md`,
  `docs/handoff-postgres-migration.md` (contém a apikey global da Evolution em texto puro) e os planos da KIRA.
- Migration posterior (fluxo de coluna já migrada): `users.cellphone_e164`, `whatsapp_validated_at`,
  `whatsapp_last_login_at` e tabela `whatsapp_query_logs`, com SQL para produção.
- Fora do código (Wellington): trocar a apikey global da Evolution (continua no histórico do git) e desativar o
  workflow da KIRA no n8n.

## 10. Fora da fase 1

- Exclusões de qualquer tipo.
- Upload de arquivo (proposta registrada para depois: link de upload de uso único servido pelo erp-mcp).
- Ações em massa e relatórios assíncronos (decisão 5).
- Barreira de canal global no erp-api (proxy no erp-app, erp-employees, erp-suppliers): projeto próprio.
- Troca de cliente pelo MCP.
- Rotas sem método no controller (500 hoje): show de Grupos, Contratações, Exames, Tipos, exame do
  agendamento, `hirings` files PUT, `PATCH` lock de file-types e roles, `training-matrix/{id}/critical-activities`,
  `trainings/report-pdf`.
- Transporte stdio.

## 11. Pontos em aberto

1. Como o FrankenPHP do erp-api enxerga o IP do container erp-mcp (item 2.c).
2. Remessas de mobilização notificam alguém? (W ou W2.)
3. `instructors_create`/`update` sem imagem: o request aceita?
4. Quantidade de tools (~230): medir o comportamento do agente e agrupar se preciso.
5. Formulário de avaliação: criar sem arquivo é possível? Se for, `evaluation_forms_create` entra como W.
6. Downloads: o `files.ts` do pedagogo só conhece PDF e XML; os arquivos do ERP têm qualquer tipo. Definir a
   lista de formatos aceitos (PDF, imagens, DOCX/XLSX?) com conferência pelo conteúdo.
7. Endpoints de download não confirmados no levantamento: `customers_file_download`, `vendor_hub_file_download`,
   `employee_file_download` (achar o `show-file` de cada um ou tirar a tool).
8. Observers dos models não conferidos para aprovar/reprovar arquivo da central e aprovação de formulário de
   avaliação: podem ter efeito externo (W ou W2).
9. Rotas autenticadas por JWT fora do `manager_authentication`: a busca não achou nenhuma em `app/Modules`
   (só `auth:sanctum` em `routes/api.php`); conferir de novo na implementação do item 2.e.

## 12. Testes

- MCP: unitários por tool (zod, máscara, ocultação de resultado clínico, bloqueio por página e nível),
  isolamento de sessão, W2 (uso único, expirado, parâmetros divergentes, **cliente trocado entre as etapas**),
  rate limit, OAuth (fluxo completo com stub da API), e2e contra API stub.
- erp-api: testes de feature de cada item do deploy 1 e 2, rodados com `--filter` contra o banco de teste
  local (`docs/superpowers/test-db-setup.md`), nunca produção.
- Verificação no caminho real antes de publicar: chave gerada no painel → Claude Code → `erp_permissions` →
  uma leitura e uma escrita W2 no sandbox/dev, conferindo o `mcp.log`.

## 13. Documentação (`erp-docs`)

Mesma estrutura do `pedagogo-docs` (Docusaurus 3, três instâncias de docs no mesmo site):

| Instância | Pasta | Rota | Sidebar | Link no topo e no rodapé |
|---|---|---|---|---|
| Manual (já existe) | `docs/` | `/docs` | `sidebars.ts` | Manual |
| **API** (nova) | `api-docs/` | `/api` | `sidebarsApi.ts` (autogerada) | API |
| **MCP** (nova) | `mcp-docs/` | `/mcp` | `sidebarsMcp.ts` (autogerada) | MCP (assistente de IA) |

O portal do fornecedor (`supplier-portal-docs/`) continua como está. A página inicial ganha os dois atalhos, como no pedagogo.

### API (`api-docs/`)

- `index.md`: o que a API faz, "toda chamada é feita em nome de um usuário", como começar em três passos
  (gerar a chave em Usuários, trocar em `POST /auth/login-by-token`, enviar `Authorization: Bearer <JWT>`).
- `authentication.md`: chave do usuário (64 hex, mostrada uma vez, gerar de novo revoga as sessões do MCP),
  `login-by-token` (corpo, resposta `{ token, expires_in }`, erros 401/403/422/429, throttle 10/min), validade de
  24 h, renovação, e o aviso de que o `login-by-token` só aceita chamadas do canal autorizado (o servidor MCP da
  KEMIS); integrações de terceiros falam com a equipe KEMIS.
- `conventions.md`: base URL, JSON, listagem (`search`, `per_page`, `page`, `column`, `order`; sem `per_page` a
  resposta é um array), paginação no formato Laravel, permissões por página (1/2/3, somente leitura recebe 403),
  cliente atual, erros e limites (60/min por usuário).
- Uma pasta por área com `_category_.json` e uma página por tela, **só das 35 páginas da fase 1** (seção 6):
  `administrative/`, `dms/`, `human-resources/`, `training-management/`, `occupational-health/`. Cada página
  lista os endpoints que o MCP usa (método, caminho, parâmetros, exemplo de resposta enxuto) e diz quais
  escritas têm efeito externo. Nada de exclusão, upload ou ação em massa.

### MCP (`mcp-docs/`)

- `index.md`: o que é, endereço `https://mcp.kemis.app/mcp`, "o assistente age com o acesso do próprio
  usuário", tabela por área (consultar / cadastrar e alterar / com confirmação), o que fica fora da fase 1
  (exclusões, upload, ações em massa).
- `configuracao.md`: passo a passo para gerar a chave em Usuários; conectar no claude.ai/Claude Desktop
  (conector personalizado + tela de autorização onde se cola a chave) e no Claude Code (`claude mcp add
  --transport http erp https://mcp.kemis.app/mcp --header "Authorization: Bearer CHAVE"`); primeira conversa
  sugerida ("quais são minhas permissões?"); trocar ou revogar a chave.
- `seguranca.md`: acesso do grupo, confirmação em duas etapas e o que ela cobre, cliente atual, dados mascarados,
  regra de dados de saúde, o que é registrado em log, cuidados com a chave.

### Publicação

O `erp-docs` publica pela integração do repositório (push na branch padrão). Publicar ao final da
implementação, depois de `npm run build` sem erro e sem link quebrado.
