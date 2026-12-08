---
title: Recursos Humanos
sidebar_label: Visão geral
slug: /human-resources
sidebar_position: 1
---

# API: Recursos Humanos

O módulo Recursos Humanos cuida do cadastro dos colaboradores e de tudo o que se exige deles: categorias
funcionais, arquivos, atividades críticas, matrizes de treinamentos e de exames, contratações, mobilizações
para contratos e avisos de vencimento. Todas as rotas começam com `/human-resources` e exigem o token de
sessão. Parâmetros de paginação, ordenação, erros e formatos seguem as [Convenções](../conventions.md).

| Recurso | Tela | Página |
| --- | --- | --- |
| `file-types` | Categorias de arquivos | [Categorias de arquivos](./file-types.md) |
| `roles` | Categorias funcionais | [Categorias funcionais](./roles.md) |
| `employees` | Colaboradores | [Colaboradores](./employees.md) |
| `file-manager` | Gerenciador de arquivos | [Gerenciador de arquivos](./file-manager.md) |
| `file-matrices` | Matriz de arquivos | [Matriz de arquivos](./file-matrices.md) |
| `critical-activities` | Atividades críticas | [Atividades críticas](./critical-activities.md) |
| `hirings` | Contratações | [Contratações](./hirings.md) |
| `workforce-mobilizations` | Mobilizações | [Mobilizações](./workforce-mobilizations.md) |
| `expiration-management` | Gestão de Vencimentos | [Gestão de Vencimentos](./expiration-management.md) |
| `dashboard` | Dashboard | [Dashboard](./dashboard.md) |

Dados de saúde: o ASO aparece como arquivo do colaborador (arquivo com `employee_medical_examination_id`
preenchido). Pelo MCP, as listagens mostram só que esse arquivo existe e os downloads de arquivo recusam
arquivo ligado a exame; nenhuma listagem traz resultado clínico.
