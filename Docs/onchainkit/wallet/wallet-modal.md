# Wallet Modal · OnchainKit

> The Wallet Modal provides users with multiple wallet connection options in a polished interface.

<Frame>
  <img alt="Wallet Modal" src="https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/wallet-modal.png?fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=8839814026442a205bf930cc400190ba" height="364" width="364" className="mx-400" data-og-width="850" data-og-height="1118" data-path="images/onchainkit/wallet-modal.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/wallet-modal.png?w=280&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=6b41715372dc992396adfe6d1f7e4945 280w, https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/wallet-modal.png?w=560&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=2c6c08e1910e3da35b2bf806d51325d3 560w, https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/wallet-modal.png?w=840&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=409d68c1313148a731532b6d7261fa7a 840w, https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/wallet-modal.png?w=1100&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=6f72364ad5742dc428dc042cdddd2b03 1100w, https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/wallet-modal.png?w=1650&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=7e8ff4fa9ce6418f5bbe9f6a78a86061 1650w, https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/wallet-modal.png?w=2500&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=73b5a4cb8ad25c450c9cecc31b087839 2500w" />
</Frame>

`WalletModal` offers users multiple wallet connection options. The modal automatically appears when users click the `ConnectWallet` component and provides several connection paths:

1. Quickly create a new smart wallet for new users
2. Coinbase Wallet connection (supporting both smart wallets and EOA)
3. MetaMask connection
4. Phantom connection
5. Rabby, Frame, and Trust Wallet connections (optional)

## Walkthrough

<Steps>
  <Step title="Configure the OnchainKitProvider with modal settings:">
    ```tsx providers.tsx theme={null}
    <OnchainKitProvider
      apiKey={process.env.ONCHAINKIT_API_KEY}
      chain={base}
      config={{
        appearance: {
          name: 'Your App Name',        // Displayed in modal header
          logo: 'https://your-logo.com',// Displayed in modal header
          mode: '400',                 // 'light' | 'dark' | '400'
          theme: 'default',             // 'default' or custom theme
        },
        wallet: { // [!code focus]
          display: 'modal', // [!code focus]
          termsUrl: 'https://...', // [!code focus]
          privacyUrl: 'https://...', // [!code focus]
          },
      }}
    >
      {children}
    </OnchainKitProvider>
    ```
  </Step>

  <Step title="Use the ConnectWallet component in your UI:">
    ```tsx App.tsx theme={null}
    <Wallet>
      <ConnectWallet>
        <Avatar className="h-6 w-6" />
        <Name />
      </ConnectWallet>
      <WalletDropdown>
        <Identity className="px-4 pt-3 pb-2" hasCopyAddressOnClick>
          <Avatar />
          <Name />
          <Address />
          <EthBalance />
        </Identity>
        <WalletDropdownDisconnect />
      </WalletDropdown>
    </Wallet>
    ```

    <iframe src="https://684b5e62b1ff46bc5bf83966-aijszlfakk.chromatic.com/iframe.html?args=&id=onchainkit-wallet-modal--connect-wallet-in-ui&viewMode=story&dark=true&hero=true" width="100%" height="400" />
  </Step>
</Steps>

## Components

The Wallet Modal components are designed to work together hierarchically:

* `<OnchainKitProvider />` - Configures the modal settings and appearance
* `<ConnectWallet />` - Triggers the modal to open when clicked
* `<WalletModal />` - The modal interface itself, containing:
  * Smart wallet creation flow
  * Coinbase Wallet connection
  * MetaMask connection
  * Phantom connection
  * Rabby, Trust, and Frame Wallet connections (if enabled)
  * Terms and privacy policy links

The modal automatically handles:

* Wallet connection states
* Error handling
* Mobile/desktop responsive behavior
* Theme customization
* Terms/privacy policy display

## Additional Wallet Support

By default, the wallet modal includes Coinbase Wallet, MetaMask, and Phantom as connection options. You can enable additional wallet support by configuring the `supportedWallets` object in the `OnchainKitProvider`:

```tsx  theme={null}
<OnchainKitProvider
  apiKey={process.env.ONCHAINKIT_API_KEY}
  chain={base}
  config={{
    appearance: {
      name: 'Your App Name',
      logo: 'https://your-logo.com',
      mode: '400',
      theme: 'default',
    },
    wallet: {
      display: 'modal',
      termsUrl: 'https://...',
      privacyUrl: 'https://...',
      supportedWallets: { // [!code focus]
        rabby: true, // [!code focus]
        trust: true, // [!code focus]
        frame: true, // [!code focus]
      }, // [!code focus]
    },
  }}
>
  {children}
</OnchainKitProvider>
```

Each wallet can be individually enabled or disabled as needed. If no `supportedWallets` configuration is provided, the additional wallets will be disabled by default.


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.base.org/llms.txt
