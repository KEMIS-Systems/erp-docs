---
title: Configuração
slug: /configuracao
sidebar_position: 2
---

# Configurar na IA da empresa

O passo a passo para conectar o assistente de IA da sua empresa ao KEMIS ERP.

## 1. Gerar a chave do usuário

A chave identifica o usuário no assistente. Use o usuário de quem vai conversar
com a IA, porque é o acesso dele que vale.

1. Abra **Administrativo > Usuários**.
2. Na linha do usuário, clique em ![Key](/img/icons/Key.png) **Gerar chave de API**.
3. Clique em copiar. A chave aparece **uma única vez**.

A chave tem 64 caracteres (números e letras de `a` a `f`). Trate-a como uma
senha: não a envie por e-mail, não a coloque em planilhas nem em conversas.

O botão aparece para quem tem permissão de edição na tela **Usuários**.

:::note Já tinha uma chave?
As chaves geradas antes do MCP (80 caracteres) não funcionam no assistente. Gere
a chave de novo. A chave nova substitui a antiga também nas integrações que já
usavam a chave do usuário: atualize-as.
:::

## 2. Conectar o assistente

O endereço do servidor é sempre `https://mcp.kemis.app/mcp`.

### claude.ai e Claude Desktop

1. Em **Configurações > Conectores**, clique em **Adicionar conector
   personalizado**.
2. Dê um nome (por exemplo, **KEMIS ERP**) e informe a URL
   `https://mcp.kemis.app/mcp`.
3. Clique em **Conectar**. Abre a tela de autorização do KEMIS ERP.
4. Cole a chave do usuário e confirme.

A chave fica guardada, cifrada, na autorização do conector: você não precisa
colá-la de novo nas conversas. A autorização se renova sozinha; se ficar 30 dias
sem uso, o claude.ai pede para conectar de novo.

### Claude Code

No terminal, execute:

```bash
claude mcp add --transport http erp https://mcp.kemis.app/mcp --header "Authorization: Bearer SUA_CHAVE"
```

Reinicie a sessão do Claude Code para que as ferramentas do ERP apareçam.

### Outros assistentes e automações (n8n e semelhantes)

Qualquer cliente que aceite um servidor MCP por HTTP com cabeçalho
personalizado serve. Cadastre:

| Campo | Valor |
| --- | --- |
| Tipo / transporte | HTTP (Streamable HTTP) |
| URL | `https://mcp.kemis.app/mcp` |
| Cabeçalho | `Authorization: Bearer SUA_CHAVE` |

Se o assistente da sua empresa só aceita servidores sem cabeçalho de
autenticação e sem OAuth, peça ajuda à equipe de TI ou à KEMIS.

## 3. Primeira conversa

Peça ao assistente: **"quais são minhas permissões?"**. Ele responde com o
cliente atual e a lista de telas, com o nível de acesso do usuário em cada uma.
Se a lista aparecer, a conexão está funcionando.

Depois, experimente uma consulta, como **"liste os departamentos"** ou **"quais
colaboradores têm exame vencido?"**.

## Problemas comuns

| Sintoma | O que verificar |
| --- | --- |
| O assistente não mostra as ferramentas do ERP | Reinicie a sessão ou o aplicativo depois de configurar. |
| Erro de autenticação | A chave foi copiada inteira, sem espaços? Foi gerada outra chave depois? É uma chave antiga, de 80 caracteres? |
| "Seu perfil não dá acesso" | O grupo de acesso do usuário, ou o pacote do cliente, não libera aquela tela. Um administrador pode liberar em **Administrativo > Grupos de acesso**. |
| "Seu grupo tem acesso somente leitura" | Cadastrar e alterar exigem nível 2 ou 3 na tela correspondente. |
| O assistente mostra dados do cliente errado | O assistente age no cliente atual do usuário. Troque o cliente nas telas do ERP e repita o pedido. |
| O código de confirmação não vale mais | O código vale 5 minutos, uma única vez, e só com os mesmos dados. Peça a ação de novo. |
| Muitas requisições | O limite é de 30 por minuto por chave. Aguarde um minuto. |

## Trocar ou revogar a chave

* **Trocar:** gere uma nova chave em **Administrativo > Usuários**. A anterior
  deixa de valer na hora e todas as sessões do assistente desse usuário são
  encerradas. Atualize a chave no assistente (no claude.ai, desconecte e conecte
  o conector de novo).
* **Revogar:** gerar uma nova chave e não usá-la tem o mesmo efeito. Inativar o
  usuário, ou o cliente, corta o acesso na próxima chamada.

As sessões abertas nas telas do ERP não são afetadas pela troca da chave.
