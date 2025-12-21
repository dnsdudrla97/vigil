# Error Triage

> Learn how to identify and resolve common errors in Solidity.

## Objectives

By the end of this lesson you should be able to:

* Debug common solidity errors including transaction reverted, out of gas, stack overflow, value overflow/underflow, index out of range, etc.

***

## Compiler Errors

Compiler errors are manifold but almost always very easy to debug, since the error message usually tells you what is wrong and how to fix it.

### Type Errors

You will get a compiler error if you try to assign a literal to the wrong type.

```solidity  theme={null}
// Bad code example, do not use
function compilerTypeError() public pure returns (uint) {
    uint myNumber = "One";
    return myNumber;
}
```

```text  theme={null}
from solidity:
TypeError: Type literal_string "One" is not implicitly convertible to expected type uint256.
 --> contracts/ErrorTriage.sol:8:9:
  |
8 |         uint myNumber = "One";
  |         ^^^^^^^^^^^^^^^^^^^^^
```

Fix by correcting the type or value, as appropriate for your needs:

<Accordion title="Reveal code">
  ```solidity  theme={null}
  function compilerTypeErrorFixed() public pure returns (string) {
      string myNumber = "One";
      return myNumber;
  }
  ```
</Accordion>

### Conversion Errors

Conversion errors occur when you attempt to *implicitly* convert one type to another. Solidity only allows this under very narrow circumstances where there is no possibility of ambiguous interpretation of the data.

```solidity  theme={null}
// Bad code example, do not use
function compilerConversionError() public pure returns (uint) {
    int8 first = 1;

    return first;
}
```

```text  theme={null}
from solidity:
TypeError: Return argument type int8 is not implicitly convertible to expected type (type of first return variable) uint256.
  --> contracts/ErrorTriage.sol:15:16:
   |
15 |         return first;
   |                ^^^^^
```

Fix by explicitly casting as necessary:

<Accordion title="Reveal code">
  ```solidity  theme={null}
  function compilerConversionErrorFixed() public pure returns (uint) {
      int8 first = 1;

      return uint(uint8(first));
  }
  ```
</Accordion>

<Tip>
  You'll commonly need to use multiple conversions to bridge from one type to another.
</Tip>

### Operator Errors

You cannot use operators between types as flexibly as you may be used to.

```solidity  theme={null}
// Bad code example, do not use
function compilerOperatorError() public pure returns (uint) {
    int8 first = 1;
    uint256 second = 2;

    uint sum = first + second;

    return sum;
}
```

Operator errors are often paired with a type error.

```text  theme={null}
from solidity:
TypeError: Operator + not compatible with types int8 and uint256.
  --> contracts/ErrorTriage.sol:22:20:
   |
22 |         uint sum = first + second;
   |                    ^^^^^^^^^^^^^^

from solidity:
TypeError: Type int8 is not implicitly convertible to expected type uint256.
  --> contracts/ErrorTriage.sol:22:9:
   |
22 |         uint sum = first + second;
   |         ^^^^^^^^^^^^^^^^^^^^^^^^^
```

Resolve by explicitly converting to the final type:

<Accordion title="Reveal code">
  ```
  function compilerOperatorErrorFixed() public pure returns (uint) {
      int8 first = 1;
      uint256 second = 2;

      uint sum = uint(uint8(first)) + second;

      return sum;
  }
  ```
</Accordion>

### Stack Depth Limit

The [EVM stack] has 1024 slots, but only the top 16 slots are accessible. As a result, you can only have fewer than 16 variables in scope at one time.

<Warning>
  Other items can also use up these slots. You are **not** guaranteed 15 slots, it can be lower.
</Warning>

