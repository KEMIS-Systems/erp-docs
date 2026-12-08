---
title: Configurações
slug: /administrative/settings
sidebar_position: 1
---

# Configurações

Corresponde à tela **Configurações** do módulo Administrativo. Reúne as listas de
apoio que o próprio cliente cadastra. Cada item cadastrado aparece como opção em
outras telas do sistema: por exemplo, como categoria ao anexar um arquivo, ou como
modalidade ao criar uma turma.

As listas pertencem ao cliente. Os itens são identificados pelo `uuid`, exceto os
da aba CRM, que usam o `id` numérico.

## Páginas

| Aba | Listas | Página |
| --- | --- | --- |
| Tipos | Categorias de arquivo e tipos de despesa | [Tipos](./tipos.md) |
| CRM | Meios de contato, motivos, procedências e status de leads | [CRM](./crm.md) |
| Treinamentos | Grupos de cursos, modalidades e tipos responsáveis | [Treinamentos](./treinamentos.md) |

## Como os endpoints funcionam

- `GET` lista os itens de uma lista. Aceita `search` e paginação com `per_page` e
  `page`, como descrito em [Convenções](../../conventions.md).
- `POST` cadastra um item. Na maioria das listas, o único campo obrigatório é o nome.
- `PUT` altera um item e `DELETE` o apaga. A exclusão é lógica.
