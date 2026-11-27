# VaultDock SDK

This package contains the official typescript SDK for the vaultdock API.

## Installation

```
npm install @vaultdock/sdk
```

## Usage

```typescript
import { createVaultDockClient } from "@vaultdock/sdk";

// Create a client
const apiKey = "my-super-secret-key";
const addr = `https://vaultdock.mydomain.com`;
const client = createVaultDockClient({
  baseUrl: `${addr}/api/v1/`,
  headers: {
    "Content-Type": "application/json",
    authorization: `Bearer ${apiKey}`,
  },
});

// Create a bookmark
const {
  data: createdBookmark,
  response: createResponse,
  error: createError,
} = await client.POST("/bookmarks", {
  body: {
    type: "text",
    title: "Search Test 1",
    text: "This is a test bookmark for search",
  },
});

console.log(createResponse.status, createdBookmark, createError);

// Search for bookmarks
const {
  data: searchResults,
  response: searchResponse,
  error: searchError,
} = await client.GET("/bookmarks/search", {
  params: {
    query: {
      q: "test bookmark",
    },
  },
});
console.log(searchResponse.status, searchResults, searchError);
```

## Docs

API docs can be found [here](https://docs.karakeep.com/api/karakeep-api).

## Versioning

- This package follows the minor version of the vaultdock server. So new APIs introduced in VaultDock version `0.21.0` will be available in this package starting from version `0.21.0`.
- VaultDock strives to maintain backward compatibility in its APIs, so older versions of this package should continue working with newer vaultdock server versions.