```solidity  theme={null}
// Bad code example, do not use
function stackDepthLimit() public pure returns (uint) {
        uint first = 1;
        uint second = 2;
        uint third = 3;
        uint fourth = 4;
        uint fifth = 5;
        uint sixth = 6;
        uint seventh = 7;
        uint eighth = 8;
        uint ninth = 9;
        uint tenth = 10;
        uint eleventh = 11;
        uint twelfth = 12;
        uint thirteenth = 13;
        uint fourteenth = 14;
        uint fifteenth = 15;
        uint sixteenth = 16;

        return first +
                second +
                third +
                fourth +
                fifth +
                sixth +
                seventh +
                eighth +
                ninth +
                tenth +
                eleventh +
                twelfth +
                thirteenth +
                fourteenth +
                fifteenth +
                sixteenth;
    }
```

```text  theme={null}
from solidity:
CompilerError: Stack too deep. Try compiling with --via-ir (cli) or the equivalent viaIR: true (standard JSON) while enabling the optimizer. Otherwise, try removing local variables.
  --> contracts/ErrorTriage.sol:92:17:
   |
92 |                 eighth +
   |                 ^^^^^^
```

Resolve this error by breaking up large functions and separating operations into different levels of scope.

<Accordion title="Reveal code">
  ```solidity  theme={null}
  function stackDepthLimitFixed() public pure returns (uint) {
      uint subtotalA;
      {
          uint first = 1;
          uint second = 2;
          uint third = 3;
          uint fourth = 4;
          uint fifth = 5;
          uint sixth = 6;
          uint seventh = 7;
          uint eighth = 8;
          subtotalA = first +
              second +
              third +
              fourth +
              fifth +
              sixth +
              seventh +
              eighth;
      }

      uint subtotalB;
      {
          uint ninth = 9;
          uint tenth = 10;
          uint eleventh = 11;
          uint twelfth = 12;
          uint thirteenth = 13;
          uint fourteenth = 14;
          uint fifteenth = 15;
          uint sixteenth = 16;
          subtotalB = ninth +
              tenth +
              eleventh +
              twelfth +
              thirteenth +
              fourteenth +
              fifteenth +
              sixteenth;
      }

      return subtotalA + subtotalB;
  }
  ```
</Accordion>

***

## Logical Errors

Logical errors occur when your code is syntactically correct, but still results in a data state that is a violation of the rules of the language.

A [panic] occurs when your code tries to do an illegal operation. These return with a very basic error code, which Remix unfortunately hides. However, it makes up for that annoyance by providing a very powerful debugger.

<Warning>
  The Remix VM doesn't behave exactly the same as true onchain operations, so note that these errors will not behave exactly the same if triggered while testing with Hardhat, or called from a front end.
</Warning>

caution

For each of these examples, copy them into Remix to explore with the debugger on your own.

### Array Index Out-of-Bounds

A panic will be triggered if you try to access an array at an invalid index.

```solidity  theme={null}
// Bad code example, do not use
function badGetLastValue() public pure returns (uint) {
    uint[4] memory arr = [uint(1), 2, 3, 4];

    return arr[arr.length];
}
```

Running this function will result in the following error in the console:

```text  theme={null}
call to ErrorTriage.badGetLastValue errored: VM error: revert.

revert
	The transaction has been reverted to the initial state.
Note: The called function should be payable if you send value and the value you send should be less than your current balance.
Debug the transaction to get more information.
```

Click the *Debug* button to open the debugger.

<Frame>
    <img src="https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/debugger.png?fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=b6aaccee3ac36f89d243c0045aa04f18" alt="Debugger" data-og-width="540" width="540" data-og-height="808" height="808" data-path="images/learn/error-triage/debugger.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/debugger.png?w=280&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=9537edfc883e6d5173cdb614c27933aa 280w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/debugger.png?w=560&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=0e7bbe3beed42095d4f305d32bffa354 560w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/debugger.png?w=840&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=4f0c7a586b086267d786164df8cc1096 840w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/debugger.png?w=1100&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=322585901b3ff7d94a2712177da9a208 1100w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/debugger.png?w=1650&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=f0794226c6b2b846ea52132e1d813ac0 1650w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/debugger.png?w=2500&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=5206763771d89429f59668adb29f62fb 2500w" />
