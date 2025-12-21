# The New Keyword

> Learn to create a contract that creates other contracts.

You've seen the `new` keyword and used it to instantiate `memory` arrays with a size based on a variable. You can also use it to write a contract that [creates other contracts].

***

## Objectives

By the end of this lesson you should be able to:

* Write a contract that creates a new contract with the new keyword

***

## Creating a Simple Contract Factory

A contract factory is a contract that creates other contracts. To start, let's create and interact with a very simple one. Create a new project in Remix and add a file called `ContractFactory.sol`.

### Adding the Template

Imagine you want to create a contract that can store its owner's name and complement it upon request. You can create this contract fairly easily.

<Accordion title="Reveal code">
  ```solidity  theme={null}
  contract Complimenter {
      string public name;

      constructor(string memory _name) {
          name = _name;
      }

      function compliment() public view returns(string memory) {
          return string.concat("You look great today, ", name);
      }
  }
  ```
</Accordion>

Deploy and test.

### Creating a Factory

The `Complimenter` contract is a huge success! People love how it makes them feel and you've got customers banging on the doors and windows. Awesome!

The only problem is that it takes time and effort to manually deploy a new version of the contract for each customer. Luckily, there's a way to write a contract that will act as a self-service portal for your customers.

Start by adding a contract called `ComplimenterFactory`. The Remix interface makes things easier if you leave the factory in the same file as `Complimenter`.

Add a function called `CreateComplimenter` that is public, accepts a `string` called `_name`, and returns an `address`.

Creating a new contract is simple: `new Complimenter(_name)`

You can also save the return from that instantiation into a variable. This reference can be used to call public functions in the deployed contract, and can be cast to an address. We can use it to get an easy reference to find the copies made by the factory. The end result should look similar to:

<Accordion title="Reveal code">
  ```solidity  theme={null}
  contract ComplimenterFactory {
      function CreateComplimenter(string memory _name) public returns (address) {
          Complimenter newContract = new Complimenter(_name);
          return address(newContract);
      }
  }
  ```
</Accordion>

### Testing

Clear the environment if you haven't already, then start by deploying `ComplimenterFactory`. You've been working hard and deserve nice things, so call `CreateComplimenter` with your name.

In the terminal, the *decoded output* will be the address of the new contract.

```text  theme={null}
{
	"0": "address: 0x9e0BC6DB02E5aF99b8868f0b732eb45c956B92dD"
}
```

Copy **only** the address.

Switch the *CONTRACT* to be deployed to `Complimenter`, then paste the address you copied in the field next to the *At Address* button which is below the *Deploy* button.

<Frame>
    <img src="https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/new-keyword/at-address.png?fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=79e307ad602ee5a7a880e0916c4d7279" alt="At address button" data-og-width="317" width="317" data-og-height="221" height="221" data-path="images/learn/new-keyword/at-address.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/new-keyword/at-address.png?w=280&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=d77cee7b9ee76c38e5404fdb97a87a0d 280w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/new-keyword/at-address.png?w=560&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=8e18efe19513e34a7fe9a0d373c3ddb3 560w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/new-keyword/at-address.png?w=840&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=5159cd612f29a47f08a3894d86678223 840w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/new-keyword/at-address.png?w=1100&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=ef2c72d068016cbe9844a8d6a6b18224 1100w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/new-keyword/at-address.png?w=1650&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=ce371e186c999ec8f3e13bfba81d9bf3 1650w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/new-keyword/at-address.png?w=2500&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=42f8bfb8f1c8f8c5b122063f11ca618a 2500w" />
</Frame>

Click *At Address* and the instance of `Complimenter` should appear below `ComplimenterFactory`. Test to confirm it works, then try deploying more instances with the factory.

<Frame>
    <img src="https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/new-keyword/deployed.png?fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=9007d65636fc5db1488f754f435e5f2d" alt="Deployed" data-og-width="312" width="312" data-og-height="477" height="477" data-path="images/learn/new-keyword/deployed.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/new-keyword/deployed.png?w=280&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=4520d26fdfa7a80100f907ec855d4406 280w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/new-keyword/deployed.png?w=560&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=54c9ea0a5a2c992fdff2569f392c9639 560w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/new-keyword/deployed.png?w=840&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=fcbb1741869094cf82d9ef0ea204048f 840w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/new-keyword/deployed.png?w=1100&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=0bef717f7b1395337574a36301a51eb0 1100w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/new-keyword/deployed.png?w=1650&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=dd19b365843a8042ad5ad9a4cf9174d0 1650w, https://mintcdn.com/base-a060aa97/k9pKKTg94E4v41FV/images/learn/new-keyword/deployed.png?w=2500&fit=max&auto=format&n=k9pKKTg94E4v41FV&q=85&s=44d3f835026d9b6a9cc629df73db29a2 2500w" />
</Frame>

<Tip>
  If the deployed contract appears, but is instead a broken copy of the factory, it's because you didn't change the contract in the *CONTRACT* dropdown above the deploy button.

  Remix is trying to interact with `Complimenter` using the *ABI* from the factory contract, which won't work.
</Tip>

***

## Conclusion

In this lesson, you learned how to deploy contracts from another contract by using the `new` keyword. You also learned that you look great today!

***

[creates other contracts]: https://docs.soliditylang.org/en/v0.8.17/control-structures.html?#creating-contracts-via-new


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.base.org/llms.txt
