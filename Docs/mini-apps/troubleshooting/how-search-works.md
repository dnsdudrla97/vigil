# How Search works

> If your Mini App isn't appearing in the Base app, this guide explains how indexing and search work so you can identify and fix the issue.

Indexing is how The Base app adds your Mini App to its catalog, making it discoverable through search and browsing.
Unlike traditional app stores with manual submission, you control when indexing happens. Share your Mini App URL to the social feed, and indexing starts automatically—no review process required.

## How indexing works

Understanding the indexing process helps you diagnose why your Mini App may not be appearing.

<Note>
  Your manifest must be properly configured and validated for indexing to work. See [manifest documentation](/mini-apps/core-concepts/manifest) for required fields and validation.
</Note>

<Steps>
  <Step title="Share your Mini App URL">
    Share your URL to the feed.
  </Step>

  <Step title="The Base app validates your manifest">
    The Base app fetches and validates your manifest file.

    <Warning>
      Invalid or unreachable manifests will fail indexing.
    </Warning>
  </Step>

  <Step title="Your app enters the directory">
    Your Mini App is recorded and becomes searchable within 10 minutes.
  </Step>
</Steps>

## How search works

The Base App's search queries your Mini App's `name` field from the catalog. Both exact and partial matches appear in results. Search displays your Mini App based on information you provided in your manifest.

<Frame caption="Search results in The Base app">
  <img src="https://mintcdn.com/base-a060aa97/gS084HRa38b8UMsN/images/minikit/search.jpg?fit=max&auto=format&n=gS084HRa38b8UMsN&q=85&s=f87a4b9a69d19a5a8a88c55b3d287e80" alt="search bar in the Base app" className="h-18 w-auto" data-og-width="1206" width="1206" data-og-height="571" height="571" data-path="images/minikit/search.jpg" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/gS084HRa38b8UMsN/images/minikit/search.jpg?w=280&fit=max&auto=format&n=gS084HRa38b8UMsN&q=85&s=6a6e561a1d0cdb58e91ee79f5b5e1167 280w, https://mintcdn.com/base-a060aa97/gS084HRa38b8UMsN/images/minikit/search.jpg?w=560&fit=max&auto=format&n=gS084HRa38b8UMsN&q=85&s=d5c1d8c6a5444af1f55a4a062fcc1aa5 560w, https://mintcdn.com/base-a060aa97/gS084HRa38b8UMsN/images/minikit/search.jpg?w=840&fit=max&auto=format&n=gS084HRa38b8UMsN&q=85&s=86cac0abacc3ea32023b5d12fed04484 840w, https://mintcdn.com/base-a060aa97/gS084HRa38b8UMsN/images/minikit/search.jpg?w=1100&fit=max&auto=format&n=gS084HRa38b8UMsN&q=85&s=792ec771b9044e23c66631526c23fd07 1100w, https://mintcdn.com/base-a060aa97/gS084HRa38b8UMsN/images/minikit/search.jpg?w=1650&fit=max&auto=format&n=gS084HRa38b8UMsN&q=85&s=3e6909bfc6f745172bcb90193251f807 1650w, https://mintcdn.com/base-a060aa97/gS084HRa38b8UMsN/images/minikit/search.jpg?w=2500&fit=max&auto=format&n=gS084HRa38b8UMsN&q=85&s=4c60a4aef5635b57b5129da7a38f2d84 2500w" />
</Frame>

<Note>
  When making changes to your manifest, you will need to share your URL to reindex.
</Note>

## Discovery surfaces

### Category browsing

Your app appears in the category specified by `primaryCategory` in your manifest. Users browse categories to discover apps by interest.

