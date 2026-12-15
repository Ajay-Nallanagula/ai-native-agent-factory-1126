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
const DATA_PATH =
  process.env.DATA_FILE_PATH ??
  path.resolve(__dirname, "../pdlc_docs/jira_requirement.json");

interface Item {
  key: string;
  type: string | null;
  title: string;
  summary: string;
  acceptanceCriteria:
    | [
        {
          id: string;
          description: string;
        },
      ]
    | null;
  figma_links: string | null;
  assignee: string | null;
  reporter: string | null;
  status: string | null;
  sprint: string | null;
  storyPoints: number | null;
  priority: string | null;
  labels: [string] | null;
  epicLink: string | null;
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
  },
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
        item.title.toLowerCase().includes(lower) ||
        item.summary.toLowerCase().includes(lower),
    );

    if (results.length === 0) {
      return {
        content: [{ type: "text", text: `No items found matching "${query}"` }],
      };
    }

    return {
      content: [{ type: "text", text: JSON.stringify(results, null, 2) }],
    };
  },
);

// Tool 3: Get item by ID
server.tool(
  "get_item_by_key",
  "Fetch a single item by its key",
  {
    key: z.string().describe("The alpha-numeric ID of the item"),
  },
  async ({ key }) => {
    const data = loadData();
    const item = data.items.find((i) => i.key === key);
    if (!item) {
      return {
        content: [{ type: "text", text: `No item found with key ${key}` }],
      };
    }
    return {
      content: [{ type: "text", text: JSON.stringify(item, null, 2) }],
    };
  },
);

// Tool 4: Filter by tag
server.tool(
  "filter_by_label",
  "Get items that contain a specific tag",
  {
    label: z.string().describe("Tag to filter by"),
  },
  async ({ label }) => {
    const data = loadData();
    const results = data.items.filter((i) => i.labels?.includes(label));
    return {
      content: [{ type: "text", text: JSON.stringify(results, null, 2) }],
    };
  },
);

function testFunc() {
  const data = loadData();
  const item = data.items.find((i) => i.key === "PROD-101");
  console.error({ item });
  if (!item) {
    return {
      content: [{ type: "text", text: `No item found with key ${"PROD-101"}` }],
    };
  }
  return {
    content: [{ type: "text", text: JSON.stringify(item, null, 2) }],
  };
}

// Start server via stdio transport
async function main() {
  // console.error("CONTENT INSIDE FILE ARE: >>>>>>>>>>>");
  // testFunc();

  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("MCP JSON Query Server running on stdio");

  console.error(
    "DIR NAME",
    path.resolve(__dirname, "../pdlc_docs/jira_requirement.json"),
  );

  console.error("DATA_PATH", { DATA_PATH: process.env.DATA_FILE_PATH });
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
