# Deployment to Base Sepolia

> Deploy your smart contract to a test network.

export const Danger = ({children}) => {
  return <div class="my-4 px-5 py-4 overflow-hidden rounded-2xl flex gap-3 border danger-admonition dark:danger-admonition">
      <div class="mt-0.5 w-4">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="rgb(239, 68, 68)" xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-sky-500" aria-label="Danger">
          <path fill-rule="evenodd" clip-rule="evenodd" d="M7 1.3C10.14 1.3 12.7 3.86 12.7 7C12.7 10.14 10.14 12.7 7 12.7C5.48908 12.6974 4.0408 12.096 2.97241 11.0276C1.90403 9.9592 1.30264 8.51092 1.3 7C1.3 3.86 3.86 1.3 7 1.3ZM7 0C3.14 0 0 3.14 0 7C0 10.86 3.14 14 7 14C10.86 14 14 10.86 14 7C14 3.14 10.86 0 7 0ZM8 3H6V8H8V3ZM8 9H6V11H8V9Z"></path>
        </svg>
      </div>
      <div class="text-sm prose min-w-0">
        {children}
      </div>
    </div>;
};

Remix contains a simulation of a blockchain that you can use to rapidly deploy and test your contracts. This simulation only exists within your browser so you can't share it with others, use external tools, or a front end to interact with it. However, you can also deploy to a variety of testnets from within Remix. Doing so will allow you to share your contract with others, at the cost of making it public.

***

## Objectives

By the end of this lesson you should be able to:

