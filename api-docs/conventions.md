---
title: Convenções
slug: /conventions
sidebar_position: 3
---

# Convenções

Regras que valem para todos os endpoints. As páginas de cada módulo só repetem
o que for diferente.

## Endereço base

```
https://api.kemis.app
```

Os caminhos nas páginas da referência são relativos a esse endereço. Não há
prefixo de versão: o caminho começa pelo módulo e pela tela, por exemplo
`/administrative/departments` ou `/human-resources/employees`.

## Cabeçalhos

| Cabeçalho | Valor | Quando |
| --- | --- | --- |
| Authorization | `Bearer <token-de-sessao>` | Em todas as chamadas, exceto `POST /auth/login-by-token` |
| Accept | `application/json` | Sempre. Sem ele, erros de validação podem voltar como redirecionamento em vez de JSON |
| Content-Type | `application/json` | Em chamadas com corpo |

As respostas e os corpos são JSON, em UTF-8. Datas seguem `AAAA-MM-DD` e data e
hora seguem `AAAA-MM-DD HH:MM:SS`, salvo indicação na página do recurso.

## Identificadores

Os registros principais são identificados por um `uuid` (por exemplo
`3f1c0b6e-8a2d-4c57-9b1e-2d7a5f0e6a11`), usado no caminho. Vários recursos
auxiliares (contatos, seções, itens de uma lista) usam o `id` numérico. Cada
página indica qual dos dois o caminho espera, com o nome do parâmetro igual ao
da rota (`{uuid}`, `{id}`, `{customer_vendor_uuid}`...).

## Listagens

Os endpoints de listagem aceitam estes parâmetros na URL:

| Parâmetro | Descrição |
| --- | --- |
| search | Texto livre para buscar nas colunas principais do recurso. Cada página diz onde ele busca |
| per_page | Quantidade de registros por página. Sem ele, a API devolve todos os registros de uma vez, em uma lista simples |
| page | Número da página, quando `per_page` é informado |
| column | Coluna para ordenar. Só as colunas listadas na página do recurso; uma coluna fora da lista é ignorada e vale a ordem padrão |
| order | Sentido da ordenação: `asc` (padrão) ou `desc` |

Sempre envie `per_page` nas listagens grandes. O MCP envia `per_page=20` por
padrão e no máximo 50.

Com `per_page`, a resposta é paginada no formato do Laravel:

```json
{
  "current_page": 1,
  "data": [ { "uuid": "3f1c0b6e-8a2d-4c57-9b1e-2d7a5f0e6a11", "department": "Departamento exemplo" } ],
  "first_page_url": "https://api.kemis.app/administrative/departments?page=1",
  "from": 1,
  "last_page": 1,
  "last_page_url": "https://api.kemis.app/administrative/departments?page=1",
  "next_page_url": null,
  "path": "https://api.kemis.app/administrative/departments",
  "per_page": 20,
  "prev_page_url": null,
  "to": 1,
  "total": 1
}
```

Sem `per_page`, a resposta é a lista direta: `[ { ... }, { ... } ]`.

Filtros específicos de cada recurso (por exemplo, filtrar por nome do
departamento) estão descritos na página do recurso, com o nome que a API lê.

## Criar e alterar

Envie os campos em JSON. Os campos obrigatórios de cada endpoint estão na tabela
**Corpo** da página do recurso. O servidor preenche sozinho o que é do sistema:
o `uuid`, o cliente e o usuário que criou ou alterou o registro.

Algumas escritas têm **efeito externo**: enviam e-mail ou WhatsApp, mandam um
documento para assinatura digital ou chamam a Kognes ou o Pedagogo. A página do
recurso marca essas escritas com um aviso. Pelo MCP, elas pedem confirmação em
duas etapas (veja **[Segurança do MCP](/mcp/seguranca)**).

## Permissões por tela

Cada endpoint pertence a uma tela do menu, dada pelos dois primeiros trechos do
caminho (por exemplo, `/human-resources/employees/...` pertence à tela
**Colaboradores**). Para chamá-lo:

1. o pacote vigente do cliente precisa incluir a tela;
2. o grupo de acesso do usuário precisa liberar a tela, com um destes níveis:

| Nível | Nome | O que permite |
| :---: | --- | --- |
| 1 | Somente leitura | Consultar. Escritas (`POST`, `PUT`, `PATCH`) recebem **403** |
| 2 | Completo | Consultar, cadastrar e alterar |
| 3 | Avançado | O mesmo do nível 2, mais as ações que a tela reserva a esse nível |

Sem a tela no pacote ou no grupo, a resposta é **401** com
`You do not have access to this page.`. As telas que o usuário acessa, com o
nível de cada uma, estão em `GET /auth/user-accesses`.

Algumas telas buscam listas de apoio sob o caminho de outra tela. Nesse caso o
usuário precisa de acesso às duas; a página do recurso indica quando isso
acontece.

## Cliente atual

Um usuário pode ter acesso a mais de um cliente, mas age sempre sobre o
**cliente atual**, o mesmo que está selecionado nas telas do ERP. Toda leitura e
escrita fica restrita a ele. Não envie `client_id` na URL nem no corpo: a API usa
o cliente atual do usuário. Trocar de cliente nas telas do ERP muda o cliente
sobre o qual a API age a partir da próxima chamada.

## Erros

| Status | Significado |
| --- | --- |
| 401 | Autenticação ou acesso à tela negado, com `{"error": "..."}`. Veja **[Autenticação](./authentication.md)** |
| 403 | Escrita em tela com nível somente leitura, ou chamada fora do canal autorizado |
| 404 | Registro não encontrado, ou que pertence a outro cliente |
| 422 | Dados inválidos. O corpo traz `message` e `errors`, com a lista de mensagens por campo |
| 429 | Limite de requisições atingido. Aguarde antes de tentar de novo |
| 500 | Erro interno. Se se repetir, fale com a equipe KEMIS |

Exemplo de erro de validação:

```json
{
  "message": "The department field is required.",
  "errors": {
    "department": ["The department field is required."]
  }
}
```

## Limites

| Chamada | Limite |
| --- | --- |
| `POST /auth/login-by-token` | 10 por minuto |
| Demais chamadas | 60 por minuto por usuário |

O servidor MCP tem, além disso, o próprio limite de 30 requisições por minuto
por chave.
