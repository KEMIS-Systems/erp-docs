---
title: Autenticação
slug: /authentication
sidebar_position: 2
---

# Autenticação

A API usa a **chave do usuário**. Essa chave não é enviada nas chamadas do dia a
dia: ela é trocada por um **token de sessão** (JWT), de validade limitada, e é o
token de sessão que acompanha cada requisição.

## 1. Gerar a chave do usuário

A chave é gerada na tela **Usuários** (módulo Administrativo):

1. Abra **Administrativo > Usuários**.
2. Na linha do usuário, clique em ![Key](/img/icons/Key.png) **Gerar chave de API**.
3. Copie a chave exibida. Ela aparece **uma única vez**.

A chave tem 64 caracteres hexadecimais (`0-9` e `a-f`). O sistema guarda só
uma impressão digital dela (hash), por isso não há como consultá-la depois:
se ela se perder, gere outra. A chave não expira e não tem escopos: vale o
acesso do usuário.

Cada usuário tem uma chave. **Gerar outra** invalida a anterior e encerra todas
as sessões do usuário abertas pelo MCP. As sessões abertas nas telas do ERP
continuam.

:::note Chaves antigas
As chaves geradas antes do MCP (80 caracteres) não são aceitas em
`POST /auth/login-by-token`. Para usar o MCP, gere a chave de novo. Como é a
mesma chave usada pelas integrações que o usuário já tinha, gerar outra também
troca a chave nessas integrações: atualize-as com a chave nova.
:::

Trate a chave como uma senha: não a coloque em código-fonte, planilhas nem em
histórico de conversas.

O botão aparece para quem tem permissão de edição na tela Usuários. Pela API, a
chamada é `PATCH /administrative/users/{id}/generate-key`, com o `id` numérico
do usuário.

## 2. Obter a sessão

`POST /auth/login-by-token`

Corpo (JSON):

| Campo | Obrigatório | Descrição |
| --- | :---: | --- |
| token | **Sim** | A chave do usuário gerada no passo anterior (64 caracteres hexadecimais, `^[a-f0-9]{64}$`) |

Exemplo:

```bash
curl -X POST https://api.kemis.app/auth/login-by-token \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{"token": "<chave-do-usuario>"}'
```

Resposta (200):

```json
{
  "token": "<token-de-sessao-jwt>",
  "expires_in": 1789999999
}
```

| Campo | Descrição |
| --- | --- |
| token | Token de sessão (JWT) para usar nas demais chamadas |
| expires_in | Instante em que o token de sessão expira, em segundos desde 01/01/1970 (timestamp Unix) |

O token de sessão vale **24 horas**. A troca não passa pela autenticação em dois
fatores: a chave já faz esse papel.

### Erros

| Status | Quando acontece |
| --- | --- |
| 401 | A chave não existe, foi substituída por outra, ou o usuário ou o cliente está inativo. A mensagem é a mesma nos três casos, de propósito |
| 403 | A chamada não veio do canal autorizado (veja abaixo) |
| 422 | O campo `token` falta ou não tem o formato de 64 caracteres hexadecimais |
| 429 | Mais de 10 tentativas em um minuto. Aguarde e tente de novo |

### Canal autorizado

`POST /auth/login-by-token` só aceita chamadas do **canal autorizado**, que na
fase 1 é o servidor MCP da KEMIS (`https://mcp.kemis.app`). Chamadas de outra
origem recebem 403. Os tokens de sessão emitidos por essa troca também só valem
dentro desse canal, e os tokens das telas do ERP não valem nele.

Para integrar um sistema de terceiros, fale com a equipe KEMIS.

## 3. Usar o token de sessão

Envie o token de sessão no cabeçalho `Authorization` de toda chamada:

```bash
curl https://api.kemis.app/administrative/departments \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <token-de-sessao-jwt>"
```

## Renovar

Não há renovação do token de sessão emitido pela chave: quando faltar pouco para
`expires_in` (o MCP renova 60 segundos antes), chame `POST /auth/login-by-token`
de novo. Se uma chamada devolver 401 por token expirado, faça a troca uma vez e
repita a chamada.

## Conferir a sessão

| Chamada | Descrição |
| --- | --- |
| `GET /auth/check-login` | Confirma que o token de sessão é válido. Devolve `status: success` |
| `GET /auth/me` | Devolve os dados do usuário logado e do cliente atual |
| `GET /auth/user-accesses` | Devolve as telas que o usuário acessa e o nível de cada uma (é o mesmo menu das telas do ERP) |

## Encerrar a sessão

`POST /auth/logout` invalida o token de sessão informado. Gerar uma nova chave
na tela Usuários encerra todas as sessões do MCP do usuário de uma vez.

## Erros de autenticação e de acesso

Depois da troca, as chamadas devolvem um corpo `{"error": "..."}`:

| Status | Mensagem | Quando acontece |
| --- | --- | --- |
| 401 | Token JWT ausente. | O cabeçalho `Authorization: Bearer ...` não foi enviado |
| 401 | Token JWT inválido. | O token não existe, foi encerrado com logout ou pela geração de nova chave, ou não pertence a um usuário válido |
| 401 | Token JWT expirado. | O token de sessão passou das 24 horas |
| 401 | Client inactive. You don\`t have access. | O cliente do usuário está inativo |
| 401 | User inactive. You don\`t have access. | O usuário está inativo |
| 401 | You do not have access to this page. | O pacote do cliente ou o grupo de acesso do usuário não libera a tela a que o endpoint pertence |
| 403 | Your access group has read-only access to this page. | O grupo de acesso do usuário tem só leitura (nível 1) na tela e a chamada é uma escrita |

## Boas práticas

- Gere a chave no usuário de quem vai usar o assistente: o sistema registra o
  usuário que criou e que alterou cada registro.
- Se suspeitar que a chave vazou, gere outra na tela Usuários: a anterior deixa
  de valer na hora.
