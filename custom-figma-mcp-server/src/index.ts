#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { FigmaClient } from "./utils/figmaApi";
import {
  getColorsSchema,
  getColorsHandler,
  getComponentSpecsSchema,
  getComponentSpecsHandler,
  getFigmaInfoSchema,
  getFigmaInfoHandler,
} from "./tools/index";
import dotenv from "dotenv";
import path from "path";

dotenv.config({ 
  path: path.resolve(__dirname, "../.env") 
});

// Validate environment
const FIGMA_API_KEY = process.env.FIGMA_API_KEY;
if (!FIGMA_API_KEY) {
  console.error("Error: FIGMA_API_KEY environment variable is required");
  process.exit(1);
}

const figmaClient = new FigmaClient(FIGMA_API_KEY);

// Create high-level MCP server
const server = new McpServer({
  name: "custom-figma-mcp-server",
  version: "1.0.0",
});

// Register tools using registerTool (new API)

//N/A
server.registerTool(
  "get_design_colors",
  {
    title: "Get Design Colors",
    description: "Extract all color styles from a Figma file",
    inputSchema: getColorsSchema,
  },
  async (args: any) => getColorsHandler(figmaClient, args),
);

//N/A
server.registerTool(
  "get_component_specs",
  {
    title: "Get Component Specs",
    description: "Get detailed specs for a specific component/node in Figma",
    inputSchema: getComponentSpecsSchema,
  },
  async (args) => getComponentSpecsHandler(figmaClient, args),
);

server.registerTool(
  "get_figma_info_from_url",
  {
    title: "Get All Figma Info From URL",
    description:
      "Parse a full Figma design URL and fetch comprehensive information including file structure, node details, styles, and components",
    inputSchema: getFigmaInfoSchema,
  },
  async (args) => getFigmaInfoHandler(figmaClient, args),
);

// Start the server
async function main() {
  //console.log(FIGMA_API_KEY)
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Custom Figma MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
