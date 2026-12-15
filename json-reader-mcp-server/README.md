I want to build an mcp server in typescript for githubcopilot  that reads a json file and answers queries , that mcp server I want to give inside mcp.json so that my custom agents will access the tools and get required information can you tell me the step by step process

# Building an MCP Server for GitHub Copilot (TypeScript)

Here's a complete step-by-step guide to build an MCP server that reads JSON data and exposes it as tools.

## 1. Project Setup

```bash
mkdir my-mcp-server
cd my-mcp-server
npm init -y
npm install @modelcontextprotocol/sdk zod
npm install -D typescript @types/node tsx
```

**tsconfig.json**
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "Node16",
    "moduleResolution": "Node16",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true
  },
  "include": ["src/**/*"]
}
```

**package.json** — add:
```json
{
  "type": "module",
  "bin": {
    "my-mcp-server": "./dist/index.js"
  },
  "scripts": {
    "build": "tsc",
    "start": "node dist/index.js",
    "dev": "tsx src/index.ts"
  }
}
```

## 2. Prepare Your Data File

**data/knowledge.json**
```json
{
  "items": [
    { "id": 1, "name": "Alpha", "description": "First item", "tags": ["a", "b"] },
    { "id": 2, "name": "Beta", "description": "Second item", "tags": ["c"] }
  ]
}
```

## 3. Write the MCP Server

**src/index.ts**
```typescript
#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Resolve path to your JSON file (adjust as needed)
const DATA_PATH = process.env.DATA_FILE_PATH 
  ?? path.join(__dirname, "../data/knowledge.json");

interface Item {
  id: number;
  name: string;
  description: string;
  tags: string[];
}

interface DataFile {
  items: Item[];
}

function loadData(): DataFile {
  const raw = fs.readFileSync(DATA_PATH, "utf-8");
  return JSON.parse(raw) as DataFile;
}

// Create MCP server
const server = new McpServer({
  name: "json-query-server",
  version: "1.0.0",
});

// Tool 1: Get all items
server.tool(
  "list_items",
  "List all items from the JSON knowledge base",
  {},
  async () => {
    const data = loadData();
    return {
      content: [{ type: "text", text: JSON.stringify(data.items, null, 2) }],
    };
  }
);

// Tool 2: Search by name/description
server.tool(
  "search_items",
  "Search items by keyword in name or description",
  {
    query: z.string().describe("Keyword to search for"),
  },
  async ({ query }) => {
    const data = loadData();
    const lower = query.toLowerCase();
    const results = data.items.filter(
      (item) =>
        item.name.toLowerCase().includes(lower) ||
        item.description.toLowerCase().includes(lower)
    );

    if (results.length === 0) {
      return {
        content: [{ type: "text", text: `No items found matching "${query}"` }],
      };
    }

    return {
      content: [{ type: "text", text: JSON.stringify(results, null, 2) }],
    };
  }
);

// Tool 3: Get item by ID
server.tool(
  "get_item_by_id",
  "Fetch a single item by its ID",
  {
    id: z.number().describe("The numeric ID of the item"),
  },
  async ({ id }) => {
    const data = loadData();
    const item = data.items.find((i) => i.id === id);
    if (!item) {
      return {
        content: [{ type: "text", text: `No item found with id ${id}` }],
      };
    }
    return {
      content: [{ type: "text", text: JSON.stringify(item, null, 2) }],
    };
  }
);

// Tool 4: Filter by tag
server.tool(
  "filter_by_tag",
  "Get items that contain a specific tag",
  {
    tag: z.string().describe("Tag to filter by"),
  },
  async ({ tag }) => {
    const data = loadData();
    const results = data.items.filter((i) => i.tags.includes(tag));
    return {
      content: [{ type: "text", text: JSON.stringify(results, null, 2) }],
    };
  }
);

