# Verifying Smart Contracts

> Verifying smart contracts with Hardhat.

# Verifying Smart Contracts

In this article, you'll learn how to verify smart contracts in Etherscan with hardhat and the hardhat deploy plugin.

***

## Objectives

By the end of this lesson, you should be able to:

* Verify a deployed smart contract on Etherscan
* Connect a wallet to a contract in Etherscan
* Use etherscan to interact with your own deployed contract

***

## Overview

Verifying smart contracts plays an important role in providing security and certainty to the users of your decentralized applications. By offering full visibility of the source code of your smart contract, you provide confidence and transparency of the intention of the code that is being executed.

The way smart contracts are verified is by simply uploading the source code and contract address to services such as Etherscan.

Once the contract is verified, the Etherscan explorer shows a status like the following image:

![Verified contract](https://github.com/base/web/blob/master/apps/base-docs/docs/public/images/learn/hardhat-verify/hardhat-verify.png)

Luckily, Hardhat and Hardhat-deploy already contain a built-in capability to do this task easily on your behalf.

This process involves the following steps:

1. Getting an Etherscan key
2. Configuring Hardhat
3. Verifying

## Getting an Etherscan key

In order to obtain an Etherscan API key, visit [Etherscan](https://etherscan.io/) and create an account.

Then, go to [https://etherscan.io/myapikey](https://etherscan.io/myapikey) and create an API key by clicking the **Add** button:

![Add key](https://github.com/base/web/blob/master/apps/base-docs/docs/public/images/learn/hardhat-verify/harhat-verify-create-key.png)

Bear in mind that different networks have other Blockchain explorers. For example:

* [Base](https://basescan.org/)
* [Sepolia](https://sepolia.etherscan.io/)

You'll need to go to that particular explorer and get the API Key following a similar process as mentioned previously (except for Sepolia Etherscan, where you can use the Etherscan mainnet one instead).

## Configuring Hardhat

You can configure the Etherscan API Key for each different network. For example, include the following to the `hardhat.config.ts` file for Base Sepolia:

```tsx  theme={null}
base_sepolia: {
  url: "https://sepolia.base.org",
  accounts: {
    mnemonic: process.env.MNEMONIC ?? ""
  },
  verify: {
    etherscan: {
      apiUrl: "https://api-sepolia.basescan.org",
      apiKey: process.env.ETHERSCAN_API_KEY
    }
  }
}
```

Include in your `.env` file the following:

```
ETHERSCAN_API_KEY=<YOUR_ETHERSCAN_API_KEY>
```

## Verifying

You verify in base, and to do so, simply run the following command:

```bash  theme={null}
npx hardhat --network base_sepolia etherscan-verify
```

You should receive the following response:

```
verifying Lock ...
waiting for result...
 => contract Lock is now verified
```

You can now go to Basescan and search for your contract address, where you'll see the following:

<img src="https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/hardhat-verify/hardhat-verify-success.png?fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=38e12cf62469ca17efa4842b16f071b6" alt="Base scan success" data-og-width="1752" width="1752" data-og-height="1536" height="1536" data-path="images/learn/hardhat-verify/hardhat-verify-success.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/hardhat-verify/hardhat-verify-success.png?w=280&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=d114e691d0be6cd92edcef84ebd260a5 280w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/hardhat-verify/hardhat-verify-success.png?w=560&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=80e9d28bf46cb81ce24dd03638b9e81b 560w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/hardhat-verify/hardhat-verify-success.png?w=840&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=a8dbf79580439ea942caa03336b3b88b 840w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/hardhat-verify/hardhat-verify-success.png?w=1100&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=c71fc5926da467301dc8a6b55bad1c15 1100w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/hardhat-verify/hardhat-verify-success.png?w=1650&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=0134a35ca4a076282b35cf61c90eeb7a 1650w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/hardhat-verify/hardhat-verify-success.png?w=2500&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=c019c5a9a08067b9717ed6e705ca942b 2500w" />

## Conclusion

In this lesson, you've learned how to verify smart contracts using Hardhat and Hardhat-deploy. You learned how to configure Hardhat to support multiple networks and verify by using a simple command.

***

## See also

[Solidity Docs]: https://docs.soliditylang.org/en/v0.8.17/

[Remix Project]: https://remix-project.org/

[Hardhat Deploy]: https://github.com/wighawag/hardhat-deploy


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.base.org/llms.txt
