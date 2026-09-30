---
title: Configurações
slug: /modules/project-management/settings
sidebar_position: 6
---

# Configurações

Esta página reúne os cadastros de apoio usados para classificar tarefas:
**Marcadores** e **Rótulos**. Ambos são compostos por um nome e uma cor, e
servem para que a equipe localize e distinga tarefas num relance. Por
exemplo, marcadores para a fase ("Planejamento", "Execução", "Validação") e
rótulos para o assunto ("Segurança", "Financeiro", "Urgente de cliente").

A página tem duas listas lado a lado, cada uma com botão de adicionar e,
por linha, os botões de editar e apagar. Adicionar, editar e apagar ficam
disponíveis a partir do nível **Acesso total**.

## Marcadores

| Campo | Obrigatório | Descrição |
| --- | :---: | --- |
| Marcador | **Sim** | Nome do marcador |
| Cor | **Sim** | Uma das cores disponíveis (veja abaixo) |
| Ordem | Não | Número que define a posição do marcador na lista. Se ficar vazio, o marcador vai para o fim |

Os marcadores são listados por ordem crescente.

## Rótulos

| Campo | Obrigatório | Descrição |
| --- | :---: | --- |
| Rótulo | **Sim** | Nome do rótulo |
| Cor | **Sim** | Uma das cores disponíveis (veja abaixo) |

Os rótulos são listados em ordem alfabética.

## Cores disponíveis

As cores são as do sistema e não podem ser criadas nem alteradas pelo
cliente. Cada uma tem um tom de fundo e um tom de texto pensados para manter a
leitura confortável: Slate, Stone, Red, Orange, Yellow, Lime, Green, Teal, Cyan,
Sky, Indigo, Violet, Purple, Fuchsia e Pink.

## Prioridades

As prioridades também são fixas do sistema e escolhidas no cadastro de
demandas e de tarefas: **Baixa**, **Normal**, **Alta** e **Urgente**. A
prioridade é uma classificação para a equipe e para o [Dashboard](./dashboard.md);
ela não altera prazos nem dispara avisos diferentes.

:::note
Cada usuário visualiza na tela apenas os marcadores e rótulos que ele mesmo
cadastrou. Se a empresa quer uma lista única para todos, concentre o cadastro
em uma só pessoa.
:::