// Start server via stdio transport
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("MCP JSON Query Server running on stdio");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
```

## 4. Build the Project

```bash
npm run build
```

Test it locally first:
```bash
npm run dev
```

## 5. Register in `mcp.json`

Location depends on tooling (VS Code Copilot, Claude Desktop-style config, or your custom agent runner). Typical format:

```json
{
  "mcpServers": {
    "json-query-server": {
      "command": "node",
      "args": ["/absolute/path/to/my-mcp-server/dist/index.js"],
      "env": {
        "DATA_FILE_PATH": "/absolute/path/to/my-mcp-server/data/knowledge.json"
      }
    }
  }
}
```

> 💡 If using **VS Code + GitHub Copilot Chat (Agent mode)**, this config usually goes in `.vscode/mcp.json` at your workspace root, or in Copilot's settings UI depending on version.

For VS Code specifically:
```json
{
  "servers": {
    "json-query-server": {
      "type": "stdio",
      "command": "node",
      "args": ["${workspaceFolder}/dist/index.js"],
      "env": {
        "DATA_FILE_PATH": "${workspaceFolder}/data/knowledge.json"
      }
    }
  }
}
```

## 6. Verify Tool Discovery

- Reload VS Code / restart your agent host.
- Open Copilot Chat → Agent mode → check **Tools** icon; your server's tools (`list_items`, `search_items`, etc.) should appear.
- Ask the agent something like: *"Search the knowledge base for 'Beta'"* — it should invoke `search_items`.

## 7. (Optional) Make It a Global CLI Package

```bash
npm link
```
Then reference it in `mcp.json` by command name instead of full path:
```json
{
  "command": "my-mcp-server",
  "args": []
}
```

## 8. Add Error Handling & Caching (Recommended)

- Cache `loadData()` result with file-watch invalidation if the JSON is large/static.
- Validate JSON schema with `zod` at load time to catch malformed data early.
- Add a `health_check` tool for debugging connectivity.

---

### Summary Checklist
| Step | Done |
|---|---|
| Init TS project + SDK | ✅ |
| Create JSON data source | ✅ |
| Implement tools (`list`, `search`, `get`, `filter`) | ✅ |
| Build & test locally via stdio | ✅ |
| Register server in `mcp.json` | ✅ |
| Confirm tools visible in agent | ✅ |

Want me to add **resources** (for exposing raw JSON as context) or **prompts** (predefined query templates) to this server as well?


# MCP Server & mcp.json: Same Repo vs Separate Repos

Great question — **both approaches are valid**, and the right choice depends on your use case. Let me break it down.

## Short Answer

| Approach | When to Use |
|---|---|
| **Same repo** (monorepo-style) | Single project, personal use, tight coupling between data & agent config |
| **Separate repos** | Multiple projects/teams reuse the same MCP server, server is a reusable "product" |

**They don't have to be together.** `mcp.json` just points to a `command` + `args` (a path or executable) — it doesn't care *where* that lives, as long as the path resolves correctly or the command is globally available.

---

## Option A: Same Repo (Recommended for Starting Out)

```
my-copilot-project/
├── .vscode/
│   └── mcp.json                 # References local server via relative path
├── mcp-server/
│   ├── src/
│   │   └── index.ts
│   ├── data/
│   │   └── knowledge.json
│   ├── dist/                    # build output (gitignored or committed)
│   ├── package.json
│   └── tsconfig.json
├── src/                         # your actual application code (if any)
├── package.json                 # root package.json (optional, for workspace)
└── README.md
```

**.vscode/mcp.json**
```json
{
  "servers": {
    "json-query-server": {
      "type": "stdio",
      "command": "node",
      "args": ["${workspaceFolder}/mcp-server/dist/index.js"],
      "env": {
        "DATA_FILE_PATH": "${workspaceFolder}/mcp-server/data/knowledge.json"
      }
    }
  }
}
```

✅ **Pros:** Easy to version together, single `npm install`, simple CI/CD, good for solo/small team projects.
❌ **Cons:** Harder to reuse server across multiple unrelated projects.

---

## Option B: Separate Repos (Recommended for Reusable Tooling)

### Repo 1 — `mcp-json-query-server` (standalone, publishable)

```
mcp-json-query-server/
├── src/
│   └── index.ts
├── data/
│   └── knowledge.json          # or load externally via env var
├── dist/
├── package.json                # published to npm OR installed via git
├── tsconfig.json
└── README.md
```

**package.json** (key parts)
```json
{
  "name": "@yourorg/mcp-json-query-server",
  "bin": {
    "mcp-json-query-server": "./dist/index.js"
  },
  "files": ["dist"]
}
```

Publish it:
```bash
npm publish --access public
# or just push to GitHub and install via git URL
```

### Repo 2 — `my-agent-project` (consumer repo)

```
my-agent-project/
├── .vscode/
│   └── mcp.json
├── data/
│   └── knowledge.json           # your actual data, separate from server code
├── src/
│   └── ...                      # your agent / app code
├── package.json
└── README.md
```

**Install the server as a dependency:**
```bash
npm install @yourorg/mcp-json-query-server
# or
npm install github:yourorg/mcp-json-query-server
```

**.vscode/mcp.json**
```json
{
  "servers": {
    "json-query-server": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@yourorg/mcp-json-query-server"],
      "env": {
        "DATA_FILE_PATH": "${workspaceFolder}/data/knowledge.json"
      }
    }
  }
}
```

✅ **Pros:** Server is reusable across many projects/teams, clean separation of concerns, independent versioning (semver), easier to test server in isolation.
❌ **Cons:** Slightly more setup (publishing/versioning), need to manage env vars across repos carefully.

---

## Option C: Hybrid (Best of Both) — Monorepo with Workspaces

If you have **multiple MCP servers** or want modularity without full repo separation:

```
copilot-tools-monorepo/
├── packages/
│   ├── mcp-json-query-server/
│   │   ├── src/index.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   ├── mcp-another-server/
│   │   ├── src/index.ts
│   │   └── package.json
│   └── shared-utils/
│       └── src/index.ts
├── apps/
│   └── my-agent-project/
│       ├── .vscode/
│       │   └── mcp.json
│       └── data/
│           └── knowledge.json
├── package.json                  # root, with "workspaces": ["packages/*", "apps/*"]
├── tsconfig.base.json
└── turbo.json / nx.json          # optional, for build orchestration
```

**Root package.json**
```json
{
  "name": "copilot-tools-monorepo",
  "private": true,
  "workspaces": ["packages/*", "apps/*"]
}
```

**apps/my-agent-project/.vscode/mcp.json**
```json
{
  "servers": {
    "json-query-server": {
      "type": "stdio",
      "command": "node",
      "args": ["${workspaceFolder}/../../packages/mcp-json-query-server/dist/index.js"]
    }
  }
}
```

✅ **Pros:** Shared tooling/lint/build config, still allows independent packages, easy local dev with `npm link`-like workspace resolution.
❌ **Cons:** More complex initial setup (needs Turborepo/Nx/Lerna for scale).

---

## Key Things to Remember Regardless of Structure

1. **`mcp.json` only needs a valid `command` + `args`** — it's agnostic to repo boundaries.
2. **Data file location is flexible** — pass it via `env` (like `DATA_FILE_PATH`) so the *same* server binary can serve different JSON files in different projects.
3. **If publishing to npm**, use `npx -y <package>` in `mcp.json` so you don't even need local install.
4. **If keeping it local/private**, use `github:org/repo` as an npm install source, or just symlink/relative-path it.

---

## My Recommendation For You

Since you're starting out and building a **custom internal tool**:

👉 Start with **Option A (same repo)** — simplest to iterate on.
👉 Once it's stable and you want to reuse it across projects → extract to **Option B (separate repo)** and publish privately (GitHub Packages or private npm registry).

Want me to show you the **private npm/GitHub Packages publishing steps** so you can move from Option A to Option B smoothly later?