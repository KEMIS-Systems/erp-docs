---
title: Administrativo
sidebar_label: Visão geral
slug: /administrative
sidebar_position: 1
---

# API: Administrativo

Endpoints dos cadastros-base do sistema: grupos de acesso, usuários,
departamentos, alunos, empresas, instrutores, colaboradores, fornecedores e
configurações. Cada recurso corresponde a uma tela do módulo **Administrativo**
do Pedagogo. As regras gerais de cabeçalhos, paginação e erros estão em
**[Convenções](../conventions.md)**.

| Recurso | Tela | Página |
| --- | --- | --- |
| Grupos de acesso | **Grupos de acesso** | [Grupos de acesso](./access-groups/index.md) |
| Usuários | **Usuários** | [Usuários](./users.md) |
| Departamentos | **Departamentos** | [Departamentos](./departments.md) |
| Alunos | **Alunos** | [Alunos](./students/index.md) |
| Empresas | **Empresas** | [Empresas](./business/index.md) |
| Instrutores | **Instrutores** | [Instrutores](./instructors/index.md) |
| Colaboradores | **Colaboradores** (pacote Premium) | [Colaboradores](./employees/index.md) |
| Fornecedores | **Fornecedores** | [Fornecedores](./vendors/index.md) |
| Configurações | **Configurações** | [Configurações](./settings/index.md) |

## Chave de API do usuário

A chave usada para obter o token de sessão é gerada em
`PATCH /administrative/users/{uuid}/generate-key`, ou pelo botão correspondente
na tela Usuários. Veja **[Autenticação](../authentication.md)** e
**[Usuários](./users.md)**.
