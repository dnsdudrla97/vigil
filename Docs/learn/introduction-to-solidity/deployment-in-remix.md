# Deployment in Remix

> Use Remix to deploy and interact with a contract.

Remix contains a simulation of the blockchain that allows you to easily and safely deploy and interact with contracts, for free.

***

## Objectives

By the end of this lesson you should be able to:

* Deploy and test the Storage.sol demo contract in Remix

***

## Deploy the `Storage` Contract

Deploying a contract is easy, but remember that if the contract doesn't compile, the deploy button will instead deploy the last good compiled version of your contract. Verify that you see a green checkmark on the icon for the *Compiler* contract on the left side of the editor, then select the *Deploy & Run Transactions* plugin.

If you've already deployed any contracts, press the trash can button to the right of the *Deployed Contracts* label. Then, press the orange button to deploy the `Storage` contract.

<Frame>
    <img src="https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/deploy-button.png?fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=3432ea1fb214b5d8315192a4959299e9" alt="Deploy" data-og-width="294" width="294" data-og-height="115" height="115" data-path="images/learn/introduction-to-solidity/deploy-button.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/deploy-button.png?w=280&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=58c5957fbe0f92866d48181e62261982 280w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/deploy-button.png?w=560&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=a8266b3b3336e4f64af7b7956ed17d02 560w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/deploy-button.png?w=840&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=f0a8318ea65cb26e0f2f042be00d7e83 840w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/deploy-button.png?w=1100&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=a8e465cfc2cd7ee0ad28ea8f2f32c2eb 1100w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/deploy-button.png?w=1650&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=e937dfc15b95f8c783ee5caf7394df4d 1650w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/deploy-button.png?w=2500&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=17725ed118ff7fccd31b02fc63ecdf2a 2500w" />
</Frame>

### Contract Addresses

After your contract deploys, it will appear in the *Deployed* contracts section as *STORAGE AT* followed by an address. Addresses are used for both contracts and wallets in EVM-compatible blockchains and serve a similar purpose to an IP address. You can copy the address to see what it looks like. It's 20 characters of hexadecimal, similar to `0xd8b934580fcE35a11B58C6D73aDeE468a2833fa8`.

The address is what you will use to find your contract with tools such as *Etherscan*, or to connect to it with a front end.

However, when you deploy using the Remix VM simulation, it will only exist in your browser.

### Deployments and Test Accounts

The result of any transactions, including deployments, will appear in the Remix terminal. Click the chevron next to the blue *Debug* button to expand the log.

<Frame>
    <img src="https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-deploy-chevron.png?fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=a65bbd555ed5d3061cf7c8a838b4e412" alt="Expand" data-og-width="914" width="914" data-og-height="60" height="60" data-path="images/learn/introduction-to-solidity/remix-deploy-chevron.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-deploy-chevron.png?w=280&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=ad05a52c65c219d2c749a00eb04b3375 280w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-deploy-chevron.png?w=560&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=f75c8d4836276096160c434b89ec1bed 560w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-deploy-chevron.png?w=840&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=35834cc8586b406791b1a0ac451fdf7a 840w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-deploy-chevron.png?w=1100&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=cc054ac6afa27b7fbebb8612489e9dd1 1100w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-deploy-chevron.png?w=1650&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=25b9c6381bc56e33100cce5edc8fd5d0 1650w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-deploy-chevron.png?w=2500&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=7d5623dd6acbcb5f9fe39252a8c5a231 2500w" />
</Frame>

Doing so will show the full transaction log, which contains all of the details of the transaction, such as its amount, the address to and from, and the inputs and outputs provided to the transaction.

In this case, the sender (from) matches the first listed account in the panel, which has spent a small amount of simulated Ether to deploy the contract.

You can access a list of 15 test wallets here, each with 100 Ether to spend. Among other uses, you can use these accounts to compare behavior between wallets that are and are not the owner of a deployed contract.

### Interacting with the Contract

Click the chevron to expand your contract in the Deployed Contracts section of the left panel. You'll see two buttons, one for each `public` function in the `Storage` contract. Notice how the *Store* button also has a field to pass a *uint256*, matching the parameter for `uint256 num`.

<Frame>
    <img src="https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-contract-buttons.png?fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=b8cec34706cbe0f7145cfab029a0c6f1" alt="Function Buttons" data-og-width="1324" width="1324" data-og-height="855" height="855" data-path="images/learn/introduction-to-solidity/remix-contract-buttons.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-contract-buttons.png?w=280&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=5dbe3d6bd67351f92cd60cb9b6a8c0eb 280w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-contract-buttons.png?w=560&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=3bdf668d505fbc021d1478710533b5b7 560w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-contract-buttons.png?w=840&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=1ec4bd02a73536ae8168bc460b01faef 840w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-contract-buttons.png?w=1100&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=68994e21686b36faf1742bcddb6e469d 1100w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-contract-buttons.png?w=1650&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=ca8e647594e53c1bb1120083660bce1c 1650w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-contract-buttons.png?w=2500&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=0e42300ceb1e91e057a4207fa313ecae 2500w" />
