import { z } from "zod";
import { FigmaClient } from "../utils/figmaApi.js";

export const getComponentSpecsSchema = {
  fileKey: z.string().describe("Figma file key"),
  nodeId: z.string().describe("Node ID of the specific component"),
};

export async function getComponentSpecsHandler(
  figmaClient: FigmaClient,
  { fileKey, nodeId }: { fileKey: string; nodeId: string }
) {
  const data = await figmaClient.getFileNodes(fileKey, [nodeId]);
  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}