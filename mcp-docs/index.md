---
title: MCP
sidebar_label: Visão geral
slug: /
sidebar_position: 1
---

# MCP: o KEMIS ERP na IA da empresa

O servidor MCP do KEMIS ERP permite que um assistente de IA, como o Claude,
consulte e cadastre informações no ERP em linguagem natural. Por exemplo:
"quais colaboradores têm treinamento vencendo neste mês?", "cadastre este
fornecedor" ou "liste os documentos com revisão atrasada".

O assistente age **com o acesso do próprio usuário**. Ele enxerga tudo o que o
MCP oferece, mas só executa o que o grupo de acesso do usuário permite, e avisa
quando o perfil não dá acesso. Ele age sempre no **cliente atual** do usuário.

O endereço do servidor é `https://mcp.kemis.app/mcp`.

Para começar, siga o **[passo a passo de configuração](./configuracao.md)**. As
regras de acesso e de proteção de dados estão em **[Segurança](./seguranca.md)**.

## O que o assistente consegue fazer

Na fase 1, o assistente cobre 35 telas de cinco módulos. Na coluna **Com
confirmação** estão as ações com efeito fora do ERP (e-mail, WhatsApp,
assinatura digital, Kognes, Pedagogo): o assistente descreve o que vai acontecer
e só executa depois que você confirma (veja
**[Confirmação em duas etapas](./seguranca.md#confirmação-em-duas-etapas)**).

### Administrativo

| Tela | Consultar | Cadastrar e alterar | Com confirmação |
| --- | :---: | --- | --- |
| Clientes | sim | clientes, contatos, bloquear e desbloquear | cadastrar e alterar quando o cliente também é fornecedor |
| Fornecedores | sim, com contatos, arquivos, regras de arquivo e mensagens | bloquear e desbloquear | cadastrar e alterar fornecedor, contatos e regras de arquivo; enviar mensagem; atribuir formulário de avaliação |
| Departamentos | sim | departamentos, seções e empresas | — |
| Centros de custo | sim | sim | — |
| Gestores | sim (árvore) | sim | — |
| Contratos | sim, com painel, colaboradores e arquivos | contratos, regras de tarefa, confirmar pendências, mover arquivo para o cliente | — |
| Central de Fornecedores | sim, com respostas de avaliação | aprovar e reprovar arquivos, aprovar avaliação | — |
| Formulários de avaliação | sim, com respostas | seções, questões, opções, aprovadores; aprovar e recalcular resposta | — |
| Configurações | sim | categorias, classificações, tipos de arquivo, categorias de arquivo de contrato | — |
| Dashboard | sim | — | — |

### Gestão de documentos

| Tela | Consultar | Cadastrar e alterar | Com confirmação |
| --- | :---: | --- | --- |
| Categorias | sim | sim | — |
| Arquivos | sim, com anexos, revisões, relações, departamentos e responsáveis | relações e departamentos | adicionar responsável, notificar responsáveis, enviar para assinatura |
| Para análise | sim | revisar, aprovar e reprovar | — |
| Dashboard | sim (vencidos) | — | — |

### Recursos Humanos

| Tela | Consultar | Cadastrar e alterar | Com confirmação |
| --- | :---: | --- | --- |
| Categorias de arquivos | sim | sim, com categorias funcionais | — |
| Categorias funcionais | sim | sim, com cursos, categorias de arquivo e correção da matriz | — |
| Colaboradores | sim, com contratos, arquivos, treinamentos, matriz, exames e agendamentos | marcar arquivo como obsoleto, criar assinatura do arquivo | cadastrar e alterar colaborador, reenviar link de assinatura, sincronizar com a Kognes |
| Gerenciador de arquivos | sim | — | — |
| Matriz de arquivos | sim | sim | — |
| Atividades críticas | sim | sim, com cursos e exames | — |
| Contratações | sim | sim | — |
| Mobilizações | sim, com log, arquivos, treinamentos, exames e remessas | mobilizações, status, remessas | — |
| Gestão de Vencimentos | sim, com ocorrências | regras, destinatários, inativar regra, revisar ocorrência, agendar exame | gerar treinamento ou solicitação a partir de uma ocorrência |
| Dashboard | sim | — | — |

### Gestão de Treinamentos

| Tela | Consultar | Cadastrar e alterar | Com confirmação |
| --- | :---: | --- | --- |
| Grupos | sim | sim | — |
| Instrutores | sim, com cursos | sim, ativar e inativar, link de assinatura | — |
| Cursos | sim, com integrações | cursos, instrutores, categorias funcionais, conteúdo programático | exportar para a Kognes |
| Treinamentos | sim, com log | log, documento de assinatura, certificado, matriz | cadastrar e alterar treinamento, matricular na Kognes, enviar certificado para assinatura, conferir a conclusão no Moodle |
| Matriz de treinamento | sim | sim | — |
| Solicitações | sim | sim | criar com envio ao Pedagogo, enviar ao Pedagogo |
| Treinamento externo | sim, com painel | — | enviar o link por e-mail ou WhatsApp |

### Saúde Ocupacional

| Tela | Consultar | Cadastrar e alterar | Com confirmação |
| --- | :---: | --- | --- |
| Exames | sim | sim, com categorias funcionais e correção da matriz | — |
| Tipos de exames | sim | sim | — |
| Matriz de exames | sim | sim | — |
| Agendamentos | sim (resultado só na consulta individual) | sim, com exames, log e conclusão | forçar a conclusão |

Além das telas, o assistente tem a consulta **"minhas permissões"**, que mostra
o cliente atual e, por tela, o nível de acesso do usuário.

A lista de endpoints que o assistente usa em cada tela está na
**[referência da API](/api)**.

## O que fica fora da fase 1

Não é possível, pelo assistente:

* **apagar** registros de qualquer tipo;
* **enviar arquivos** (upload): fotos, documentos, anexos, revisões, arquivos de
  colaborador, de contrato e de agendamento;
* fazer **ações em massa**: importações por planilha, mensagens em massa,
  lembretes de assinatura em lote, ativação de regra de vencimento, correção da
  matriz de todos os colaboradores, sincronizações e importações com Moodle,
  Kognes e Pedagogo, publicação de formulário de avaliação;
* gerar **relatórios** em PDF ou Excel e exportações enviadas por e-mail;
* baixar o relatório de um agendamento ou um arquivo de exame (ASO);
* **trocar de cliente**: o assistente age no cliente atual, e a troca é feita nas
  telas do ERP.

## Exemplos de pedidos

* "Quais são minhas permissões?"
* "Liste os fornecedores com documentos pendentes de aprovação."
* "Busque o colaborador com o CPF 000.000.000-00 e mostre os treinamentos dele."
* "Quais documentos estão com revisão vencida no departamento de Qualidade?"
* "Cadastre o centro de custo Obra Exemplo com o código CC-01."
* "Envie o link do treinamento externo ao aluno Fulano por e-mail." (pede confirmação)
