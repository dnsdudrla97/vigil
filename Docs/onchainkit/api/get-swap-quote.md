# getSwapQuote

The `getSwapQuote` function is used to get a quote for a swap between two Tokens.

Before using them, make sure to obtain a [Client API Key](https://portal.cdp.coinbase.com/projects/api-keys/client-key) from Coinbase Developer Platform.

## Returns

[`Promise<GetSwapQuoteResponse>`](/onchainkit/api/types#getswapquoteresponse)

## Parameters

[`GetSwapQuoteParams`](/onchainkit/api/types#getswapquoteparams)

## Types

* [`GetSwapQuoteResponse`](/onchainkit/api/types#getswapquoteresponse)
* [`GetSwapQuoteParams`](/onchainkit/api/types#getswapquoteparams)


## OpenAPI

````yaml get /getSwapQuote
openapi: 3.0.0
info:
  title: OnchainKit API
  version: 1.0.0
  description: API reference for OnchainKit functionality
servers: []
security: []
paths:
  /getSwapQuote:
    get:
      tags:
        - Swap
      summary: GetSwapQuote
      operationId: get-swap-quote
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/GetSwapQuoteRequest'
      responses:
        '200':
          description: Successful response
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/GetSwapQuoteResponse'
              example:
                amountReference: from
                chainId: 8453
                from:
                  address: ''
                  chainId: 8453
                  decimals: 18
                  image: >-
                    https://wallet-api-production.s3.amazonaws.com/uploads/tokens/eth_288.png
                  name: ETH
                  symbol: ETH
                to:
                  address: '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913'
                  chainId: 8453
                  decimals: 6
                  image: >-
                    https://d3r81g40ycuhqg.cloudfront.net/wallet/wais/…-ZWUzYjJmZGUtMDYxNy00NDcyLTg0NjQtMWI4OGEwYjBiODE2
                  name: USDC
                  symbol: USDC
                fromAmount: '1000000000000000'
                fromAmountUSD: '2.6519265340000002'
                toAmount: '2650405'
                toAmountUSD: '2.64980125'
                priceImpact: '0'
                highPriceImpact: false
                slippage: '3'
components:
  schemas:
    GetSwapQuoteRequest:
      type: object
      properties:
        from:
          $ref: '#/components/schemas/Token'
        to:
          $ref: '#/components/schemas/Token'
        amount:
          type: string
          description: >-
            Amount of the “from” token to quote (in smallest unit or decimal
            string)
        useAggregator:
          type: boolean
          description: Whether to use aggregator routing
      required:
        - from
        - to
        - amount
        - useAggregator
    GetSwapQuoteResponse:
      type: object
      properties:
        amountReference:
          type: string
          description: Indicates which side is the reference for amounts (e.g., “from”)
        chainId:
          type: integer
          description: Chain ID for this quote
        from:
          $ref: '#/components/schemas/Token'
        to:
          $ref: '#/components/schemas/Token'
        fromAmount:
          type: string
          description: Amount of “from” token (in smallest unit)
        fromAmountUSD:
          type: string
          description: USD equivalent of the “from” amount
        toAmount:
          type: string
          description: Amount of “to” token (in smallest unit)
        toAmountUSD:
          type: string
          description: USD equivalent of the “to” amount
        priceImpact:
          type: string
          description: Estimated price impact (as a string)
        highPriceImpact:
          type: boolean
          description: Whether the price impact is considered high
        slippage:
          type: string
          description: Allowed slippage percentage (as a string)
    Token:
      type: object
      properties:
        name:
          type: string
          description: Token name (e.g., "ETH")
        address:
          type: string
          description: Contract address of the token
        symbol:
          type: string
          description: Token symbol (e.g., "ETH")
        decimals:
          type: integer
          description: Number of decimals for the token
        image:
          type: string
          format: uri
          description: URL to the token’s image
        chainId:
          type: integer
          description: Chain ID where the token resides
      required:
        - name
        - address
        - symbol
        - decimals
        - image
        - chainId

````

---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.base.org/llms.txt
