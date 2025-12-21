# <FundCard />

> The `<FundCard />` component provides a complete fiat onramp experience with amount input, currency switching, and payment method selection.

<Frame>
  <img alt="FundCard" src="https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/fund-card.gif?s=bc5009881dd7bfa9554cb714f8c948fe" height="364" data-og-width="576" data-og-height="360" data-path="images/onchainkit/fund-card.gif" data-optimize="true" data-opv="3" />
</Frame>

The `<FundCard />` component provides a complete fiat onramp experience within your app. It includes:

* Amount input with fiat/crypto switching
* Payment method selection (Coinbase, Apple Pay, Debit Card)
  <Note>
    The Apple Pay and Debit Card onramp options are only available for Coinbase
    supported assets.
  </Note>
* Automatic exchange rate updates
* Smart handling of payment method restrictions (based on country and subdivision)

<Info>
  **Session Token Required:** This utility requires a session token generated on your backend server using your CDP API keys. The session token encapsulates user addresses, supported assets, and client IP.

  **Note:** Restricting assets and addresses are done during session token creation on your backend.

  See [Session Token Authentication](https://docs.cdp.coinbase.com/onramp-&-offramp/session-token-authentication) for implementation details.
</Info>

<Tip>
  To use the `FundCard` component, you'll need to provide a Client API Key in
  `OnchainKitProvider`. You can get one following our [Getting
  Started](/onchainkit/getting-started#get-your-client-api-key) steps.

  This component requires a `projectId` to be set in the `OnchainKitProvider`.
  You can find your `projectId` on [Coinbase Developer
  Platform](https://portal.cdp.coinbase.com/products/onchainkit).
</Tip>

## Walkthrough

<Steps>
  <Step title="Get your Project ID">
    1. Get your Project ID from the [Coinbase Developer Platform Dashboard](https://portal.cdp.coinbase.com/).

    <Frame>
      <img alt="OnchainKit copy Project Id" src="https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/copy-project-id.png?fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=a252ce9520dc3909df614eaa3739a09d" data-og-width="1247" width="1247" data-og-height="466" height="466" data-path="images/onchainkit/copy-project-id.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/copy-project-id.png?w=280&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=f5bed02ce1fa668ee0915e149fd208e2 280w, https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/copy-project-id.png?w=560&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=3353683c600c3d6406473bd9d96b6c3e 560w, https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/copy-project-id.png?w=840&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=fc1ea92d8d5ea02b932ed38b3c5f7933 840w, https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/copy-project-id.png?w=1100&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=4f1b3d6cdb5aecce2bfdef9c679286c1 1100w, https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/copy-project-id.png?w=1650&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=aab84604e4c4ea446cac4d5c93daa659 1650w, https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/copy-project-id.png?w=2500&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=8a9febaf3ca315cb4ffed4be7de2e2f3 2500w" />
    </Frame>

    2. Add your Project ID to your `.env` file.

    ```tsx .env theme={null}
    NEXT_PUBLIC_ONCHAINKIT_API_KEY = YOUR_PUBLIC_API_KEY;
    NEXT_PUBLIC_CDP_PROJECT_ID = YOUR_CDP_PROJECT_ID; // [!code ++]
    ```
  </Step>

  <Step title="Add Project ID to OnchainKitProvider">
    ```tsx  theme={null}
    <OnchainKitProvider
      apiKey={process.env.NEXT_PUBLIC_ONCHAINKIT_API_KEY} 
      projectId={process.env.NEXT_PUBLIC_CDP_PROJECT_ID} // [!code ++]
      chain={base}
    >
      {props.children}
    </OnchainKitProvider>
    ```
  </Step>

  <Step title="Get a session token">
    [Getting session
    token](https://docs.cdp.coinbase.com/onramp-&-offramp/session-token-authentication)
  </Step>

  <Step title="Drop in the <FundCard /> component">
    ```tsx  theme={null}
    import { FundCard } from '@coinbase/onchainkit/fund';

    const sessionToken = "YOUR_SESSION_TOKEN";

    <FundCard
      sessionToken={sessionToken}
      assetSymbol="ETH"
      country="US"
      currency="USD"
    />
    ```
  </Step>
</Steps>

<iframe src="https://684b5e62b1ff46bc5bf83966-aijszlfakk.chromatic.com/iframe.html?args=&id=onchainkit-fund-card--default&viewMode=story&dark=true&hero=true" width="100%" height="370px" />

## Customization

### Custom Header and Button Text

You can customize the header and button text:

```tsx theme={null} theme={null}
<FundCard
  sessionToken={sessionToken}
  assetSymbol="ETH"
  country="US"
  currency="USD"
  headerText="Purchase Ethereum"
  buttonText="Purchase"
/>
```

<iframe src="https://684b5e62b1ff46bc5bf83966-aijszlfakk.chromatic.com/iframe.html?args=&id=onchainkit-fund-card--with-custom-text&viewMode=story&dark=true&hero=true" width="100%" height="370px" />

### Custom Currency

You can specify which fiat currency to use:

```tsx theme={null} theme={null}
<FundCard
  sessionToken={sessionToken}
  assetSymbol="ETH"
  country="GB"
  currency="GBP"
/>
```

### Preset Amount Inputs

You can specify preset amount buttons:

```tsx theme={null} theme={null}
const presetAmountInputs = ["10", "20", "50"] as const;

<FundCard
  sessionToken={sessionToken}
  assetSymbol="ETH"
  country="US"
  currency="USD"
  presetAmountInputs={presetAmountInputs}
/>;
```

<Note>
  **Note: 3 preset amount inputs are required in order to show the preset amount
  buttons.**
</Note>

### Custom Content

You can provide custom children to completely customize the card content while keeping the fund button functionality:

```tsx theme={null} theme={null}
<FundCard
  sessionToken={sessionToken}
  assetSymbol="ETH"
  country="US"
  currency="USD"
>
  <div className="space-y-4">
    <h2>Custom Header</h2>
    <input type="number" placeholder="Enter amount" />
    <select>
      <option>Payment Method 1</option>
      <option>Payment Method 2</option>
    </select>
  </div>
</FundCard>
```

You can also reuse the existing children from the default implementation and add your own custom content.

```tsx theme={null} theme={null}
import {
  FundCardHeader,
  FundCardAmountInput,
  FundCardAmountInputTypeSwitch,
  FundCardPresetAmountInputList,
  FundCardPaymentMethodDropdown,
  FundCardSubmitButton,
} from "@coinbase/onchainkit/fund";

<FundCard
  sessionToken={sessionToken}
  assetSymbol="ETH"
  country="US"
  currency="USD"
>
  <h2>Custom Header instead of the default "FundCardHeader" </h2>
  <FundCardAmountInput />
  <FundCardAmountInputTypeSwitch />
  <FundCardPresetAmountInputList />
  <div>Any custom content</div>
  <FundCardPaymentMethodDropdown />
  <FundCardSubmitButton />
  <div>Any custom content</div>
</FundCard>;
```

<Note>
  **Note:** If you are using the custom components then you are going to need to
  access the state of the `FundCard` component. You can do this by using the
  `useFundContext` hook.
</Note>

```tsx theme={null} theme={null}
const {
  asset,
  currency,
  selectedPaymentMethod,
  setSelectedPaymentMethod,
  fundAmountFiat,
  setFundAmountFiat,
  fundAmountCrypto,
  setFundAmountCrypto,
  selectedInputType,
  setSelectedInputType,
  exchangeRate,
  setExchangeRate,
  exchangeRateLoading,
  setExchangeRateLoading,
  submitButtonState,
  setSubmitButtonState,
  paymentMethods,
  setPaymentMethods,
  isPaymentMethodsLoading,
  setIsPaymentMethodsLoading,
  headerText,
  buttonText,
  country,
  subdivision,
  lifecycleStatus,
  updateLifecycleStatus,
  presetAmountInputs,
  sessionToken,
} = useFundContext();
```

## Props

[`FundCardProps`](#fundcardprops)

```ts theme={null} theme={null}
type FundCardProps = {
  children?: ReactNode;
  /** Required session token for authentication */
  sessionToken: string;
  assetSymbol: string;
  placeholder?: string | React.ReactNode;
  headerText?: string;
  buttonText?: string;
  country: string;
  subdivision?: string;
  currency?: string;
  className?: string;
  presetAmountInputs?: PresetAmountInputs;
} & LifecycleEvents;
```

### FundCardSubmitButtonProps

```ts theme={null} theme={null}
type FundCardSubmitButtonProps =
  | {
      render?: (props: {
        state: "default" | "success" | "error" | "loading";
        onClick: () => void;
        disabled: boolean;
      }) => React.ReactNode; // Custom render function for complete control of submit button rendering
      children?: never;
    }
  | {
      render?: never;
      children?: ReactNode;
    };
```

## Related Components

* [`<FundButton />`](/onchainkit/fund/fund-button)


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.base.org/llms.txt