* Deploy a contract to the Base Sepolia testnet and interact with it in [BaseScan](https://sepolia.basescan.org/).

***

## Prepare for Deployment

Testnets operate in a similar, **but not exactly the same** manner as the main networks they shadow. You need a wallet with the appropriate token to interact with them by deploying a new contract or calling functions in a deployed contract.

### Set Up a Wallet

If you already have a wallet set up **exclusively for development**, you can skip to the next section. Otherwise, now is the time to jump in!

<Danger>
  It is very dangerous to use a wallet with valuable assets for development. You could easily write code with a bug that transfers the wrong amount of the wrong token to the wrong address. Transactions cannot be reversed once sent!

  Be safe and use separate wallets for separate purposes.
</Danger>

First, add the [Coinbase](https://www.coinbase.com/wallet) or [Metamask](https://metamask.io/) wallet to your browser, and then \[set up] a new wallet. As a developer, you need to be doubly careful about the security of your wallet! Many apps grant special powers to the wallet address that is the owner of the contract, such as allowing the withdrawal of all the Ether that customers have paid to the contract or changing critical settings.

Once you've completed the wallet setup, enable developer settings and turn on testnets ([Coinbase Settings](https://docs.cloud.coinbase.com/wallet-sdk/docs/developer-settings), [Metamask Settings](https://support.metamask.io/hc/en-us/articles/13946422437147-How-to-view-testnets-in-MetaMask)).

### Add Base Sepolia to your Wallet

Use the [faucet](/base-chain/tools/network-faucets) to add Base Sepolia ETH to your wallet. You can also ask Base personnel on Discord or other social media for some!

### Get Testnet Ether

Testnet tokens have no real value, but the supply is not unlimited. You can use a faucet to get a small amount of Sepolia Ether to pay gas fees for testing. Most faucets allow you to ask for a small amount each day, and some won't send you more if your balance is too high.

You can find many faucets by searching, and it's good to keep a few bookmarked because they have a tendency to go down from time to time. Faucet providers are constantly combating bad actors and sometimes need to disable their faucets while doing so.

You can also access the [faucets on the web](https://coinbase.com/faucets).

Once you have testnet Base Sepolia Ether, you can view your balance under the *Testnets* tab in the Coinbase wallet or by selecting the testnet from the network dropdown in Metamask. Sadly, it's not actually worth the amount listed!

<Frame>
    <img src="https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/balance.png?fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=76def3600e0e7d4d648d6afdad8658f8" alt="Coinbase Balance" data-og-width="375" width="375" data-og-height="600" height="600" data-path="images/learn/deployment-to-testnet/balance.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/balance.png?w=280&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=a4c65d4cb9763c7f7816aab47f48ac81 280w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/balance.png?w=560&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=2d7db346d2a0dda14a1d0124c29612e7 560w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/balance.png?w=840&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=7b2f0fd04edc4167cc5f6c7a61db3b8d 840w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/balance.png?w=1100&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=ab58ce03f1f5d2b305d2efc75c74067b 1100w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/balance.png?w=1650&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=a1daa1a95df218a8dc340a2a44ab27e4 1650w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/balance.png?w=2500&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=a140ca10f76e6a0686a09772951ebf31 2500w" />
</Frame>

***

## Deploying to Testnet

Once you have testnet Ether, you can deploy your BasicMath contract!

### Selecting the Environment

Open the *Deploy & Run Transactions* tab. Under *Environment*, select *Injected Provider*. It will list *Coinbase*, *Metamask*, or any other wallet you have activated here.

<Frame>
    <img src="https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/select-provider.png?fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=c363461dfedaac7f2d2c85fc6f0140ac" alt="Environment" data-og-width="313" width="313" data-og-height="293" height="293" data-path="images/learn/deployment-to-testnet/select-provider.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/select-provider.png?w=280&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=ef5a0b8cdb6705bb5812fd0b30cac7d2 280w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/select-provider.png?w=560&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=e6fea2eb8d67dc583ced54488d8e3cba 560w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/select-provider.png?w=840&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=0bad58c7e6144122f2ccd78a28cc9f0a 840w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/select-provider.png?w=1100&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=05c26f02dc3a4140d51fc44e192d71b2 1100w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/select-provider.png?w=1650&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=22cfc316d3b66408282eaec3933531fd 1650w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/select-provider.png?w=2500&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=9d4a442f05c67b82e759bc7fb11a9c79 2500w" />
</Frame>

If that option is not available, you can add it by choosing `Customize this list...`

<Frame>
    <img src="https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/add-injected-provider.png?fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=47a6a22bc999c37b88b8171be4a0f82a" alt="Add Injected Wallet" data-og-width="1024" width="1024" data-og-height="554" height="554" data-path="images/learn/deployment-to-testnet/add-injected-provider.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/add-injected-provider.png?w=280&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=ef61e7725a6d095239580aa6ca9167ab 280w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/add-injected-provider.png?w=560&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=291e9071e70ab3c0585b518b4e11694f 560w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/add-injected-provider.png?w=840&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=f3f0ffdfc8601dff8e437e4e3f61cdd9 840w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/add-injected-provider.png?w=1100&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=afc10a02ca835b2324b9aba2aa293700 1100w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/add-injected-provider.png?w=1650&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=4bac3d19eb8d1250c053a5bb3a82b6da 1650w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/add-injected-provider.png?w=2500&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=ae8af049c96d289af8a63397d5e147b8 2500w" />
</Frame>

The first time you do this, your wallet will ask you to confirm that you want to connect this app (Remix) to your wallet.

Once you are connected, you'll see the name of the network below the *Environment* dropdown.

<Frame>
    <img src="https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/remix-base-goerli-connected.png?fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=d7d0993bf7d0e133cd8508bd40cdd9fc" alt="Connected" data-og-width="291" width="291" data-og-height="92" height="92" data-path="images/learn/deployment-to-testnet/remix-base-goerli-connected.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/remix-base-goerli-connected.png?w=280&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=34de5d26bd9aa1d95c0ac27499d8cbf6 280w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/remix-base-goerli-connected.png?w=560&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=817badb61112a928c975f1725334fec7 560w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/remix-base-goerli-connected.png?w=840&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=4c76e120a8577fed47529e311c697af3 840w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/remix-base-goerli-connected.png?w=1100&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=dd0b63580738fbb186fdd0b49c422662 1100w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/remix-base-goerli-connected.png?w=1650&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=6505bb0d3ff76c0b058a6298bed72bdd 1650w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/remix-base-goerli-connected.png?w=2500&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=93f336db9c108eb88b62ae8e6e47aef2 2500w" />
</Frame>

For Base Sepolia, you should see `Custom (84532) network`. The old network, Goerli, was `84531`. If you don't see the correct network, change the active network in your wallet.

### Deploy the Contract

Click the orange *Deploy* button. Because it costs gas to deploy a contract, you'll be asked to review and confirm a transaction.

<Frame>
    <img src="https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/base-confirm-transaction.png?fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=770e9de783459c8e846cd078226afd91" alt="Confirm" data-og-width="359" width="359" data-og-height="588" height="588" data-path="images/learn/deployment-to-testnet/base-confirm-transaction.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/base-confirm-transaction.png?w=280&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=f8c42219718419d583f72abb3ec4db14 280w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/base-confirm-transaction.png?w=560&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=4e38212d2d66415aef081ea2a894942e 560w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/base-confirm-transaction.png?w=840&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=ba0e66c08672ac6d6db01fa017694726 840w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/base-confirm-transaction.png?w=1100&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=0702b37bf8be6478789fabd8c389238b 1100w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/base-confirm-transaction.png?w=1650&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=40ac0f3a07a78f8a3d1f681e18d2f7b2 1650w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/base-confirm-transaction.png?w=2500&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=da92aa7d11fa9aa7364dc91f10d91723 2500w" />
</Frame>

<Danger>
  Always carefully review all transactions, confirming the transaction cost, assets transferred, and network. As a developer, you'll get used to approving transactions regularly. Do the best you can to avoid getting into the habit of clicking *Confirm* without reviewing the transaction carefully. If you feel pressured to *Confirm* before you run out of time, it is almost certainly a scam.
</Danger>

After you click the *Confirm* button, return to Remix and wait for the transaction to deploy. Copy its address and navigate to [`sepolia.basescan.org`](https://sepolia.basescan.org/).

## Conclusion

You now have the power to put smart contracts on the blockchain! You've only deployed to a test network, but the process for real networks is exactly the same - just more expensive!

***


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.base.org/llms.txt