</Frame>

The debugger contains panels with information about variables in storage, memory, what's on the stack, and so on. You can also add breakpoints to lines of code to further help with debugging.

One of the most useful features is the link near the top instructing you to *"Click here to jump where the call reverted."*

Click that link and the debugger will jump to the point of failure, **and highlight the code that caused the panic.** Neat!

<Frame>
    <img src="https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/highlight-code.png?fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=6088f5e5a5f4f2802802590b7127304a" alt="Highlighted Code" data-og-width="584" width="584" data-og-height="112" height="112" data-path="images/learn/error-triage/highlight-code.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/highlight-code.png?w=280&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=d86425d9056e390029c1a3edcecf7d05 280w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/highlight-code.png?w=560&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=556106e75e12373f83e21b09fdd77936 560w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/highlight-code.png?w=840&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=5453630b0589fb30cef9344a477d5b9d 840w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/highlight-code.png?w=1100&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=dfb1e8175e82fb4cb219b7389886256f 1100w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/highlight-code.png?w=1650&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=c145831871a7e738869e72298c09cf1c 1650w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/highlight-code.png?w=2500&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=f7c8c37f657d0e21927ffd1a0dc7b8b6 2500w" />
</Frame>

You can find the specific error here, but it's difficult.

Look in the *Memory* panel. The first item at `0x0` has a hash starting with `0x4e487b71`. This code indicates a panic.

The second item, at `0x20` has the error code of `32` hidden in it, which is for array out-of-bounds.

<Frame>
    <img src="https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/array-out-of-bounds.png?fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=b7c837309fb2d180bee5d6516acf86e5" alt="Array out-of-bounds" data-og-width="245" width="245" data-og-height="136" height="136" data-path="images/learn/error-triage/array-out-of-bounds.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/array-out-of-bounds.png?w=280&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=086a4618a6217ff2d698b278fecdf5d4 280w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/array-out-of-bounds.png?w=560&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=98439b4d35146afa22f5774c74ee6f21 560w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/array-out-of-bounds.png?w=840&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=e2bff90e78d181e8de8436520c0d71fb 840w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/array-out-of-bounds.png?w=1100&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=6b7f6405af011410a0d8ca9cbe1fddc7 1100w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/array-out-of-bounds.png?w=1650&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=4ac8de4a7492e3dcc141efb43df5ec67 1650w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/array-out-of-bounds.png?w=2500&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=c4a48055453d5a2b6074f01d2049ee93 2500w" />
</Frame>

It's sometimes better to just review the code first to see if the error is obvious.

```solidity  theme={null}
function badGetLastValueFixed() public pure returns (uint) {
    uint[4] memory arr = [uint(1), 2, 3, 4];

    return arr[arr.length-1];
}
```

### Out of Gas

The default settings for Remix make it difficult to trigger an out of gas error because the VM will often crash first. For this example, go to the *Deploy & Run Transactions* tab and reduce the gas limit to **300000**.

If you write code that can have an ambiguous execution time, it becomes very difficult to accurately estimate gas limits.

In this example, each loop has a 1 in 1000 chance of ending.

<Warning>
  `block.timestamp` can be manipulated. **DO NOT** use this as a source of randomness if any value can be derived from one outcome over another!
</Warning>

```solidity  theme={null}
// Bad code example, do not use
function badRandomLoop() public view returns (uint) {
    uint seed = 0;
    // DO NOT USE THIS METHOD FOR RANDOM NUMBERS!!! IT IS EASILY EXPLOITABLE!!!
    while(uint(keccak256(abi.encodePacked(block.timestamp, seed))) % 1000 != 0) {
        seed++;
        // ...do something
    }

    return seed;
}
```

Run this function a few times. Often, it will work just fine. Other times, an error appears:

```text  theme={null}
call to ErrorTriage.badLoop errored: VM error: out of gas.

out of gas
	The transaction ran out of gas. Please increase the Gas Limit.

Debug the transaction to get more information.
```

