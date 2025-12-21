# getPortfolios

The `getPortfolios` function returns an object containing an array of
portfolios for the provided addresses. Each portfolio is an object with the address
of the wallet, the fiat value of the portfolio, and an array of tokens held by the
provided address.

<Note>
  Before using this endpoint, make sure to obtain a [Client API Key](https://portal.cdp.coinbase.com/projects/api-keys/client-key)
  from Coinbase Developer Platform.
</Note>

<Note>
  Please note: `getPortfolios` is only available for Base mainnet and Ethereum mainnet.
  You can control the network in the `OnchainKitProvider` by setting the `chain` prop.
</Note>

## Returns

[`Promise<GetPortfoliosResponse>`](/onchainkit/api/types#getportfoliosresponse)

## Parameters

[`GetPortfoliosParams`](/onchainkit/api/types#getportfoliosparams)


## OpenAPI

````yaml get /getPortfolios
openapi: 3.0.0
info:
  title: OnchainKit API
  version: 1.0.0
  description: API reference for OnchainKit functionality
servers: []
security: []
paths:
  /getPortfolios:
    get:
      tags:
        - Wallet
      summary: GetPortfolios
      operationId: get-portfolios
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/GetPortfoliosRequest'
      responses:
        '200':
          description: Successful response – Array of portfolio objects
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/GetPortfoliosResponse'
              example:
                portfolios:
                  - address: 0x...
                    portfolioBalanceInUsd: 100
                    tokenBalances:
                      - address: 0x...
                        chainId: 1
                        decimals: 18
                        image: https://example.com/image.png
                        name: Token Name
                        symbol: TKN
                        cryptoBalance: 10
                        fiatBalance: 100
components:
  schemas:
    GetPortfoliosRequest:
      type: object
      properties:
        addresses:
          type: array
          description: List of wallet addresses to retrieve portfolios for
          items:
            type: string
      required:
        - addresses
    GetPortfoliosResponse:
      type: object
      properties:
        portfolios:
          type: array
          description: Array of portfolio objects
          items:
            $ref: '#/components/schemas/Portfolio'
    Portfolio:
      type: object
      properties:
        address:
          type: string
          description: Wallet address for this portfolio
        portfolioBalanceInUsd:
          type: number
          description: Total portfolio value in USD
        tokenBalances:
          type: array
          description: List of token balances in this portfolio
          items:
            $ref: '#/components/schemas/TokenBalance'
    TokenBalance:
      type: object
      properties:
        address:
          type: string
          description: Contract address of the token
        chainId:
          type: integer
          description: Chain ID where the token resides
        decimals:
          type: integer
          description: Number of decimals for the token
        image:
          type: string
          format: uri
          description: URL to the token’s image
        name:
          type: string
          description: Token name
        symbol:
          type: string
          description: Token symbol
        cryptoBalance:
          type: number
          description: Token balance in its native units
        fiatBalance:
          type: number
          description: Token balance converted to USD

````

---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.base.org/llms.txt
