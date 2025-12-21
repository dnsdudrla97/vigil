# useMorphoVault

The `useMorphoVault` hook fetches and returns comprehensive data about a Morpho vault, including APYs, balances, and rewards.

## Usage

```tsx  theme={null}
import { useMorphoVault } from '@coinbase/onchainkit/earn';

const {
  balance,
  totalApy,
  rewards,
  deposits,
  liquidity,
  // ... other values
} = useMorphoVault({
  vaultAddress: '0x...',
  recipientAddress: '0x...',
});
```

## Returns

[`UseMorphoVaultReturnType`](/onchainkit/earn/types#usemorphovaultreturntype)

## Parameters

[`UseMorphoVaultParams`](/onchainkit/earn/types#usemorphovaultparams)


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.base.org/llms.txt
