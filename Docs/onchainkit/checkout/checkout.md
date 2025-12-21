# <Checkout /> · OnchainKit

> One-click checkout for onchain commerce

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

The `Checkout` component provides a one-click checkout experience for onchain commerce - all for free.

Our all-in-one solution simplifies payment processing for onchain developers, removing complex integrations, high fees, and onboarding friction. Whether you're selling digital goods, services, or in-game items, this tool is for you.

<Frame>
  <img alt="Checkout" src="https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/checkout.gif?s=7ec2344de4f84ed864ca00fe050e5b88" height="364" data-og-width="1280" data-og-height="720" data-path="images/onchainkit/checkout.gif" data-optimize="true" data-opv="3" />
</Frame>

## Features

* **Plug-and-Play Integration:** Add our `Checkout` button with just a few lines of code. No backend required.
* **Seamless Onboarding:** Support Passkey wallets to eliminate onboarding drop-offs.
* **Real-time Merchant Tooling:** Get instant payment tracking, analytics, and reporting.
* **Dynamic Payment Flows:** Generate charges on the fly, handle variable pricing, and pass in custom metadata.

## Prerequisites

Before using the `Checkout` component, ensure you've completed the [Getting Started](/onchainkit/getting-started) steps.

<Tip>
  To use the `Checkout` component, you'll need to provide a Client API Key in `OnchainKitProvider`. You can get one following our [Getting Started](/onchainkit/getting-started#get-your-client-api-key) steps.
</Tip>

### Starting a new project

If you're starting a new project, we recommend using `create onchain` to scaffold your project.

```bash  theme={null}
npm create onchain@latest
```

### Adding to an existing project

If you're adding `Checkout` to an existing project, simply install OnchainKit.

<CodeGroup>
  ```bash npm theme={null}
  npm install @coinbase/onchainkit
  ```

  ```bash yarn theme={null}
  yarn add @coinbase/onchainkit
  ```

  ```bash pnpm theme={null}
  pnpm add @coinbase/onchainkit
  ```

  ```bash bun theme={null}
  bun add @coinbase/onchainkit
  ```
</CodeGroup>