The error message here is a bit misleading. You do **not** usually want to fix this by increasing the gas limit. If you're getting a gas error because the transaction didn't estimate for enough gas, it's better to refactor for better predictability.

```solidity  theme={null}
function badRandomLoopFixed() public view returns (uint) {
    // DO NOT USE THIS METHOD FOR RANDOM NUMBERS!!! IT IS EASILY EXPLOITABLE!!!
    uint times = uint(keccak256(abi.encodePacked(block.timestamp))) % 1000;

    for(uint i = 0; i <= times; i++) {
        // ...do something
    }

    return times;
}
```

### Overflow or Underflow

The `uint` type will *panic* in the event of an overflow or underflow.

```solidity  theme={null}
function badSubtraction() public pure returns (uint) {
    uint first = 1;
    uint second = 2;
    return first - second;
}
```

As before, you can see the panic code and panic type in *memory*.

<Frame>
    <img src="https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/underflow.png?fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=7de8751c72590baa76ec31ff5e582511" alt="Underflow" data-og-width="247" width="247" data-og-height="139" height="139" data-path="images/learn/error-triage/underflow.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/underflow.png?w=280&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=95c3726e2e85260eeefeab3f5fd178bb 280w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/underflow.png?w=560&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=af18fa0295fe3e6ea94f0fd398790217 560w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/underflow.png?w=840&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=c1f9ee84569afea8c2e26dec5495c72d 840w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/underflow.png?w=1100&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=b9f1bfca7e77679c16697fb0aff728b9 1100w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/underflow.png?w=1650&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=ac67499a767980eb4528c7be2d2fdedf 1650w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/underflow.png?w=2500&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=35fd3e03467bb45889302b84d0b58634 2500w" />
</Frame>

In this case, the error type is `11`, for overflow/underflow outside of an `unchecked` block.

Fix by changing your code to handle the expected range of values.

<Accordion title="Reveal code">
  ```solidity  theme={null}
  function badSubstractionFixed() public pure returns (int) {
      int first = 1;
      int second = 2;
      return first - second;
  }
  ```
</Accordion>

### Divide by Zero

Divide by zero errors also trigger a panic, with a code of `12`.

```solidity  theme={null}
function badDivision() public pure returns (uint) {
    uint first = 1;
    uint second = 0;
    return first / second;
}
```

<Frame>
    <img src="https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/divide-by-zero.png?fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=9e96abe72e0606228331faa25a59d6a8" alt="Divide by zero" data-og-width="248" width="248" data-og-height="136" height="136" data-path="images/learn/error-triage/divide-by-zero.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/divide-by-zero.png?w=280&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=13d7eef4586f89d8f14c90b70aac50ef 280w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/divide-by-zero.png?w=560&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=7358168049d6ed97164a1f90f073633b 560w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/divide-by-zero.png?w=840&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=af11990782426202efe8961e73c37621 840w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/divide-by-zero.png?w=1100&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=bdd9bdd7524f6d1c8ef3c0f88db9f630 1100w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/divide-by-zero.png?w=1650&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=d177b47c8802fb4c009a7e0e8d513f18 1650w, https://mintcdn.com/base-a060aa97/yhxBW4teesnxVVBa/images/learn/error-triage/divide-by-zero.png?w=2500&fit=max&auto=format&n=yhxBW4teesnxVVBa&q=85&s=e38c4a897f23e1f4a2daa67ec1dbc1be 2500w" />
</Frame>

Don't divide by zero.

***

## Conclusion

In this lesson, you reviewed the causes of and solutions for a number of compiler errors and logical errors that you may encounter.

***

[panic]: https://docs.soliditylang.org/en/v0.8.17/control-structures.html?#panic-via-assert-and-error-via-require

[EVM stack]: https://docs.soliditylang.org/en/v0.8.17/introduction-to-smart-contracts.html#storage-memory-and-the-stack


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.base.org/llms.txt
