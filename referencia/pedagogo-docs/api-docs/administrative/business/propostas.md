---
title: Propostas da empresa
slug: /administrative/business/propostas
sidebar_position: 7
---

# Propostas da empresa

As propostas comerciais feitas para uma empresa. Corresponde à aba **Propostas**, na
tela **Empresas**. A aba é somente para consulta: as propostas são criadas e alteradas
pelo módulo CRM da API.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/administrative/business/{customer_vendor_uuid}/proposals` | Lista as propostas da empresa |

O `{customer_vendor_uuid}` é o `uuid` da empresa.

## Endpoints de propostas

### GET /administrative/business/\{customer_vendor_uuid\}/proposals

Lista as propostas feitas para a empresa.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca textual nos principais campos da proposta |
| status_id | Id do status da proposta |
| start_date | Data inicial da proposta (`AAAA-MM-DD`) |
| end_date | Data final da proposta (`AAAA-MM-DD`) |
| columnName e orderData | Ordenação: coluna e direção |
| per_page e page | Paginação |

**Resposta**: `200`, lista de propostas com código, tipo, valor bruto, validade e os
nomes de quem criou e alterou o registro.
