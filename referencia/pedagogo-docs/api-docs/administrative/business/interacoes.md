---
title: Interações da empresa
slug: /administrative/business/interacoes
sidebar_position: 6
---

# Interações da empresa

O histórico de interações comerciais de uma empresa. Corresponde à aba **Interações**,
na tela **Empresas**. A aba é somente para consulta: as interações são criadas e
alteradas pelo módulo CRM da API.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/administrative/business/{customer_vendor_uuid}/leads` | Lista as interações da empresa |

O `{customer_vendor_uuid}` é o `uuid` da empresa.

## Endpoints de interações

### GET /administrative/business/\{customer_vendor_uuid\}/leads

Lista as interações registradas com a empresa.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca textual nos principais campos da interação |
| start_date | Data inicial da interação (`AAAA-MM-DD`) |
| end_date | Data final da interação (`AAAA-MM-DD`) |
| columnName e orderData | Ordenação: coluna e direção |
| per_page e page | Paginação |

**Resposta**: `200`, lista de interações. Cada item traz o contato (com e-mail e
celular), a data, o motivo, a proposta relacionada, quando houver, e os nomes de
quem criou e alterou o registro.
