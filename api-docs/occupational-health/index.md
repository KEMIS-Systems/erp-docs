---
title: Saúde Ocupacional
sidebar_label: Visão geral
slug: /occupational-health
sidebar_position: 1
---

# API: Saúde Ocupacional

Endpoints do módulo **Saúde Ocupacional**: o cadastro de exames e das funções
que os exigem, os tipos de exame, as matrizes de exames por contrato e os
agendamentos de exames dos colaboradores. Cada recurso corresponde a uma tela
do módulo. As regras gerais de cabeçalhos, paginação e erros estão em
**[Convenções](../conventions.md)**.

| Recurso | Tela | Página |
| --- | --- | --- |
| Exames | **Exames** | [Exames](./examinations.md) |
| Tipos de exames | **Tipos de exames** | [Tipos de exames](./types.md) |
| Matriz de exames | **Matriz de exames** | [Matriz de exames](./examinations-matrices.md) |
| Agendamentos | **Agendamentos** | [Agendamentos](./schedules.md) |

## Dados de saúde

- Pelo MCP, nenhuma listagem desta área traz resultado clínico (apto/inapto,
  observações). O resultado só aparece na consulta individual de um
  agendamento, em [Agendamentos](./schedules.md).
- Relatório em PDF do agendamento e arquivos do agendamento (ASO e outros) não
  fazem parte desta referência.
- As leituras desta área feitas pelo canal MCP ficam registradas no log de
  auditoria do canal MCP, com o usuário, o cliente, o método, a rota e o status
  da resposta. O log nunca guarda o corpo, a query nem o token.
