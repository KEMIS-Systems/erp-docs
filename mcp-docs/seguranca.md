---
title: Segurança
slug: /seguranca
sidebar_position: 3
---

# Segurança e permissões

## Acesso do grupo

O assistente usa as **mesmas permissões** do usuário nas telas do ERP: as telas
do pacote vigente do cliente que o grupo de acesso do usuário libera, com o
mesmo nível. O nível 1 é somente leitura. Para cadastrar ou alterar, o usuário
precisa do nível 2 ou 3 na tela correspondente (veja
**[Grupos de acesso](/docs/modules/administrative/access-groups)**).

O assistente mostra todas as ferramentas, mesmo as de telas que o usuário não
acessa. Ao pedir algo sem permissão, ele avisa que o perfil não dá acesso, sem
buscar os dados.

## Confirmação em duas etapas

Ações com efeito fora do ERP não são executadas de imediato. Na primeira etapa o
assistente descreve o que vai acontecer, começando pelo cliente
("Cliente: ..."), e recebe um código. A ação só é executada na segunda etapa,
depois da sua confirmação.

O código vale **5 minutos** e uma única vez, só para o mesmo usuário, a mesma
ação, os mesmos dados e o **mesmo cliente**. Se o cliente atual mudar entre as
duas etapas, o código não vale. Qualquer falha invalida o código.

A confirmação cobre:

| Ação | Efeito fora do ERP |
| --- | --- |
| Cadastrar ou alterar fornecedor (ou cliente que também é fornecedor) | Gera exigências de arquivo e formulários de avaliação, com e-mail ao fornecedor e aos usuários, e pode enviar documento para assinatura |
| Cadastrar ou alterar contato de fornecedor | Pode enviar documento para assinatura |
| Regra de arquivo do fornecedor | Gera exigências de arquivo e e-mails |
| Mensagem a um fornecedor | E-mail e portal do fornecedor |
| Atribuir formulário de avaliação | Gera a resposta e a envia para assinatura |
| Cadastrar ou alterar colaborador | Sincroniza com o Meus Treinamentos e, no cadastro, com o Pedagogo |
| Sincronizar colaborador com a Kognes; reenviar link de assinatura | Kognes; provedor de assinatura, e-mail ou WhatsApp |
| Cadastrar ou alterar treinamento | Matrícula automática na Kognes e, ao concluir, envio do certificado para assinatura (se o cliente usar esse envio automático) |
| Guardar certificado com envio para assinatura; conferir a conclusão no Moodle | Provedor de assinatura e e-mail; Moodle, e a conclusão pode enviar o certificado para assinatura |
| Matricular treinamento na Kognes; exportar curso para a Kognes | Kognes |
| Enviar solicitação ao Pedagogo; gerar treinamento ou solicitação a partir de um vencimento | Pedagogo ou Kognes |
| Enviar link de treinamento externo | E-mail ou WhatsApp ao aluno, sempre no contato já cadastrado |
| Gestão de documentos: enviar para assinatura, adicionar responsável, notificar responsáveis | Provedor de assinatura e e-mail |
| Forçar a conclusão de um agendamento | Ignora as regras de conclusão |

O assistente **não apaga** nada, não envia arquivos e não faz ações em massa
(veja **[o que fica fora da fase 1](./index.md#o-que-fica-fora-da-fase-1)**).

## Cliente atual

O assistente age no **cliente atual** do usuário, o mesmo selecionado nas telas
do ERP, lido a cada pedido. A consulta "minhas permissões" e toda confirmação
mostram o nome do cliente. Na fase 1 não há troca de cliente pelo assistente.

## Dados mascarados

Nas listagens, CPF, telefone e e-mail aparecem mascarados. Os dados completos só
aparecem ao abrir um registro específico. O CPF completo pode ser usado como
filtro de busca. Senhas, chaves e campos internos nunca são devolvidos.

## Dados de saúde

* Nenhuma listagem (colaboradores, agendamentos, matriz de exames, dashboards)
  traz resultado clínico, como apto, inapto e observações.
* O resultado do exame só aparece ao consultar **um agendamento específico**.
* O assistente não baixa o relatório do agendamento nem arquivos de exame (ASO).
  Um ASO guardado como arquivo do colaborador aparece só como existente nas
  listagens, e o download é recusado.
* Toda consulta a Saúde Ocupacional fica registrada no log de auditoria.

## O que é registrado

* No ERP, um log de auditoria do canal MCP guarda, por 90 dias, toda escrita feita
  pelo assistente e toda leitura de Saúde Ocupacional: usuário, cliente, método,
  rota e status da resposta. O log nunca guarda o conteúdo enviado, os filtros
  nem tokens.
* Como nas telas, cada registro criado ou alterado guarda o usuário que fez a
  alteração.
* O servidor MCP nunca registra a chave, o token de sessão nem o conteúdo das
  requisições.

## Limite de uso

São 30 requisições por minuto para cada chave. Na tela de autorização do
claude.ai, são 10 tentativas a cada 15 minutos por endereço IP.

## Cuidados com a chave

* A chave funciona como uma senha: quem a tiver age como o usuário. Não a envie
  por e-mail, chat ou planilha, nem a cole em conversas com a IA.
* Gerar outra chave invalida a anterior na hora e encerra as sessões do
  assistente desse usuário. Faça isso se suspeitar de vazamento.
* Inativar o usuário, ou o cliente, corta o acesso na próxima chamada.
* A chave é a mesma usada pela **[API do KEMIS ERP](/api/authentication)**.
