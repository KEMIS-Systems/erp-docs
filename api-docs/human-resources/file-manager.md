---
title: Gerenciador de arquivos
slug: /human-resources/file-manager
sidebar_position: 5
---

# Gerenciador de arquivos

Os arquivos de todos os colaboradores do cliente em uma só listagem, com filtros por colaborador,
categoria, situação e vencimento. Corresponde à tela **Gerenciador de arquivos** do módulo Recursos Humanos.
Os registros são os mesmos da aba Arquivos de [Colaboradores](./employees.md).

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/human-resources/file-manager` | Lista os arquivos dos colaboradores |
| GET | `/human-resources/file-manager/{employee_id}/show-file/{file_id}` | Baixa um arquivo |
| GET | `/human-resources/file-manager/employees` | Lista de apoio: colaboradores |
| GET | `/human-resources/file-manager/file-types` | Lista de apoio: categorias de arquivos |

O `{employee_id}` é o `id` numérico do colaborador e o `{file_id}`, o `id` numérico do arquivo.

## GET /human-resources/file-manager

Lista os arquivos dos colaboradores do cliente (colaboradores apagados ficam de fora). Sem `column`, a ordem
é: vigentes antes de obsoletos, depois nome do colaborador, categoria e descrição. Arquivos privados só
aparecem para quem tem acesso avançado (nível 3) à tela.

O ASO também aparece aqui: arquivo com `employee_medical_examination_id` preenchido é o arquivo de um exame.
Pelo MCP, a listagem mostra só que o arquivo existe, sem resultado clínico.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca na categoria, na descrição, no nome, CPF, matrícula e e-mail do colaborador, na categoria funcional, no contrato, na empresa e no curso ligado ao arquivo |
| employee_id | `id` do colaborador |
| file_type_id | `id` da categoria de arquivo |
| role_id | `id` da categoria funcional do colaborador (aceita lista) |
| department_id | `id` do departamento do colaborador |
| cost_center_id | `id` do centro de custo do colaborador |
| contract_id | `id` do contrato: contrato principal do colaborador ou um contrato vinculado a ele |
| status_id | `id` da situação do colaborador (aceita lista) |
| activeStatus | Quando informado, exclui os colaboradores desligados |
| obsolete | `1`: só obsoletos; `0`: só vigentes |
| ok | Quando informado, só arquivos enviados, vigentes e não vencidos |
| not_ok | Quando informado, só arquivos pendentes (sem envio) ou vencidos |
| start_date, end_date | Faixa de vencimento (`expiration_date`) |
| column | Coluna para ordenar: `employee_name`, `enroll`, `file_type`, `description`, `expiration_date`, `obsolete`, `private`, `matrix`, `role_name`, `contract`, `manager_name`, `created_at`, `updated_at`, `user_create_name`, `user_update_name` |
| order | Sentido da ordenação: `asc` ou `desc` |
| per_page | Quantidade de registros por página |
| page | Número da página, quando `per_page` é informado |

**Resposta** (200): lista, direta ou paginada. Campos principais: `id`, `employee_id`, `employee_name`,
`enroll`, `role_name`, `contract`, `manager_name`, `file_type_id`, `file_type`, `description`,
`expiration_date`, `obsolete`, `private`, `matrix`, `upload_id` (vazio quando o arquivo ainda não foi
enviado), `employee_training_id`, `employee_medical_examination_id`, `digital_signature_id` e os objetos
`upload` e `digital_signature_document`.

```json
{
  "current_page": 1,
  "data": [
    {
      "id": 88120,
      "employee_id": 5012,
      "employee_name": "Colaborador Exemplo",
      "enroll": "00042",
      "file_type_id": 12,
      "file_type": "Exemplo de categoria",
      "description": "Arquivo exemplo",
      "expiration_date": "2027-03-31",
      "obsolete": 0,
      "private": 0,
      "upload_id": 70311,
      "employee_medical_examination_id": null
    }
  ],
  "per_page": 20,
  "total": 1
}
```

Exemplo:

```bash
curl "https://api.kemis.app/human-resources/file-manager?per_page=20" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao>"
```

## GET /human-resources/file-manager/\{employee_id\}/show-file/\{file_id\}

Baixa o arquivo. Se o arquivo foi enviado para assinatura digital, devolve o documento da assinatura.

Pelo MCP, o download é recusado quando o arquivo está ligado a um exame (`employee_medical_examination_id`
preenchido ou categoria de arquivo ligada a exame).

**Resposta** (200): o arquivo, para download. Arquivo que não é do colaborador informado ou de outro cliente
devolve 404; arquivo privado para quem não tem acesso avançado devolve 400; arquivo ainda não enviado
devolve 204.

## Listas de apoio

### GET /human-resources/file-manager/employees

Colaboradores do cliente, para o filtro `employee_id`. Aceita os mesmos parâmetros e devolve a mesma resposta
de `GET /human-resources/employees`, descritos em [Colaboradores](./employees.md).

### GET /human-resources/file-manager/file-types

Categorias de arquivos do cliente, para o filtro `file_type_id`. Aceita os mesmos parâmetros e devolve a
mesma resposta de `GET /human-resources/file-types`, descritos em [Categorias de arquivos](./file-types.md).

Exclusões, envio de arquivos e ações em massa desta tela não fazem parte desta referência.
