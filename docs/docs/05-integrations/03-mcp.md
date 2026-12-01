# Model Context Protocol Server (MCP)

VaultDock comes with a Model Context Protocol server that can allow LLMs (like claude and codex) to interact with your vaultdock data.

## Supported Tools

**Bookmarks**
- Searching bookmarks (`search-bookmarks`)
- Reading a bookmark (`get-bookmark`, `get-bookmark-content`)
- Creating text and URL bookmarks (`create-bookmark`)
- Updating a bookmark (`update-bookmark`)
- Deleting a bookmark (`delete-bookmark`)

**Lists**
- Listing all lists (`get-lists`)
- Retrieving a single list (`get-list`)
- Creating a list (`create-list`)
- Updating a list (`update-list`) — name, icon, description, parentId, query, public; field constraints (length caps, smart-query validation) are inherited from the shared schema
- Deleting a list (`delete-list`) — child lists are NOT deleted with the parent; they keep their parentId pointing at the deleted list
- Adding and removing bookmarks from lists (`add-bookmark-to-list`, `remove-bookmark-from-list`)

**Tags**
- Listing tags with filters / pagination (`get-tags`)
- Retrieving a single tag with usage counts (`get-tag`)
- Renaming a tag (`update-tag`)
- Deleting a tag (`delete-tag`) — bookmarks that had the tag are not deleted
- Listing the bookmarks attached to a tag (`get-tag-bookmarks`)
- Attaching and detaching tags on bookmarks (`attach-tag-to-bookmark`, `detach-tag-from-bookmark`)


## Usage with Claude Desktop

From this repository (the package is not published to npm, so `npx @vaultdock/mcp`
does not resolve — build it once and point the client at the output):

```bash
pnpm --filter @vaultdock/mcp build   # produces apps/mcp/dist/index.js
```

```json
{
  "mcpServers": {
    "vaultdock": {
      "command": "node",
      "args": ["/absolute/path/to/apps/mcp/dist/index.js"],
      "env": {
        "VAULTDOCK_API_ADDR": "https://your-vaultdock-host",
        "VAULTDOCK_API_KEY": "<YOUR_TOKEN>"
      }
    }
  }
}
```

The address must be the bare host — the server appends `/api/v1` itself.
A ready-to-edit template lives in `scripts/mcp/vaultdock-mcp.template.json`.

From Docker:

```json
{
  "mcpServers": {
    "vaultdock": {
      "command": "docker",
      "args": [
        "run",
        "-e",
        "VAULTDOCK_API_ADDR=https://cloud.karakeep.com",
        "-e",
        "VAULTDOCK_API_KEY=<YOUR_TOKEN>",
        "ghcr.io/lzc452/vaultdock-mcp:latest"
      ]
    }
  }
}
```

# Usage with Codex Desktop

1. Get an API Key from your VaultDock settings page.
2. Go to Codex Settings > Integrations > Plugins > Add > Add MCP Server.
3. Use the following configuration, replacing the placeholder with your API key.

![codex](/img/mcp/codex.png)

### Demo

#### Search
![mcp-1](/img/mcp-1.gif)

#### Adding Text Bookmarks
![mcp-2](/img/mcp-2.gif)

#### Adding URL Bookmarks
![mcp-2](/img/mcp-3.gif)
