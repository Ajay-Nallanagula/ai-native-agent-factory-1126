export interface FigmaUrlInfo {
  fileKey: string;
  nodeId?: string;
  fileName?: string;
}

//Example: https://www.figma.com/design/zac0kH0LrNkVEoDUbyROcG/Products-Catalog?node-id=0-1&p=f&t=o7g1iP2nj66W9UtX-0
export function parseFigmaUrl(url: string): FigmaUrlInfo {
  const urlObj = new URL(url);
  
  // Path looks like: /design/zac0kH0LrNkVEoDUbyROcG/Products-Catalog
  // or /file/zac0kH0LrNkVEoDUbyROcG/Products-Catalog
  const pathParts = urlObj.pathname.split("/").filter(Boolean);
  
  const typeIndex = pathParts.findIndex(
    (p) => p === "design" || p === "file"
  );
  
  if (typeIndex === -1 || !pathParts[typeIndex + 1]) {
    throw new Error("Invalid Figma URL: Could not extract file key");
  }
  
  const fileKey = pathParts[typeIndex + 1];
  const fileName = pathParts[typeIndex + 2];
  
  // Extract node-id and convert hyphen to colon format
  const nodeIdParam = urlObj.searchParams.get("node-id");
  const nodeId = nodeIdParam ? nodeIdParam.replace("-", ":") : undefined;
  
  return { fileKey, nodeId, fileName };
}