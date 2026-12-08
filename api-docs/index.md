---
title: API
sidebar_label: Visão geral
slug: /
sidebar_position: 1
---

# API do KEMIS ERP

A API do KEMIS ERP é a mesma que as telas do sistema usam: consultar e cadastrar
clientes, fornecedores, contratos, documentos, colaboradores, treinamentos,
exames e demais registros. Toda chamada é feita **em nome de um usuário**: a
API usa a **chave do usuário** e respeita o acesso que esse usuário tem no
sistema.

Esta referência cobre as telas que o **[MCP](/mcp)** (o assistente de IA) usa na
fase 1: 35 telas de cinco módulos, só com as consultas, os cadastros e as
alterações. Exclusões, envio de arquivos e ações em massa não fazem parte dela.

## Como começar

1. **[Gere a chave do usuário](./authentication.md#1-gerar-a-chave-do-usuário)**
   na tela **Usuários**. Cada usuário tem a sua.
2. **[Troque a chave por uma sessão](./authentication.md#2-obter-a-sessão)**
   chamando `POST /auth/login-by-token`. A resposta traz o token de sessão
   (JWT) e o instante em que ele expira.
3. **Envie o token de sessão** no cabeçalho `Authorization: Bearer <JWT>` em
   todas as demais chamadas.

:::info Canal autorizado
Na fase 1, `POST /auth/login-by-token` só responde ao canal autorizado, que é o
servidor MCP da KEMIS. Para integrar outro sistema, fale com a equipe KEMIS.
:::

As regras gerais (endereço base, formato das respostas, paginação, permissões e
erros) estão em **[Convenções](./conventions.md)**.

## O que a sessão pode fazer

- A sessão tem o **mesmo acesso** do usuário que gerou a chave: as mesmas
  telas, dentro dos pacotes vigentes do cliente e do grupo de acesso do usuário,
  com o mesmo nível (somente leitura, completo ou avançado).
- Só enxerga e altera dados do **cliente atual** do usuário.
- Se o usuário ou o cliente for inativado, a sessão deixa de funcionar na
  próxima chamada.

## Referência por módulo

A referência segue os módulos do menu do ERP. Cada página corresponde a uma
tela e lista os endpoints, os parâmetros, os campos aceitos, o que cada um
devolve e quais escritas têm efeito fora do ERP (e-mail, WhatsApp, assinatura
digital, Kognes, Pedagogo).

- **[Administrativo](./administrative/index.md)**
- **[Gestão de documentos](./dms/index.md)**
- **[Recursos Humanos](./human-resources/index.md)**
- **[Gestão de Treinamentos](./training-management/index.md)**
- **[Saúde Ocupacional](./occupational-health/index.md)**