</Frame>

Let's click the retrieve button first. Before clicking, make a prediction: given that the `number` variable was instantiated without a value, what do you think the return will be?

Go ahead and click – the result will appear below the button as:

```text  theme={null}
0: uint256: 0
```

<Frame>
    <img src="https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-retrieve.png?fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=75cf2d0b1e0c44dff51ebaa54a7f5a76" alt="Retrieve" data-og-width="304" width="304" data-og-height="228" height="228" data-path="images/learn/introduction-to-solidity/remix-retrieve.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-retrieve.png?w=280&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=b1a1493bb64167ae1e03c7127ad9a4fe 280w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-retrieve.png?w=560&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=482e3a53f2d38ddc5b9e204dee5a1c10 560w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-retrieve.png?w=840&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=a0afbda88d36bd77bde4ceeaee8741ca 840w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-retrieve.png?w=1100&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=67a9bfebc526774aed437bc510992f00 1100w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-retrieve.png?w=1650&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=785d5c787769036a2ccf2f9068d63ddd 1650w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-retrieve.png?w=2500&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=d8f0236d2fe4f2a0716deea891160da5 2500w" />
</Frame>

Outputs from the EVM are in the form of an array, so in this case, the only return is in the 0th element and it is a `uint256` of 0. Were you expecting `undefined` or an error?

Unlike many languages, variables in Solidity have a [default value] if not assigned. For `uint` and `int`, that value is 0.

You can also review the results of your transaction in the console.

<Frame>
    <img src="https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-transaction-console.png?fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=a9900867ada6fa50d162f13fed7aba6f" alt="Console" data-og-width="914" width="914" data-og-height="314" height="314" data-path="images/learn/introduction-to-solidity/remix-transaction-console.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-transaction-console.png?w=280&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=3f2e4bf8e65ffceb164957e5540d5a7e 280w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-transaction-console.png?w=560&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=2e9861a385cffbbd8bf86bead981b9d2 560w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-transaction-console.png?w=840&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=d09a91b6857fafa04813da972f9b8cd6 840w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-transaction-console.png?w=1100&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=b83f025b6a654e5b5f6b115a58b2dacf 1100w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-transaction-console.png?w=1650&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=48a6b7092420c7701ae0d1cf057c297b 1650w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-transaction-console.png?w=2500&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=024acd60e24c0c97634f443d716cf556 2500w" />
</Frame>

The screenshot above is from a newer version of Remix than the video. Outputs are now often decoded for you!

### Storing and Retrieving a Value

Use the input to store and retrieve a value. Which costs more gas? Storing or retrieving? This isn't a trick question, but it is a bit nuanced. Both cost about 23500 gas, but there is only a gas cost for the retrieve function if it is called by another contract. Calling it from the web is free, because you're only reading data that is on the blockchain and are not asking the EVM to perform a computational task.

***

## Disabling Artifact Generation

Return to the *File Explorer* by clicking the double document icon in the upper left. You should now see a folder called *artifacts* that has been added to your project. This folder contains a number of build artifacts, such as the [*ABI*][_ABI_] for your contract, that will be useful to you later, but currently just cause clutter.

You can disable artifact generation by clicking the settings gear in the bottom left corner, then deselecting the first checkbox to *Generate contract metadata...*

<Frame>
    <img src="https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-settings.png?fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=174008725e42aaa46c6674029c35c17f" alt="Settings" data-og-width="358" width="358" data-og-height="330" height="330" data-path="images/learn/introduction-to-solidity/remix-settings.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-settings.png?w=280&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=8bf90b72c3969e344bec123a68ab39ee 280w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-settings.png?w=560&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=4e71c42abd3a71840d13622a2300370b 560w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-settings.png?w=840&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=302e4c77942b8702d17cfc145932da97 840w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-settings.png?w=1100&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=df4902e93c2a72dcb60e3adb8b6383e3 1100w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-settings.png?w=1650&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=f490ab1b1ba451eec65e7c681847e747 1650w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-settings.png?w=2500&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=2534bcee727b2427005b07be2860bfdd 2500w" />
</Frame>

***

## Conclusion

Remix makes it easy to write, deploy, and test contracts. Contracts are deployed by a wallet address to their own address. These addresses are similar to how IP addresses work, in that they enable connections across the network. You can test deployed contracts directly in Remix and use the console to see detailed information about each transaction.

***

[default value]: https://docs.soliditylang.org/en/v0.8.17/control-structures.html#scoping-and-declarations

[_ABI_]: https://docs.soliditylang.org/en/v0.8.13/abi-spec.html


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.base.org/llms.txt
