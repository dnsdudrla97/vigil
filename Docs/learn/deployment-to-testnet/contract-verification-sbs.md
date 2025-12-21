# Contract Verification

> Verify your contract and interact with it.

Once your contract is deployed, you can verify it using a number of popular services. Doing so will let your users have confidence that your contract does what you claim, and will allow you to interact with it using a similar interface to what you used in Remix.

***

## Objectives

By the end of this lesson you should be able to:

* Verify a contract on the Base Sepolia testnet and interact with it in [BaseScan](https://sepolia.basescan.org/).

***

### Verify the Contract

Make sure you still have the address of the contract you deployed in the last article copied to the clipboard.

You can interact with your deployed contract using Remix, the same as before, but it's also possible to interact with it through BaseScan. Paste your address in the search field to find it.

On this page, you can review the balance, information about, and all the transactions that have ever occurred with your contract.

Click the *Contract* tab in the main panel. At the top is a message asking you to *Verify and Publish* your contract source code.

<Frame>
    <img src="https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/verify-and-publish.png?fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=7460c3eb9cffbdd17dd3b3aa29f58ab4" alt="Verify" data-og-width="549" width="549" data-og-height="78" height="78" data-path="images/learn/deployment-to-testnet/verify-and-publish.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/verify-and-publish.png?w=280&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=400d14be13f7b9246358408ab579e6e6 280w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/verify-and-publish.png?w=560&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=4f41481d831d20b5f5541fd8ce93120a 560w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/verify-and-publish.png?w=840&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=84dd0f4c88f7da9f53e60da76298479f 840w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/verify-and-publish.png?w=1100&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=40d7687926c7bca1a0dc04ce44a4c3ab 1100w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/verify-and-publish.png?w=1650&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=a0fea8039ee6887c11fb7a13b6dc7340 1650w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/verify-and-publish.png?w=2500&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=0304c9a466d14f3157e6aeca40e6c525 2500w" />
</Frame>

Verifying your contract maps the names of your functions and variables to the compiled byte code, which makes it possible to interact with the contract using a human-readable interface.

Click the link. Your contract address is already entered.

Under *Please select Compiler Type* choose Solidity (Single file)

For *Please Select Compiler Version* select the version matching the `pragma` at the top of your source file. Our examples are currently using *v0.8.17+commit.8df45f5f*.

For *Please select Open Source License Type* pick the license that matches what you selected for your contract as the `SPDX-License-Identifier`. Pick *None* if you followed the Solidity-recommended practice of using `UNLICENSED`.

On the next page, copy and paste your source code in the window. Verify that you are not a robot, and click *Verify and Publish*. You should see a success message.

<Frame>
    <img src="https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/compiler-debug-log.png?fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=9fc2e163fe484fe330341458f2d969f3" alt="Success" data-og-width="818" width="818" data-og-height="89" height="89" data-path="images/learn/deployment-to-testnet/compiler-debug-log.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/compiler-debug-log.png?w=280&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=30b2f704f3526a4f9b4de9284bf0e7be 280w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/compiler-debug-log.png?w=560&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=737db0725c24890e13b2a9f79d197864 560w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/compiler-debug-log.png?w=840&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=55c117600cde2d7056cb40c9d9fe36f6 840w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/compiler-debug-log.png?w=1100&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=4d29fdbf27f4f16b8efd512d5bc66858 1100w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/compiler-debug-log.png?w=1650&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=b01175e7cd093ce73c435d961a038f59 1650w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/deployment-to-testnet/compiler-debug-log.png?w=2500&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=ef2ea1a1c2f51846296cd281d15cc840 2500w" />
</Frame>

Click the linked address to your contract to return to the contract page. You'll now see your code!

<Tip>
  If you have imports, you'll need to right-click on the name of the file and choose `Flatten`. Submit the newly generated `filename_flattened.sol` for verification.
</Tip>

### Interact with the Contract

You can now interact with your contract using BaseScan. Click the *Read Contract* button. Both of your functions will be listed here and can be tested using the web interface.

You won't have anything under *Write Contract* because this contract doesn't have any functions that save data to state.

***

## Conclusion

With your contracts verified, you can interact with them using online tools and your users can be secure that your code does what you claim.

***


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.base.org/llms.txt
