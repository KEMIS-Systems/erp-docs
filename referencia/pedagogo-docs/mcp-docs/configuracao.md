---
title: Configuração
slug: /configuracao
sidebar_position: 2
---

# Configurar na IA da empresa

O passo a passo para conectar o assistente de IA da sua empresa ao Pedagogo.

## 1. Gerar a chave do usuário

A chave identifica o usuário no assistente. Use o usuário de quem vai conversar com a IA, porque é o acesso dele que vale.

1. Abra **Administrativo > Usuários**.
2. Na linha do usuário, clique em ![Key](/img/icons/Key.svg) **Gerar chave para API**.
3. Clique em copiar. A chave aparece **uma única vez**.

A chave tem 64 caracteres (números e letras de `a` a `f`). Trate-a como uma senha: não a envie por e-mail, não a coloque em planilhas nem em conversas. Gerar uma nova chave invalida a anterior, e o assistente que a usava deixa de funcionar até receber a nova.

O botão aparece para quem tem permissão de edição na tela **Usuários**.

## 2. Conectar o assistente

Em todas as opções, você informa o endereço `https://mcp.pedagogo.app/mcp` e envia a chave no cabeçalho `Authorization`, no formato `Bearer SUA_CHAVE`.

### Claude Code

No terminal, execute:

```bash
claude mcp add --transport http pedagogo https://mcp.pedagogo.app/mcp --header "Authorization: Bearer SUA_CHAVE"
```

Reinicie a sessão do Claude Code para que as ferramentas do Pedagogo apareçam.

### Outros assistentes e automações (Claude Desktop, n8n e semelhantes)

Qualquer cliente que aceite um servidor MCP por HTTP com cabeçalho personalizado serve. Cadastre:

| Campo | Valor |
| --- | --- |
| Tipo / transporte | HTTP (Streamable HTTP) |
| URL | `https://mcp.pedagogo.app/mcp` |
| Cabeçalho | `Authorization: Bearer SUA_CHAVE` |

Se o assistente da sua empresa só aceita servidores sem cabeçalho de autenticação, peça ajuda à equipe de TI ou à KEMIS.

## 3. Testar

Peça ao assistente: **"quais áreas do Pedagogo eu tenho acesso?"**. Ele responde com a lista de áreas e o nível de acesso do usuário. Se a lista aparecer, a conexão está funcionando. Depois, experimente uma consulta, como **"liste as empresas cadastradas"**.

## Problemas comuns

| Sintoma | O que verificar |
| --- | --- |
| O assistente não mostra as ferramentas do Pedagogo | Reinicie a sessão ou o aplicativo depois de configurar. |
| Erro de autenticação | A chave foi copiada inteira, sem espaços? Foi gerada outra chave depois? Gerar nova chave invalida a anterior. |
| "Seu perfil não dá acesso" | O grupo de acesso do usuário não libera aquela área. Um administrador pode liberar em **Administrativo > Grupos de acesso**. |
| "Seu grupo tem acesso somente leitura" | A escrita exige nível 2 ou 3 na tela correspondente. |
| Muitas requisições | O limite é de 30 por minuto por chave. Aguarde um minuto. |

## Ao trocar ou desligar o usuário

Gere uma nova chave para invalidar a antiga e atualize a configuração do assistente. Apagar o usuário também impede o acesso.
