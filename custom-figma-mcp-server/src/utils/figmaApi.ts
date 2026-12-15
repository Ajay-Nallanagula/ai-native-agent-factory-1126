const FIGMA_API_BASE = "https://api.figma.com/v1";

export class FigmaClient {
  private token: string;

  constructor(token: string) {
    if (!token) {
      throw new Error("FIGMA_API_KEY is required");
    }
    this.token = token;
  }

  private async request<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${FIGMA_API_BASE}${endpoint}`, {
      headers: {
        "X-Figma-Token": this.token,
      },
    });

    if (!response.ok) {
      throw new Error(
        `Figma API error: ${response.status} ${response.statusText}`,
      );
    }

    return response.json() as Promise<T>;
  }

  async getFile(fileKey: string) {
    return this.request(`/files/${fileKey}`);
  }

  async getFileNodes(fileKey: string, nodeIds: string[]) {
    const ids = nodeIds.join(",");
    return this.request(`/files/${fileKey}/nodes?ids=${ids}`);
  }

  async getFileStyles(fileKey: string) {
    return this.request(`/files/${fileKey}/styles`);
  }

  async getImage(fileKey: string, nodeIds: string[], format: string = "png") {
    const ids = nodeIds.join(",");
    return this.request(`/images/${fileKey}?ids=${ids}&format=${format}`);
  }

  async getComments(fileKey: string) {
    return this.request(`/files/${fileKey}/comments`);
  }

  async getComponents(fileKey: string) {
    return this.request(`/files/${fileKey}/components`);
  }
}
