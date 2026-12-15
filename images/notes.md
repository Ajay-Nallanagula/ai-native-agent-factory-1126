1) attach jira /confluence to requirement phase. create a new requirement in jira and link it to the requirement phase.
2) fetch user story from jira using the command: dummy jira , mcp fetch userstory 1234
3) Build a new requirement in the requirement phase using the fetched user story details.
4) Review the requirement for completeness and accuracy.

Material UI MCP: https://mui.com/material-ui/getting-started/mcp/

https://kumarnajay9.atlassian.net/jira/software/projects/SCRUM/boards/1?filter=&groupBy=none
-  https://kumarnajay9.atlassian.net/browse/SCRUM-5


Design Architect phase:
1) Build a new design architecture in the design architect phase using the requirement details.
3) Give either Material UI or Ant Design as the design architecture framework.
4) Review the design architecture for completeness and accuracy.


 dummy jira , mcp  fetch userstory 1234 


 Figma to code : https://www.youtube.com/watch?v=WwPEcvkK7po


 tools:
  [
    "agent",
    "json-reader-mcp-server/get_item_by_key",
    "json-reader-mcp-server/list_items",
    "json-reader-mcp-server/search_items",
    "json-reader-mcp-server/filter_by_label",
    "figma/get_figma_data",
    "figma/*",
  ]

   "figmaExtraction": {
    "sourceLinks": ["string"],
    "fileKey": "string | null",
    "nodesQueried": ["string"],
    "framesFound": ["string"],
    "stylesExtracted": {
      "colors": ["string"],
      "typography": ["string"],
      "spacing": ["string"]
    },