Wrap the `<OnchainKitProvider />` around your app, following the steps in [Getting Started](/onchainkit/getting-started#add-providers).

## Quickstart

### Option 1: Simple Product Checkout

Ideal for fixed-price items. Get started with minimal setup.

<Steps>
  <Step title="Sign up for a Coinbase Commerce account">
    Head to [Coinbase Commerce](https://beta.commerce.coinbase.com/) and sign up. This is where you’ll manage transactions, view reports, and configure payments.
  </Step>

  <Step title="Create a product and copy the productId">
    In the Coinbase Commerce dashboard, create a new product and copy the `productId`.
  </Step>

  <Step title="Import the component">
    ```tsx  theme={null}
    import { Checkout, CheckoutButton, CheckoutStatus } from '@coinbase/onchainkit/checkout';

    <Checkout productId='my-product-id' >
      <CheckoutButton coinbaseBranded/> // set coinbaseBranded for branding
      <CheckoutStatus />
    </Checkout>
    ```
  </Step>
</Steps>

### Option 2: Dynamic Charges

For variable pricing, custom metadata, or multi-product checkouts, use backend-generated charges.

<Steps>
  <Step title="Sign up for a Coinbase Commerce account">
    Head to [Coinbase Commerce](https://beta.commerce.coinbase.com/) and sign up. This is where you’ll manage transactions, view reports, and configure payments.
  </Step>

  <Step title="Create a Coinbase Commerce API Key">
    In the [Coinbase Commerce dashboard](https://beta.commerce.coinbase.com/settings/security), create a new API Key under `Security` in `Settings`.
  </Step>

  <Step title="Set up a backend to create charges dynamically using the Coinbase Commerce API">
    See [Using chargeHandler](/onchainkit/checkout/checkout#using-chargehandler) for a code example.
  </Step>

  <Step title="Pass the chargeID into Checkout via the chargeHandler prop">
    ```tsx  theme={null}
    const chargeHandler = async () => {
      const response = await fetch('/createCharge', { method: 'POST' });
      const { id } = await response.json();
      return id; // Return charge ID
    };

    <Checkout chargeHandler={chargeHandler}>
      <CheckoutButton />
    </Checkout>
    ```
  </Step>
</Steps>

That's it! Start selling onchain with just a few lines of code.

## Usage

### Configuring a checkout

#### Using `productId`

You can create products on the Coinbase Commerce Portal and use them in the `Checkout` component through the `productId` prop.

```tsx  theme={null}
import { Checkout, CheckoutButton } from '@coinbase/onchainkit/checkout';

export default function PayComponents() {
  return (
// ---cut-before---
<Checkout productId='my-product-id'>
  <CheckoutButton />
</Checkout>
// ---cut-after---
);
}
```

<iframe src="https://684b5e62b1ff46bc5bf83966-aijszlfakk.chromatic.com/iframe.html?args=&id=onchainkit-checkout--disabled&viewMode=story&dark=true&hero=true" width="100%" height="auto" />

#### Using `chargeHandler`

Alternatively, you can create charges dynamically using the Coinbase Commerce API [Create Charge](https://docs.cdp.coinbase.com/commerce-onchain/reference/creates-a-charge) endpoint by passing the chargeID into Checkout via the `chargeHandler` prop.

This function must have the signature `() => Promise<string>` and must return a valid chargeId created by the create charge endpoint.

<Tip>
  To create charges, you'll need a Coinbase Commerce [API Key](https://docs.cdp.coinbase.com/commerce-onchain/docs/getting-started).
</Tip>

<Danger>
  **⚠️ Warning**

  You should protect your Coinbase Commerce API Key by only creating charges server-side.
</Danger>

<CodeGroup>
  ```ts backend.ts theme={null}
  // This backend endpoint should create a charge and return the response.
  app.post('/createCharge', async (req: Request, res: Response) => {
    const options = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-CC-Api-Key': 'your_api_key_here' // Replace this with your Coinbase Commerce API Key
      },
      body: JSON.stringify({
        local_price: { amount: '1', currency: 'USDC' },
        pricing_type: 'fixed_price',
        metadata: { some_field: "some_value" } // Optional: Attach metadata like order ID or customer details
      }),
    };

    const response = await fetch('https://api.commerce.coinbase.com/charges', options);
    const data = await response.json();

    res.json(data);
  });

  ```

  ```tsx frontend.tsx theme={null}
  import { Checkout, CheckoutButton } from '@coinbase/onchainkit/checkout';

  const chargeHandler = async () => {
    const response = await fetch('https://your-backend.com/createCharge', { method: 'POST' });
    const { id } = await response.json();
    return id; // Return charge ID
  };

  <Checkout chargeHandler={chargeHandler}>
    <CheckoutButton />
  </Checkout>
  ```
</CodeGroup>

Note that `productId` and `chargeHandler` are mutually exclusive and only one can be provided as a prop to Checkout.

### Handling a successful checkout

To handle successful checkouts, use the `onStatus` prop to listen for the `success` callback.

This callback will return a [LifecycleStatusData](/onchainkit/checkout/checkout#advanced-usage) object including the [TransactionReceipt](https://github.com/wevm/viem/blob/main/src/types/transaction.ts#L38) and `chargeId`.

For idempotent actions, like rendering your own success screen, you can simply check that the `statusName` is equal to `success`.

For non-idempotent actions, like order fulfillment, we recommend one of the following approaches to verify a charge has been fully paid.

1. (**Recommended**) Check the status of the `chargeId` using the [Coinbase Commerce API](https://docs.cdp.coinbase.com/commerce-onchain/docs/web3-payments-faq#how-can-i-verify-if-a-charge-has-been-fully-paid).
2. Set up a [Coinbase Commerce Webhook](https://docs.cdp.coinbase.com/commerce-onchain/docs/webhooks) which will notify you for successful payments.

```tsx  theme={null}
import { Checkout, CheckoutButton } from '@coinbase/onchainkit/checkout';
// ---cut-before---
import type { LifecycleStatus } from '@coinbase/onchainkit/checkout'; // [!code focus]

const statusHandler = async (status: LifecycleStatus) => { // [!code focus]
  const { statusName, statusData } = status; // [!code focus]
  switch (statusName) { // [!code focus]
    case 'success': // [!code focus]
      // handle success // [!code focus]
      const { chargeId } = statusData; // [!code focus]
      // use the charges api to verify the chargeId // [!code focus]
      const options = { // [!code focus]
        method: 'GET', // [!code focus]
        headers: { // [!code focus]
          'Content-Type': 'application/json', // [!code focus]
          'Accept': 'application/json', // [!code focus]
          'X-CC-Api-Key': 'your_api_key_here' // Replace this with your Coinbase Commerce API Key // [!code focus]
        } // [!code focus]
      }; // [!code focus]
      const response = await fetch(`https://api.commerce.coinbase.com/charges/${chargeId}`); // [!code focus]
  } // [!code focus]
} // [!code focus]

<Checkout onStatus={statusHandler}>
  <CheckoutButton />
</Checkout>
// ---cut-after---
```

<Tip>
  To verify charges, you'll need a Coinbase Commerce [API Key](https://docs.cdp.coinbase.com/commerce-onchain/docs/getting-started).
</Tip>

<Danger>
  **⚠️ Warning**

  You should protect your Coinbase Commerce API Key by verifying charges server-side. This client-side code is only provided as an example.
</Danger>

### Viewing successful checkouts

You can view successful checkouts on the [Coinbase Commerce Merchant Dashboard](https://beta.commerce.coinbase.com/payments).

<Frame>
  <img alt="Viewing successful checkouts" src="https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/commerce-3.png?fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=353c58197435541c5471cb1bc7c04bff" height="364" data-og-width="2526" data-og-height="2460" data-path="images/onchainkit/commerce-3.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/commerce-3.png?w=280&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=cf03ecddacf8b18d850f26b3a7dffaee 280w, https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/commerce-3.png?w=560&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=bcb8afa0d246e947faa93d1b4011cc12 560w, https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/commerce-3.png?w=840&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=40b634d827960cf75e4a761328890703 840w, https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/commerce-3.png?w=1100&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=993bbebc0c26e730754c5a0a8ff0e960 1100w, https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/commerce-3.png?w=1650&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=5af2e5f9c3a03d9e2c01af53363a8a95 1650w, https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/commerce-3.png?w=2500&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=71f0faa43aee0eeb89b6026dfd6039cb 2500w" />
</Frame>

## Customization

### Add name and logo

To customize the name and logo of your application rendered in the popup, set the `name` and `logo` values inside [OnchainKitProvider](/onchainkit/config/onchainkit-provider#usage).

```tsx providers.tsx theme={null}
// @noErrors: 2304 - Cannot find name 'children'
import { base } from 'wagmi/chains';
// ---cut-before---
import { OnchainKitProvider } from '@coinbase/onchainkit';

<OnchainKitProvider
    chain={base}
    config={{
      appearance: {
        name: 'OnchainKit Playground', // [!code ++]
        logo: '/images/onchainkit/favicon/48x48.png?v4-19-24', // [!code ++]
      },
    }}
  >
    {children}
</OnchainKitProvider>
// ---cut-after---
```

<Frame>
  <div style={{ display: 'flex', justifyContent: 'center' }}>
    <img alt="Add name and logo" src="https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/commerce-4.png?fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=7cf181bafae4b9985a9e17ccfa2f1e5f" data-og-width="310" width="310" data-og-height="400" height="400" data-path="images/onchainkit/commerce-4.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/commerce-4.png?w=280&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=f22108cc586f649ea7e2ee73cfc12e26 280w, https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/commerce-4.png?w=560&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=c81953154cd56dd12eea7aa0dd8d44d8 560w, https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/commerce-4.png?w=840&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=38362d0dcd9803af9330b179ea51fdb5 840w, https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/commerce-4.png?w=1100&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=7d835cec75d5a64eb7c3ebf182722d62 1100w, https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/commerce-4.png?w=1650&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=9aafcdb0f12e9468b3f2ca608a12f377 1650w, https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/commerce-4.png?w=2500&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=fcf5cd457c427b01c900a3b31f0458d9 2500w" />
  </div>
</Frame>

### Add Coinbase branding

You can add Coinbase branding to the component by using the `coinbaseBranded` prop on `CheckoutButton`.

```tsx  theme={null}
import { Checkout, CheckoutButton } from '@coinbase/onchainkit/checkout';

export default function PayComponents() {
  return (
// ---cut-before---
<Checkout >
  <CheckoutButton coinbaseBranded/>
</Checkout>
// ---cut-after---
);
}
```

<iframe src="https://684b5e62b1ff46bc5bf83966-aijszlfakk.chromatic.com/iframe.html?args=&id=onchainkit-checkout--branded&viewMode=story&dark=true&hero=true" width="100%" height="auto" />

### Disabling the button

You can disable the button using the `disabled` prop on `CheckoutButton`.

```tsx  theme={null}

import { Checkout, CheckoutButton } from '@coinbase/onchainkit/checkout';

export default function PayComponents() {
  return (
// ---cut-before---
<Checkout >
  <CheckoutButton disabled/>
</Checkout>
// ---cut-after---
);
}
```

<iframe src="https://684b5e62b1ff46bc5bf83966-aijszlfakk.chromatic.com/iframe.html?args=&id=onchainkit-checkout--disabled&viewMode=story&dark=true&hero=true" width="100%" height="auto" />

### Customize button

You can customize the button text using the `text` prop on `CheckoutButton`.

```tsx  theme={null}

import { Checkout, CheckoutButton } from '@coinbase/onchainkit/checkout';

export default function PayComponents() {
  return (
// ---cut-before---
<Checkout >
  <CheckoutButton text='Checkout with USDC'/>
</Checkout>
// ---cut-after---
);
}
```

<iframe src="https://684b5e62b1ff46bc5bf83966-aijszlfakk.chromatic.com/iframe.html?args=&id=onchainkit-checkout--with-custom-text&viewMode=story&dark=true&hero=true" width="100%" height="auto" />

### Override styles

We recommend style customization by setting a custom [OnchainKit theme](/onchainkit//guides/themes#custom-theme). You can also override individual component styles using `className`.

```tsx  theme={null}

import { Checkout, CheckoutButton } from '@coinbase/onchainkit/checkout';

export default function PayComponents() {
  return (
// ---cut-before---
<Checkout >
  <CheckoutButton className='bg-[#EA580C]' />
</Checkout>
// ---cut-after---
);
}
```

<iframe src="https://684b5e62b1ff46bc5bf83966-aijszlfakk.chromatic.com/iframe.html?args=&id=onchainkit-checkout--with-custom-class&viewMode=story&dark=true&hero=true" width="100%" height="auto" />

## Advanced Usage

### Listening to the component lifecycle

You can use our Checkout [`LifecycleStatus`](/onchainkit/checkout/types#lifecyclestatus) and the `onStatus` prop to listen to transaction states.

```tsx  theme={null}
import { Checkout, CheckoutButton } from '@coinbase/onchainkit/checkout';
// ---cut-before---
import type { LifecycleStatus } from '@coinbase/onchainkit/checkout'; // [!code focus]

const statusHandler = (status: LifecycleStatus) => { // [!code focus]
  const { statusName, statusData } = status; // [!code focus]
  switch (statusName) { // [!code focus]
    case 'success': // handle success // [!code focus]
    case 'pending': // handle payment pending // [!code focus]
    case 'error': // handle error // [!code focus]
    default: // [!code focus]
      // handle 'init' state
  } // [!code focus]
} // [!code focus]

<Checkout // [!code focus]
  onStatus={statusHandler} // [!code focus]
>
  <CheckoutButton />
</Checkout>
// ---cut-after---
```

## Example use cases

* **Demand-based pricing:** Allow users to select seats or ticket types for events, and dynamically calculate charges based on availability and demand.
* **Product bundles:** Provide users with the option to create custom product bundles, applying discounts or special pricing based on the selected items.
* **Freelance Services:** Allow clients to specify project details such as hours, deliverables, and deadlines, and generate charges based on these custom inputs.

## Components

The components are designed to work together hierarchically. For each component, ensure the following:

* `<Checkout />` - Sets the `productId` or `chargeHandler` prop.
* `<CheckoutButton />` - Branding and customization of the payment button.
* `<CheckoutStatus />` - The status of the payment.

## Props

* [`LifecycleStatus`](/onchainkit/checkout/types#lifecyclestatus)
* [`CheckoutReact`](/onchainkit/checkout/types#checkoutreact)
* [`CheckoutButtonReact`](/onchainkit/checkout/types#checkoutbuttonreact)
* [`CheckoutStatusReact`](/onchainkit/checkout/types#checkoutstatusreact)


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.base.org/llms.txt
