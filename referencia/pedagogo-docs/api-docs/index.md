---
title: API
sidebar_label: Visão geral
slug: /
sidebar_position: 1
---

# API do Pedagogo

A API do Pedagogo permite que outros sistemas façam o mesmo que o usuário faz
nas telas: consultar e cadastrar cursos, alunos, turmas, matrículas,
lançamentos e demais registros. Toda chamada é feita **em nome de um usuário**:
a API usa o **token do usuário** e respeita o acesso que esse usuário tem no
sistema.

## Como começar

1. **[Gere o token do usuário](./authentication.md)**
   na tela Usuários. Cada usuário tem o seu.
2. **[Troque o token por uma sessão](./authentication.md)**
   chamando `POST /auth/login-by-token`. A resposta traz o token de sessão
   (JWT) e o instante em que ele expira.
3. **Envie o token de sessão** no cabeçalho `Authorization: Bearer ...` em
   todas as demais chamadas.

As regras gerais (endereço base, formato das respostas, paginação, erros) estão
em **[Convenções](./conventions.md)**.

## O que o token do usuário pode fazer

- O token de sessão tem o **mesmo acesso** do usuário que o gerou: as mesmas
  telas, do pacote contratado e do grupo de acesso do usuário.
- Só enxerga e altera dados da **empresa cliente** do usuário.
- Se o usuário ou o cliente for inativado, o token deixa de funcionar.

Por isso, crie usuários específicos para integrações, com um grupo de acesso
que libere apenas as telas necessárias (veja **Grupos de acesso**, no módulo
Administrativo).

## Referência por módulo

A referência segue os módulos do menu do Pedagogo. Cada página lista os
endpoints do recurso, o que cada um faz, os campos que aceita e o que devolve.

- **[Administrativo](./administrative/index.md)**
- **[Comercial](./comercial/index.md)**
- **[Operacional](./operational/index.md)**
- **[Faturamento](./invoicing/index.md)**
- **[CRM](./crm/index.md)**
- **[Financeiro](./financial/index.md)**
- **[Gestão de equipamentos](./equipment-management/index.md)**
- **[Almoxarifado](./warehouse/index.md)**
- **[Controle patrimonial](./equity-controls/index.md)**
- **[Assinatura digital](./digital-signature/index.md)**
- **[Perfil e painel](./profile/index.md)**
