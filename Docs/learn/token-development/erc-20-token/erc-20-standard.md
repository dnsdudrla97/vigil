# The ERC-20 Token Standard

> An overview of the ERC-20 token standard

In this article, we'll delve into the structure and specifications of ERC-20 tokens, uncovering the key elements that contribute to their widespread adoption and diverse use cases.

***

## Objectives:

By the end of this lesson you should be able to:

* Analyze the anatomy of an ERC-20 token
* Review the formal specification for ERC-20

***

## Introduction

The emergence of the ERC-20 token standard marked a significant milestone in the evolution of the Ethereum ecosystem, providing a unified and adaptable framework for creating and managing fungible tokens. As the backbone for a vast array of applications in decentralized finance and beyond, ERC-20 tokens facilitate seamless collaboration and interoperability within the Ethereum ecosystem. Their adaptable nature and standardized structure have made them the go-to choice for developers and users alike, laying the groundwork for continued innovation and growth in the Ethereum space.

The ERC-20 token standard has not only streamlined the creation of new tokens but also bolstered the overall user experience by establishing a consistent set of rules and functions. As a result, it has garnered widespread adoption and solidified its position as the de facto standard for fungible tokens on Ethereum, driving the expansion of the decentralized economy and fostering the development of novel applications and services.

<Frame>
    <img src="https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/erc-20/evolution-eth-erc20.png?fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=a3ec200fa32826dfeb3dd51b85117e69" alt="The Evolution of the Ethereum Ecosystem" data-og-width="1920" width="1920" data-og-height="1080" height="1080" data-path="images/learn/erc-20/evolution-eth-erc20.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/erc-20/evolution-eth-erc20.png?w=280&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=ed1314a64c8fe89c2fcc711162a37e63 280w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/erc-20/evolution-eth-erc20.png?w=560&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=1685a3c151e2c665f2bf4d95caa61f71 560w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/erc-20/evolution-eth-erc20.png?w=840&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=80ebda19a63560ea2fb145b30bfbd79f 840w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/erc-20/evolution-eth-erc20.png?w=1100&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=ddc02e9c590be750b343adcd1ea42c9d 1100w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/erc-20/evolution-eth-erc20.png?w=1650&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=bfb9d42b08209ffbcd3b3320f96c166a 1650w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/erc-20/evolution-eth-erc20.png?w=2500&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=00323e442c5cc1d6ad5694ecf63e83fd 2500w" />
</Frame>

***

## ERC-20 Specification

EIP-20 (Ethereum Improvement Proposal 20) is the formal specification for ERC-20, defining the requirements to create compliant tokens on the Ethereum blockchain. EIP-20 prescribes the mandatory functions, optional functions, and events a token must implement to achieve ERC-20 compliance. Adherence to EIP-20 allows developers to create tokens compatible with existing Ethereum applications and services, streamlining integration.

***

## Anatomy of an ERC-20 Token

An ERC-20 token consists of a smart contract that implements the standardized interface, which comprises a set of six mandatory functions:

* **totalSupply():** Returns the total supply of the token.
* **balanceOf(address):** Provides the balance of tokens held by a specific address.
* **transfer(address, uint256):** Transfers a specified amount of tokens from the sender's address to the specified recipient's address.
* **transferFrom(address, address, uint256):** Enables a third party to transfer tokens on behalf of the token owner, given that the owner has approved the transaction.
* **approve(address, uint256):** Allows the token owner to grant permission to a third party to spend a specified amount of tokens on their behalf.
* **allowance(address, address):** Returns the amount of tokens the token owner has allowed a third party to spend on their behalf.

Additionally, ERC-20 tokens can include optional functions that provide descriptive information about the token:

* **name():** Returns the name of the token, for example, "Uniswap."
* **symbol():** Provides the token's symbol, like "UNI."
* **decimals():** Indicates the number of decimal places the token can be divided into, typically 18 for most tokens.

***

## Benefits of ERC-20 Standardization

The standardization of ERC-20 tokens provides several benefits for both developers and users. For developers, it simplifies the process of creating new tokens by providing a consistent set of functions and conventions. This reduces the likelihood of errors and ensures a smooth integration with existing applications and services in the Ethereum ecosystem.

