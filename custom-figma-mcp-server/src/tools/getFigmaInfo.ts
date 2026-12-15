import { z } from "zod";
import { FigmaClient } from "../utils/figmaApi";
import { parseFigmaUrl } from "../utils/urlParser";

export const getFigmaInfoSchema = {
  figmaUrl: z
    .string()
    .url()
    .describe("Full Figma design URL (e.g., https://www.figma.com/design/...)"),
  includeImages: z
    .boolean()
    .optional()
    .describe("Also fetch rendered image of the node/file"),
};

export async function getFigmaInfoHandler(
  figmaClient: FigmaClient,
  {
    figmaUrl,
    includeImages = false,
  }: { figmaUrl: string; includeImages?: boolean },
) {
  try {
    const { fileKey, nodeId, fileName } = parseFigmaUrl(figmaUrl);

    const result: Record<string, any> = {
      parsedInfo: { fileKey, nodeId, fileName },
    };

    // If specific node requested, get that node's details
    if (nodeId) {
      result.nodeData = await figmaClient.getFileNodes(fileKey, [nodeId]);
    } else {
      // Otherwise get the entire file structure
      result.fileData = await figmaClient.getFile(fileKey);
    }

    // Always fetch styles (colors, typography, effects)
    try {
      result.styles = await figmaClient.getFileStyles(fileKey);
    } catch (e) {
      result.styles = { error: "Could not fetch styles" };
    }

    // Fetch components if available
    try {
      result.components = await figmaClient.getComponents(fileKey);
    } catch (e) {
      result.components = { error: "Could not fetch components" };
    }

    // Optionally get rendered image
    if (includeImages && nodeId) {
      try {
        result.image = await figmaClient.getImage(fileKey, [nodeId]);
      } catch (e) {
        result.image = { error: "Could not fetch image" };
      }
    }

    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  } catch (error) {
    return {
      content: [
        {
          type: "text" as const,
          text: `Error processing Figma URL: ${
            error instanceof Error ? error.message : "Unknown error"
          }`,
        },
      ],
      isError: true,
    };
  }
}
