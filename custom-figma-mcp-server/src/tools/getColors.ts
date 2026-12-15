import { z } from "zod";
import { FigmaClient } from "../utils/figmaApi.js";

export const getColorsSchema = {
  fileKey: z.string().describe("Figma file key (found in the URL)"),
};

export async function getColorsHandler(
  figmaClient: FigmaClient,
  { fileKey }: { fileKey: string }
) {
  const data = await figmaClient.getFileStyles(fileKey);
  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}