<Frame>
    <img src="https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/erc-20/erc20-dev-perspective.png?fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=c4d5b377e750cdb1ac0390f0cd49087e" alt="ERC-20 Standardization Developer's Perspective" data-og-width="1080" width="1080" data-og-height="1080" height="1080" data-path="images/learn/erc-20/erc20-dev-perspective.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/erc-20/erc20-dev-perspective.png?w=280&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=8e71c89824a0a096312ae30922a4184c 280w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/erc-20/erc20-dev-perspective.png?w=560&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=6f32842ff04de4c67b446fb31b44a22a 560w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/erc-20/erc20-dev-perspective.png?w=840&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=fbc16732c0cfb8f73e4951387435cad5 840w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/erc-20/erc20-dev-perspective.png?w=1100&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=ff488c5200599561657caaeb75eba633 1100w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/erc-20/erc20-dev-perspective.png?w=1650&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=3deca151d882405050a63cca88af80b9 1650w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/erc-20/erc20-dev-perspective.png?w=2500&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=c092cd5bbfc9aee0c43d9314c7632d5e 2500w" />
</Frame>

For users, the standardized interface makes it easier to interact with a wide variety of tokens, regardless of their specific purpose or implementation. This means that users can effortlessly check their token balance, transfer tokens, or approve transactions using the same set of functions, whether they are interacting with a governance token like UNI or a stablecoin like USDC.

<Frame>
    <img src="https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/erc-20/erc20-user-perspective.png?fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=59b6423b42a5431002997e2549143e2b" alt="ERC-20 Standardization User's Perspective" data-og-width="1080" width="1080" data-og-height="1080" height="1080" data-path="images/learn/erc-20/erc20-user-perspective.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/erc-20/erc20-user-perspective.png?w=280&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=a2c992932d982f63001cd95a3f39394f 280w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/erc-20/erc20-user-perspective.png?w=560&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=501ead2720512f049ad086c9be7a7161 560w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/erc-20/erc20-user-perspective.png?w=840&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=5bc02a058337ae7387aa5510968d2b3e 840w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/erc-20/erc20-user-perspective.png?w=1100&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=3957eb0f2874add851ba1dd5695e42d0 1100w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/erc-20/erc20-user-perspective.png?w=1650&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=1c024bbb3567e98319c552b9fcdb67fc 1650w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/erc-20/erc20-user-perspective.png?w=2500&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=06daa40da88e5a5015f570a39f9564a0 2500w" />
</Frame>

***

## Applications

ERC-20 tokens find wide-ranging applications in various categories, each with its unique purpose and functionality:

* **Utility tokens:** These tokens can be used to access specific services or features within a platform. Examples include Filecoin (FIL) for decentralized storage, Basic Attention Token (BAT) for digital advertising, and Decentraland's MANA for purchasing virtual land and assets.

* **Governance tokens:** These tokens grant voting rights and influence over the development of a project, allowing holders to participate in decision-making processes. Examples include Uniswap (UNI), Aave (AAVE), and Compound (COMP).

* **Stablecoins:** These tokens maintain a relatively stable value pegged to a reserve of assets or fiat currency, providing a less volatile option for transactions and trading. Examples include USD Coin (USDC), Tether (USDT), and MakerDAO's DAI.

* **Liquidity tokens:** Liquidity providers on DeFi platforms often receive ERC-20 tokens as a representation of their share in a liquidity pool. These tokens can be staked or traded, and they enable users to earn rewards for providing liquidity. Examples include Uniswap LP tokens and Curve LP tokens.

* **Rewards tokens:** Some platforms issue ERC-20 tokens as incentives for users to participate in their ecosystem, such as staking, lending, or providing liquidity. These tokens can be earned as passive income or used to access additional platform features. Examples include Synthetix (SNX) and SushiSwap (SUSHI).

Each of these use cases demonstrates the adaptability of ERC-20 tokens to serve different needs within the blockchain ecosystem.

***

## Conclusion

By providing a consistent framework for fungible tokens and adhering to the formal EIP-20 specification, ERC-20 has enabled the development of countless projects and applications that have revolutionized how value is exchanged and managed on Ethereum. Analyzing the anatomy of an ERC-20 token and reviewing its formal specification reveal the versatility and importance of this token standard.

***

## See Also

* [Introduction to Ethereum Improvement Proposals (EIPs)](https://ethereum.org/en/eips/)
* [EIP-20: ERC-20 Token Standard](https://eips.ethereum.org/EIPS/eip-20)
* [ERC-20 Token Standard](https://ethereum.org/en/developers/docs/standards/tokens/erc-20/)


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.base.org/llms.txt
