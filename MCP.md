# Publishing connector (MCP)

`api/mcp.ts` is a remote MCP server. It lets Claude (or any MCP client) create, update, unpublish and delete articles on voiceflow360.com.

Endpoint: `https://www.voiceflow360.com/api/mcp`

## How it works

1. A tool call writes the article to `src/data/publishedArticles.json` as a commit on `main`.
2. Vercel rebuilds the site from that commit.
3. The article is pre-rendered at `/brand-research-studies/<slug>` and added to `sitemap.xml`.

A published article is live one to three minutes after the tool call. Drafts are hidden from every page, but they are stored in the repository, so do not treat them as private.

## Setup

Add these environment variables to the Vercel project (Production), then redeploy:

| Variable | Value |
| --- | --- |
| `MCP_API_KEY` | A long random secret, for example the output of `openssl rand -hex 32` |
| `GITHUB_TOKEN` | A fine-grained GitHub token for this repository only, with **Contents: Read and write** |
| `GITHUB_REPO` | Optional. Defaults to `7thsense90/voiceflow30` |
| `GITHUB_BRANCH` | Optional. Defaults to `main` |

Until `MCP_API_KEY` is set the endpoint answers 503 and does nothing.

## Connect Claude

In Claude, add a custom connector with the endpoint URL above. Choose the API key / request header sign-in method and add the header:

```
Authorization: Bearer <your MCP_API_KEY>
```

## Tools

| Tool | What it does |
| --- | --- |
| `list_articles` | Lists connector articles with status, word count and URL |
| `get_article` | Returns one article in full |
| `save_article` | Creates or updates an article. `status` is `draft` (default) or `published` |
| `unpublish_article` | Sets a published article back to draft |
| `delete_article` | Removes an article |

Publishing rules enforced by the server: at least 600 words, and a `sources` list with at least one URL. Articles written in code (`initialResearchArticles.ts`) are not managed by the connector.

## Rotating the key

Change `MCP_API_KEY` in Vercel, redeploy, and update the header in the Claude connector.
