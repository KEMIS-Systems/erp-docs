---
title: Treinamentos da empresa
slug: /administrative/business/treinamentos
sidebar_position: 5
---

# Treinamentos da empresa

A lista de treinamentos mostra os alunos e os treinamentos que a empresa contratou.
Corresponde à aba **Treinamentos**, na tela **Empresas**. A aba é somente para consulta
e emissão de relatório: não cria nem altera treinamentos. Para isso, use os recursos de
turmas e matrículas da API.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/administrative/business/{customer_vendor_business_uuid}/trainings` | Lista os treinamentos da empresa |
| GET | `/administrative/business/{customer_vendor_business_uuid}/trainings/pdf` | Gera o PDF Listagem de Treinamentos |
| GET | `/administrative/business/modalities` | Lista as modalidades de treinamento |
| GET | `/administrative/business/results` | Lista os resultados de treinamento |

O `{customer_vendor_business_uuid}` é o `uuid` da empresa.

## Endpoints de treinamentos

### GET /administrative/business/\{customer_vendor_business_uuid\}/trainings

Lista os treinamentos da empresa. Cada item traz os dados do aluno, do curso,
as datas de início e término, o valor, o status e o centro de custo do treinamento.

**Parâmetros de URL**

| Parâmetro | Descrição |
| --- | --- |
| search | Busca textual nos principais campos do treinamento |
| per_page e page | Paginação |

A listagem também aceita os filtros da aba Treinamentos (curso, aluno, resultado,
centro de custo, modalidade e datas do treinamento e do vencimento).

**Resposta**: `200`, lista de treinamentos. Sem `per_page`, a resposta é a lista direta.

### GET /administrative/business/\{customer_vendor_business_uuid\}/trainings/pdf

Gera o PDF **Listagem de Treinamentos**, em paisagem, com curso, datas, aluno, valor,
centro de custo, status e a linha de total. O CPF do aluno aparece parcialmente oculto.
Aceita os mesmos filtros da listagem.

**Resposta**: `200`, arquivo PDF para download.

## Listas de apoio

### GET /administrative/business/modalities

Lista as modalidades de treinamento cadastradas, usadas no filtro da aba.

**Resposta**: `200`, lista de modalidades.

### GET /administrative/business/results

Lista os resultados de treinamento (status do aluno no treinamento), usados no filtro da aba.

**Resposta**: `200`, lista de resultados.
