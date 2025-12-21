# Custom Transaction Trays

> Learn how to customize transaction trays with agent branding and information

## Custom Transaction Trays

If you would like to display agent information such as favicon and branded title, utilize the metadata property of wallet send calls data.

#### **Example: Display agent information**

```ts  theme={null}
// example of wallet send calls data shape{
  version: "1.0",
  from: request.from as `0x${string}`,
  chainId: this.networkConfig.chainId,
  calls: [
	{
	  ...
  metadata: {
    description: "Transfer token",
    ...other fields,
    hostname: "tba.chat",
    faviconUrl: "https://tba.chat/favicon",
    title: "Your favorite Agent"
  }
 	}
  ]
}
```

<Frame caption="transaction tray">
  <img src="https://mintcdn.com/base-a060aa97/nnaK9UEOgZ1ZSTpu/images/transaction_tray.jpeg?fit=max&auto=format&n=nnaK9UEOgZ1ZSTpu&q=85&s=b660e4f096c0335f4625cb99810ffe42" alt="Transaction tray" data-og-width="634" width="634" data-og-height="1362" height="1362" data-path="images/transaction_tray.jpeg" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/nnaK9UEOgZ1ZSTpu/images/transaction_tray.jpeg?w=280&fit=max&auto=format&n=nnaK9UEOgZ1ZSTpu&q=85&s=9fc40ca4a9a5a00eff0f3db56e435648 280w, https://mintcdn.com/base-a060aa97/nnaK9UEOgZ1ZSTpu/images/transaction_tray.jpeg?w=560&fit=max&auto=format&n=nnaK9UEOgZ1ZSTpu&q=85&s=ff1c025df2fcf5667743e00160ccf5c0 560w, https://mintcdn.com/base-a060aa97/nnaK9UEOgZ1ZSTpu/images/transaction_tray.jpeg?w=840&fit=max&auto=format&n=nnaK9UEOgZ1ZSTpu&q=85&s=b1cb58b094d7aba9431414c0132d9243 840w, https://mintcdn.com/base-a060aa97/nnaK9UEOgZ1ZSTpu/images/transaction_tray.jpeg?w=1100&fit=max&auto=format&n=nnaK9UEOgZ1ZSTpu&q=85&s=8f4b39e4823da5d9b27389afdae2c55a 1100w, https://mintcdn.com/base-a060aa97/nnaK9UEOgZ1ZSTpu/images/transaction_tray.jpeg?w=1650&fit=max&auto=format&n=nnaK9UEOgZ1ZSTpu&q=85&s=d377116ce3ec7a91b0c43aa08147e148 1650w, https://mintcdn.com/base-a060aa97/nnaK9UEOgZ1ZSTpu/images/transaction_tray.jpeg?w=2500&fit=max&auto=format&n=nnaK9UEOgZ1ZSTpu&q=85&s=de129c0d00e5656863d5e52b30c597a1 2500w" />
</Frame>

You can send "GM" to **tbachat.base.eth** to get more details about message content types we support and get the firsthand experience on by interacting with our agent

Our agent repo is found [here](https://github.com/siwan-cb/tba-chat-example-bot)


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.base.org/llms.txt
