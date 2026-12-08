---
title: Administrativo
sidebar_label: Visão geral
slug: /administrative
sidebar_position: 1
---

# API: Administrativo

O módulo Administrativo reúne os cadastros de clientes e fornecedores, a estrutura da
organização (departamentos, centros de custo e gestores), os contratos, a Central de
Fornecedores, os formulários de avaliação de fornecedores, as configurações do módulo e o
dashboard. Cliente e fornecedor são o mesmo cadastro: algumas escritas em Clientes têm efeito
externo quando o registro também é fornecedor. As escritas com efeito externo (e-mail ao
fornecedor, envio para assinatura) estão marcadas em cada página.

| Recurso | Tela | Página |
| --- | --- | --- |
| `customers` | Clientes | [Clientes](./customers.md) |
| `vendors` | Fornecedores | [Fornecedores](./vendors.md) |
| `departments` | Departamentos | [Departamentos](./departments.md) |
| `cost-centers` | Centros de custo | [Centros de custo](./cost-centers.md) |
| `managers` | Gestores | [Gestores](./managers.md) |
| `contracts` | Contratos | [Contratos](./contracts.md) |
| `vendor-hub` | Central de Fornecedores | [Central de Fornecedores](./vendor-hub.md) |
| `evaluation-forms` | Formulários de avaliação | [Formulários de avaliação](./evaluation-forms.md) |
| `settings` | Configurações | [Configurações](./settings.md) |
| `dashboard` | Dashboard | [Dashboard](./dashboard.md) |

Todos os caminhos começam com `/administrative/`. Formato das respostas, paginação, permissões
por página e erros estão em [Convenções](../conventions.md).
