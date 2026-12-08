---
title: Endereço do fornecedor
slug: /administrative/vendors/enderecos
sidebar_position: 3
---

# Endereço do fornecedor

O endereço do fornecedor. Na tela **Fornecedores**, os campos de endereço ficam no
formulário do cadastro (seção Endereço). Cada fornecedor tem um único endereço: se ele
já existir, a criação atualiza o existente, em vez de criar outro.

## Endpoints

| Método | Caminho | Descrição |
| --- | --- | --- |
| GET | `/administrative/vendors/{customer_vendor_uuid}/addresses` | Lista os endereços do fornecedor |
| POST | `/administrative/vendors/{customer_vendor_uuid}/addresses` | Cadastra o endereço do fornecedor |
| GET | `/administrative/vendors/{customer_vendor_uuid}/addresses/{id}` | Consulta um endereço |
| PUT | `/administrative/vendors/{customer_vendor_uuid}/addresses/{id}` | Altera um endereço |
| DELETE | `/administrative/vendors/{customer_vendor_uuid}/addresses/{id}` | Apaga um endereço |

O `{customer_vendor_uuid}` é o `uuid` do fornecedor. O `{id}` é o id numérico do endereço.

## Endpoints de endereço

### GET /administrative/vendors/\{customer_vendor_uuid\}/addresses

Lista os endereços do fornecedor. Aceita `per_page` e `page`.

**Resposta**: `200`, lista de endereços com `id`, `customer_vendor_id`, `zip_code`,
`street`, `number`, `complement`, `neighborhood`, `city`, `state` e os nomes de quem
criou e alterou o registro.

### POST /administrative/vendors/\{customer_vendor_uuid\}/addresses

Cadastra o endereço do fornecedor. Se ele já tiver endereço, o existente é reativado e
atualizado com os campos enviados.

**Corpo**

| Campo | Obrigatório | Tipo | Descrição |
| --- | :---: | --- | --- |
| zip_code | Não | Texto | CEP |
| street | Não | Texto | Endereço (rua) |
| number | Não | Texto | Número |
| complement | Não | Texto | Complemento |
| neighborhood | Não | Texto | Bairro |
| city | Não | Texto | Cidade |
| state | Não | Texto | Estado |

**Resposta**: `201`, com o endereço.

### GET /administrative/vendors/\{customer_vendor_uuid\}/addresses/\{id\} e DELETE /administrative/vendors/\{customer_vendor_uuid\}/addresses/\{id\}

Consultar e apagar um endereço. A exclusão é lógica.

**Resposta**: `200`.

### PUT /administrative/vendors/\{customer_vendor_uuid\}/addresses/\{id\}

Altera um endereço. Envie somente os campos que mudam, com os mesmos campos da criação.

**Resposta**: `200`, com o endereço alterado.
