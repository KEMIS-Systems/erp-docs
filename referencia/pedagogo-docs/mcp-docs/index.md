---
title: MCP
sidebar_label: Visão geral
slug: /
sidebar_position: 1
---

# MCP: o Pedagogo na IA da empresa

O servidor MCP do Pedagogo permite que um assistente de IA, como o Claude, consulte e cadastre informações no Pedagogo em linguagem natural. Por exemplo: "liste as turmas da empresa X", "cadastre este aluno" ou "quanto há para faturar neste mês?".

O assistente age **com o acesso do próprio usuário**. Tudo o que o grupo de acesso do usuário não libera continua bloqueado, e o assistente avisa que o perfil não dá acesso.

O endereço do servidor é `https://mcp.pedagogo.app/mcp`.

Para começar, siga o **[passo a passo de configuração](./configuracao.md)**. As regras de acesso e de proteção de dados estão em **[Segurança](./seguranca.md)**.

## O que o assistente consegue fazer

| Área | Consultar | Cadastrar e alterar |
| --- | --- | --- |
| Alunos | sim | sim |
| Empresas | sim | sim |
| Cursos | sim | sim |
| Instrutores | sim | sim |
| Contratos | sim | sim, e cancelar (com confirmação) |
| Turmas | sim | sim, incluindo alunos e instrutores |
| Classes práticas | sim | sim, incluindo alunos |
| Alunos online (EAD) | sim | sim, incluindo matrícula e envio à Kognes (com confirmação) |
| Solicitações de treinamento | sim | matricular e recusar (com confirmação) |
| Faturamento (a faturar e faturado) | sim | gerar faturamento |
| Notas fiscais | sim | não |
| Assinatura digital | sim | não |

Não é possível, pelo assistente: apagar registros, baixar o PDF ou o XML de uma nota fiscal e baixar documentos de assinatura digital.

## Exemplos de pedidos

* "Quais áreas do Pedagogo eu tenho acesso?"
* "Liste as empresas cadastradas."
* "Busque o aluno com o CPF 000.000.000-00."
* "Quais turmas estão em andamento para a empresa X?"
* "Quanto há para faturar neste mês?"
* "Crie uma turma do curso NR 35 para a empresa X."
