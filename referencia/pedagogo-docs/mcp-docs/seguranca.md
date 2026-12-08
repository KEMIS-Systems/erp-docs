---
title: Segurança
slug: /seguranca
sidebar_position: 3
---

# Segurança e permissões

* **Permissões.** As áreas que o grupo de acesso do usuário não libera ficam bloqueadas. Nível de acesso 1 é somente leitura. Para cadastrar ou alterar, o usuário precisa do nível 2 ou 3 na tela correspondente (veja **[Grupos de acesso](/docs/modules/administrative/access-groups)**).
* **Confirmação em duas etapas.** Ações difíceis de desfazer não são executadas de imediato: o assistente primeiro descreve o que vai acontecer e só executa depois da sua confirmação. Valem para cancelar contrato, matricular ou recusar solicitação de treinamento e enviar matrícula à Kognes, que consome crédito.
* **Dados mascarados.** Nas listagens, CPF, telefone e e-mail aparecem mascarados. Os dados completos só aparecem ao abrir um registro específico.
* **Somente registros da sua empresa.** O assistente só altera registros que ele encontrou antes, por uma busca feita pelo próprio usuário.
* **Limite de uso.** São 30 requisições por minuto para cada chave.
* **Chave de API.** Funciona como uma senha. Gerar outra chave invalida a anterior, e apagar o usuário impede o acesso. A chave é a mesma usada pela [API do Pedagogo](/api/authentication).