<Frame caption="App Categories">
  <img src="https://mintcdn.com/base-a060aa97/gS084HRa38b8UMsN/images/minikit/categories.jpg?fit=max&auto=format&n=gS084HRa38b8UMsN&q=85&s=fb4561c63e1a1e54d6c39a0496a700c2" alt="app categories" className="h-18 w-auto" data-og-width="1206" width="1206" data-og-height="1271" height="1271" data-path="images/minikit/categories.jpg" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/gS084HRa38b8UMsN/images/minikit/categories.jpg?w=280&fit=max&auto=format&n=gS084HRa38b8UMsN&q=85&s=78df101f5a51eed698737ef20f706adb 280w, https://mintcdn.com/base-a060aa97/gS084HRa38b8UMsN/images/minikit/categories.jpg?w=560&fit=max&auto=format&n=gS084HRa38b8UMsN&q=85&s=e2a89e5c92632da2c5fe0378c2d3aab6 560w, https://mintcdn.com/base-a060aa97/gS084HRa38b8UMsN/images/minikit/categories.jpg?w=840&fit=max&auto=format&n=gS084HRa38b8UMsN&q=85&s=abc18eb42055463b2ac90552cd58b6db 840w, https://mintcdn.com/base-a060aa97/gS084HRa38b8UMsN/images/minikit/categories.jpg?w=1100&fit=max&auto=format&n=gS084HRa38b8UMsN&q=85&s=f9d3684cd503216f52efe5d2a7816558 1100w, https://mintcdn.com/base-a060aa97/gS084HRa38b8UMsN/images/minikit/categories.jpg?w=1650&fit=max&auto=format&n=gS084HRa38b8UMsN&q=85&s=38b56e908cd1973bf63258078296371a 1650w, https://mintcdn.com/base-a060aa97/gS084HRa38b8UMsN/images/minikit/categories.jpg?w=2500&fit=max&auto=format&n=gS084HRa38b8UMsN&q=85&s=af8be383a38034eb282b0ec3bca401fe 2500w" />
</Frame>

<Note>
  **Category rankings**: Rankings use 7-day engagement metrics such as shares.
</Note>

### Saved apps

When users save your Mini App, it appears in their personal saved options for quick access. Prompt users to save at key moments.

<Frame caption="Saved Apps">
  <img src="https://mintcdn.com/base-a060aa97/gS084HRa38b8UMsN/images/minikit/my-apps.jpg?fit=max&auto=format&n=gS084HRa38b8UMsN&q=85&s=3349b96c18831bf64a800dab88810e3a" alt="saved apps" className="h-18 w-auto" data-og-width="1206" width="1206" data-og-height="631" height="631" data-path="images/minikit/my-apps.jpg" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/gS084HRa38b8UMsN/images/minikit/my-apps.jpg?w=280&fit=max&auto=format&n=gS084HRa38b8UMsN&q=85&s=ab01575896d9db82547f33c7f3b20e44 280w, https://mintcdn.com/base-a060aa97/gS084HRa38b8UMsN/images/minikit/my-apps.jpg?w=560&fit=max&auto=format&n=gS084HRa38b8UMsN&q=85&s=c61996d4e0558b326628e7b5a060ade9 560w, https://mintcdn.com/base-a060aa97/gS084HRa38b8UMsN/images/minikit/my-apps.jpg?w=840&fit=max&auto=format&n=gS084HRa38b8UMsN&q=85&s=00b30687170f2830e9b64bf7708505b8 840w, https://mintcdn.com/base-a060aa97/gS084HRa38b8UMsN/images/minikit/my-apps.jpg?w=1100&fit=max&auto=format&n=gS084HRa38b8UMsN&q=85&s=8185388a2e7d977b9dfab749348451a8 1100w, https://mintcdn.com/base-a060aa97/gS084HRa38b8UMsN/images/minikit/my-apps.jpg?w=1650&fit=max&auto=format&n=gS084HRa38b8UMsN&q=85&s=6692c5d862830070d86a6e34630c6e22 1650w, https://mintcdn.com/base-a060aa97/gS084HRa38b8UMsN/images/minikit/my-apps.jpg?w=2500&fit=max&auto=format&n=gS084HRa38b8UMsN&q=85&s=0728cf471741dfb7e98250d5ef64a7cf 2500w" />
</Frame>

### Direct messages

When users share your Mini App URL in a direct message, it displays as an interactive embed. Recipients can preview and open your app directly from the conversation, with `context.location` set to `messaging` so you can customize the experience for shared discovery.

## Related

<CardGroup cols={2}>
  <Card title="Manifest Configuration" href="/mini-apps/core-concepts/manifest">
    Configure name and metadata for indexing.
  </Card>

  <Card title="Embeds & Previews" href="/mini-apps/core-concepts/embeds-and-previews">
    Add required embed metadata.
  </Card>

  <Card title="Troubleshooting" href="/mini-apps/troubleshooting/common-issues">
    Complete debugging guide.
  </Card>
</CardGroup>


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.base.org/llms.txt
