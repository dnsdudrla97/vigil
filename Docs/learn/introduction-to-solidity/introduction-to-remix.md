# Introduction to Remix

> An introduction to the Remix online IDE.

In this lesson, you'll be introduced to an online Solidity IDE called Remix. You'll tour the workspace and explore a sample smart contract.

***

## Objectives

By the end of this lesson you should be able to:

* List the features, pros, and cons of using Remix as an IDE
* Deploy and test the Storage.sol demo contract in Remix

***

## Remix Window Overview

Begin by opening a browser window and navigating to [remix.ethereum.org]. Open the project you created and cleaned up at the end of the last reading, and open `1_Storage.sol`. The editor should be organized in a way that is familiar to you. It is divided into three areas:

* Editor Pane
* Terminal/Output
* Left Panel

### Editor Pane

The editor pane loads with the Remix home screen, which contains news, helpful links, and warnings about common scams. Double-click on `1_Storage.sol` to open it in the editor. You can close the home tab if you'd like.

<Frame>
    <img src="https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/editor-pane.png?fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=c8468a4ad979211f29ffeb219539c2a0" alt="Remix Editor" data-og-width="1888" width="1888" data-og-height="1444" height="1444" data-path="images/learn/introduction-to-solidity/editor-pane.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/editor-pane.png?w=280&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=83891b23d75e3612ba209b8ed01c1b67 280w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/editor-pane.png?w=560&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=1dd2bc4a076604f0a18842ca5ad4bc1d 560w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/editor-pane.png?w=840&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=7febf0e90f4aa60b0401cf0142d7d07a 840w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/editor-pane.png?w=1100&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=02e28bee815562c20908249e602f9c2a 1100w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/editor-pane.png?w=1650&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=822942747b121eb0c8b2206ab1eb9fc8 1650w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/editor-pane.png?w=2500&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=6076d61eea2a0e803e6c2c979129beca 2500w" />
</Frame>

You'll edit your code in the editor pane. It also has most of the features you're expecting, such as syntax and error highlighting. Note that in Remix, errors are not underlined. Instead, you'll see an❗to the left of the line number where the error is present.

At the top, you'll see a large green arrow similar to the *Run* button in other editors. In Solidity, this compiles your code, but it does not run it because you must first deploy your code to the simulated blockchain.

### Terminal/Output

Below the editor pane, you'll find the terminal:

<Frame>
    <img src="https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-terminal.png?fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=179f90e256995722b56b21a11da1a421" alt="Remix Terminal" data-og-width="1410" width="1410" data-og-height="144" height="144" data-path="images/learn/introduction-to-solidity/remix-terminal.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-terminal.png?w=280&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=4650967459e732129a23cf9a8a2109ca 280w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-terminal.png?w=560&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=adce507ac174e53d3eb7d94d30e77e3a 560w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-terminal.png?w=840&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=554f39c756cc51ce930b198773ff289d 840w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-terminal.png?w=1100&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=7bb2f74aefce3830388b476ebb783424 1100w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-terminal.png?w=1650&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=57bb0b38420853ec751850242ed03c48 1650w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/introduction-to-solidity/remix-terminal.png?w=2500&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=1a0595670ee00c5c5fa78b5c626a2a6b 2500w" />
</Frame>

You'll primarily use this panel to observe transaction logs from your smart contracts. It's also one way to access Remix's very powerful debugging tools.

### Left Panel

As with many other editors, the left panel in Remix has a number of vertical tabs that allow you to switch between different tools and functions. You can explore the files in your current workspace, create and switch between workspaces, search your code, and access a number of plugins.

***

## Plugins

Most of the features in Remix are plugins and the ones you'll use the most are active by default. You can view and manage plugins by clicking the plug button in the lower-left corner, right above the settings gear. You can turn them off and on by clicking activate/deactivate, and some, such as the *Debug* plugin will be automatically activated through other parts of the editor.

### Solidity Compiler

The first default plugin (after the search function) is the *Solidity Compiler*. Be sure to check the `Auto compile` option. Smart contracts are almost always very small files, so this shouldn't ever cause a performance problem while editing code.

The `Compile and Run script` button in this plugin is a little misleading. This is **not** how you will usually run your contract through testing. You can click the `I` button for more information on this feature.

Finally, if you have errors in your contracts, the complete text for each error will appear at the bottom of the pane. Try it out by introducing some typos to `1_Storage.sol`.

### Deploy & Run Transactions

The *Deploy & Run Transactions* plugin is what you'll use to deploy your contracts and then interact with them. At the top are controls to select which virtual machine to use, mock user wallets with test Ether, and a drop-down menu to select the contract you wish to deploy and test.

Fix any errors you introduced to `1_Storage.sol` and then click the orange `Deploy` button. You'll see your contract appear below as *STORAGE AT \<address>*.

<Warning>
  There are two common gotchas that can be very confusing when deploying contracts in Remix.

  1. Each time you hit the Deploy button, a new copy of your contract is deployed but the previous deployments remain. Unless you are comparing or debugging between different versions of a contract, or deploying multiple contracts at once, you should click the `Trash` button to erase old deployments before deploying again.
  2. If your code will not compile, **clicking the deploy button will not generate an error!** Instead, the last compiled version will be deployed. Visually check and confirm that there are no errors indicated by a number in a red circle on top of the Compiler plugin.
</Warning>

***

## Conclusion

Remix is a robust editor with many features and one or two gotchas. It is an excellent tool to use at the beginning of your journey because you can jump right in and start writing code for smart contracts.

## See also

[Remix](https://remix.ethereum.org)

[remix.ethereum.org]: https://remix.ethereum.org


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.base.org/llms.txt
