/**
 * Voice Flow 360 publishing connector (MCP server).
 *
 * A remote MCP server that lets an MCP client such as Claude list, create,
 * update, unpublish and delete the site's articles. It runs as a Vercel
 * serverless function at /api/mcp and speaks the MCP Streamable HTTP
 * transport in its simplest form: one JSON-RPC message per POST, one JSON
 * response, no sessions and no server-sent events.
 *
 * Articles are stored in src/data/publishedArticles.json in the GitHub
 * repository. Every write is a commit, and the hosting platform rebuilds the
 * site from that commit, so a published article is pre-rendered as real HTML
 * and added to the sitemap like the built-in ones. Expect a new article to be
 * live one to three minutes after the tool call returns.
 *
 * Required environment variables (set them in the hosting dashboard):
 *   MCP_API_KEY    Long random secret. Clients send it as "Authorization: Bearer <key>".
 *   GITHUB_TOKEN   Fine-grained GitHub token with "Contents: read and write" on the repo.
 * Optional:
 *   GITHUB_REPO    "owner/name". Defaults to 7thsense90/voiceflow30.
 *   GITHUB_BRANCH  Branch the site deploys from. Defaults to main.
 *   GITHUB_API_URL GitHub API base URL. Defaults to https://api.github.com.
 *
 * This file is self-contained on purpose: it imports nothing from src/ so the
 * function bundle stays small and independent of the web app build.
 */

import { timingSafeEqual } from 'node:crypto';

const SITE_URL = 'https://voiceflow360.com';
const ARTICLES_PATH = 'src/data/publishedArticles.json';
const ARTICLE_URL_PREFIX = '/brand-research-studies/';
const SERVER_INFO = { name: 'voiceflow360-publisher', title: 'Voice Flow 360 Publisher', version: '1.0.0' };
const SUPPORTED_PROTOCOL_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
// A published article shorter than this is refused: thin pages are what got the site rejected by AdSense.
const MIN_PUBLISHED_WORDS = 600;

type ArticleStatus = 'draft' | 'published';

interface StoredArticle {
  id: string;
  title: string;
  slug: string;
  brand_name: string;
  category: string;
  cover_image_url: string;
  excerpt: string;
  body: string;
  sources_note: string;
  status: ArticleStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  valid_responses_count: 0;
  study_type_classification: 'independent';
  reviewer_name: string;
}

class ToolError extends Error {}

// ---------------------------------------------------------------------------
// GitHub storage
// ---------------------------------------------------------------------------

function githubConfig() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new ToolError('The server is missing GITHUB_TOKEN, so it cannot read or save articles.');
  return {
    token,
    repo: process.env.GITHUB_REPO || '7thsense90/voiceflow30',
    branch: process.env.GITHUB_BRANCH || 'main',
  };
}

async function githubRequest(method: string, body?: unknown): Promise<Response> {
  const { token, repo, branch } = githubConfig();
  const query = method === 'GET' ? `?ref=${encodeURIComponent(branch)}` : '';
  const apiBase = (process.env.GITHUB_API_URL || 'https://api.github.com').replace(/\/+$/, '');
  return fetch(`${apiBase}/repos/${repo}/contents/${ARTICLES_PATH}${query}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': SERVER_INFO.name,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
}

async function loadArticles(): Promise<{ articles: StoredArticle[]; sha: string | undefined }> {
  const response = await githubRequest('GET');
  if (response.status === 404) return { articles: [], sha: undefined };
  if (!response.ok) {
    throw new ToolError(`GitHub refused to read the articles file (HTTP ${response.status}). Check GITHUB_TOKEN and GITHUB_REPO.`);
  }
  const file = (await response.json()) as { content: string; sha: string };
  const text = Buffer.from(file.content, 'base64').toString('utf-8');
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new ToolError(`${ARTICLES_PATH} in the repository is not valid JSON. Fix the file before publishing.`);
  }
  if (!Array.isArray(parsed)) throw new ToolError(`${ARTICLES_PATH} must contain a JSON array.`);
  return { articles: parsed as StoredArticle[], sha: file.sha };
}

/**
 * Applies `change` to the current article list and commits the result.
 * If someone else committed in between (HTTP 409), it reloads and tries once more.
 */
async function updateArticles<T>(
  commitMessage: string,
  change: (articles: StoredArticle[]) => { articles: StoredArticle[]; result: T }
): Promise<T> {
  const { branch } = githubConfig();
  for (let attempt = 0; attempt < 2; attempt++) {
    const { articles, sha } = await loadArticles();
    const { articles: next, result } = change(articles);
    const response = await githubRequest('PUT', {
      message: commitMessage,
      content: Buffer.from(`${JSON.stringify(next, null, 2)}\n`, 'utf-8').toString('base64'),
      branch,
      ...(sha ? { sha } : {}),
    });
    if (response.ok) return result;
    if (response.status !== 409 || attempt === 1) {
      throw new ToolError(`GitHub refused to save the change (HTTP ${response.status}). Nothing was published.`);
    }
  }
  throw new ToolError('Could not save the change.');
}

// ---------------------------------------------------------------------------
// Article helpers
// ---------------------------------------------------------------------------

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 80)
    .replace(/-$/, '');
}

function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

function requireString(args: Record<string, unknown>, key: string, maxLength: number): string {
  const value = args[key];
  if (typeof value !== 'string' || !value.trim()) throw new ToolError(`"${key}" is required and must be text.`);
  if (value.length > maxLength) throw new ToolError(`"${key}" is too long (maximum ${maxLength} characters).`);
  return value.trim();
}

function optionalString(args: Record<string, unknown>, key: string, maxLength: number): string | undefined {
  const value = args[key];
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value !== 'string') throw new ToolError(`"${key}" must be text.`);
  if (value.length > maxLength) throw new ToolError(`"${key}" is too long (maximum ${maxLength} characters).`);
  return value.trim();
}

function articleUrl(slug: string): string {
  return `${SITE_URL}${ARTICLE_URL_PREFIX}${slug}`;
}

function summarize(article: StoredArticle) {
  return {
    slug: article.slug,
    title: article.title,
    category: article.category,
    status: article.status,
    words: countWords(article.body),
    updated_at: article.updated_at,
    url: article.status === 'published' ? articleUrl(article.slug) : null,
  };
}

function findBySlug(articles: StoredArticle[], slug: string): StoredArticle {
  const article = articles.find((a) => a.slug === slug);
  if (!article) {
    throw new ToolError(`No article with slug "${slug}". Use list_articles to see the slugs this connector manages.`);
  }
  return article;
}

/** Phrases that claim survey data. The connector publishes editorial articles only, so it reports them back. */
function surveyClaimWarnings(body: string): string[] {
  const matches = body.match(/\b(CSAT|NPS|net promoter score|respondents|our survey|we surveyed|survey panel)\b/gi) || [];
  const unique = Array.from(new Set(matches.map((m) => m.toLowerCase())));
  return unique.length
    ? [`The body mentions ${unique.join(', ')}. Only keep survey claims that come from a real, cited survey.`]
    : [];
}

// ---------------------------------------------------------------------------
// Tools
// ---------------------------------------------------------------------------

const TOOLS = [
  {
    name: 'list_articles',
    title: 'List articles',
    description:
      'Lists the articles this connector manages on voiceflow360.com, with slug, title, category, status, word count and live URL. Articles built into the site code are not listed and cannot be changed here.',
    inputSchema: {
      type: 'object',
      properties: {
        status: { type: 'string', enum: ['draft', 'published'], description: 'Only return articles with this status.' },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: 'get_article',
    title: 'Get article',
    description: 'Returns one article in full, including its Markdown body and sources, by slug.',
    inputSchema: {
      type: 'object',
      properties: { slug: { type: 'string', description: 'The article slug, as shown by list_articles.' } },
      required: ['slug'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: 'save_article',
    title: 'Create or update article',
    description:
      `Creates an article, or replaces the article that already has the same slug. With status "published" the article goes live on the public site at ${SITE_URL}${ARTICLE_URL_PREFIX}<slug> after the site rebuilds (one to three minutes) and is added to the sitemap. With status "draft" it is saved but not shown. Publishing needs at least ${MIN_PUBLISHED_WORDS} words and a sources list. Write original editorial content and cite public sources; do not include invented survey numbers.`,
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'Headline, up to 110 characters.' },
        slug: {
          type: 'string',
          description: 'URL slug in lowercase-with-hyphens. Leave out to derive it from the title. Reuse an existing slug to update that article.',
        },
        excerpt: { type: 'string', description: 'One or two sentence summary, 80 to 300 characters. Used as the meta description.' },
        body: {
          type: 'string',
          description: 'The article in Markdown. Use ## and ### headings, lists and tables. Do not repeat the title as a heading.',
        },
        sources: {
          type: 'string',
          description: 'The public sources the article is based on, one per line, each with a name and a URL.',
        },
        category: {
          type: 'string',
          description: 'Short section label shown on the article, for example "Blog", "Product Analysis", "Gaming", "Hardware" or "Research Study".',
        },
        brand_name: { type: 'string', description: 'The brand or product the article is about, if any.' },
        cover_image_url: {
          type: 'string',
          description: 'https URL of a cover image the site may use. Leave out for no cover image.',
        },
        status: { type: 'string', enum: ['draft', 'published'], description: 'Defaults to "draft".' },
      },
      required: ['title', 'excerpt', 'body', 'category'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true },
  },
  {
    name: 'unpublish_article',
    title: 'Unpublish article',
    description: 'Takes a published article off the public site by setting it back to draft. The content is kept.',
    inputSchema: {
      type: 'object',
      properties: { slug: { type: 'string', description: 'The article slug.' } },
      required: ['slug'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true },
  },
  {
    name: 'delete_article',
    title: 'Delete article',
    description:
      'Permanently removes an article from the connector’s list and from the public site. The old version stays in the repository history only.',
    inputSchema: {
      type: 'object',
      properties: { slug: { type: 'string', description: 'The article slug.' } },
      required: ['slug'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true },
  },
];

async function callTool(name: string, args: Record<string, unknown>): Promise<unknown> {
  switch (name) {
    case 'list_articles': {
      const status = optionalString(args, 'status', 20);
      const { articles } = await loadArticles();
      const filtered = status ? articles.filter((a) => a.status === status) : articles;
      return { count: filtered.length, articles: filtered.map(summarize) };
    }

    case 'get_article': {
      const { articles } = await loadArticles();
      const article = findBySlug(articles, requireString(args, 'slug', 100));
      return { ...summarize(article), excerpt: article.excerpt, brand_name: article.brand_name, sources: article.sources_note, cover_image_url: article.cover_image_url, body: article.body };
    }

    case 'save_article': {
      const title = requireString(args, 'title', 110);
      const excerpt = requireString(args, 'excerpt', 300);
      const body = requireString(args, 'body', 60000);
      const category = requireString(args, 'category', 40);
      const sources = optionalString(args, 'sources', 4000) || '';
      const brandName = optionalString(args, 'brand_name', 80) || '';
      const coverImageUrl = optionalString(args, 'cover_image_url', 500) || '';
      const status = (optionalString(args, 'status', 20) || 'draft') as ArticleStatus;
      const slug = slugify(optionalString(args, 'slug', 100) || title);

      if (status !== 'draft' && status !== 'published') throw new ToolError('"status" must be "draft" or "published".');
      if (!slug) throw new ToolError('Could not build a URL slug from the title. Pass "slug" explicitly.');
      if (excerpt.length < 80) throw new ToolError('"excerpt" is too short. Write 80 to 300 characters.');
      if (coverImageUrl && !/^https:\/\//i.test(coverImageUrl)) throw new ToolError('"cover_image_url" must start with https://.');

      const words = countWords(body);
      if (status === 'published') {
        if (words < MIN_PUBLISHED_WORDS) {
          throw new ToolError(`The body has ${words} words. Publishing needs at least ${MIN_PUBLISHED_WORDS}. Save it as a draft or make it longer.`);
        }
        if (!/https?:\/\//i.test(sources)) {
          throw new ToolError('Publishing needs "sources" with at least one URL, so readers can check the article.');
        }
      }

      const now = new Date().toISOString();
      const saved = await updateArticles(`content: ${status === 'published' ? 'publish' : 'save draft'} "${title}"`, (articles) => {
        const existing = articles.find((a) => a.slug === slug);
        const article: StoredArticle = {
          id: existing?.id || `pub_${slug.replace(/-/g, '_')}`,
          title,
          slug,
          brand_name: brandName,
          category,
          cover_image_url: coverImageUrl,
          excerpt,
          body,
          sources_note: sources,
          status,
          published_at: status === 'published' ? existing?.published_at || now : existing?.published_at || null,
          created_at: existing?.created_at || now,
          updated_at: now,
          valid_responses_count: 0,
          study_type_classification: 'independent',
          reviewer_name: 'Voice Flow 360 Editorial Team',
        };
        const next = existing ? articles.map((a) => (a.slug === slug ? article : a)) : [...articles, article];
        return { articles: next, result: { article, created: !existing } };
      });

      return {
        ...summarize(saved.article),
        action: saved.created ? 'created' : 'updated',
        note:
          status === 'published'
            ? `Saved. The site is rebuilding; the article will be live at ${articleUrl(slug)} in one to three minutes.`
            : 'Saved as a draft. It is not visible on the site. Call save_article again with status "published" to publish it.',
        warnings: surveyClaimWarnings(body),
      };
    }

    case 'unpublish_article': {
      const slug = requireString(args, 'slug', 100);
      const article = await updateArticles(`content: unpublish "${slug}"`, (articles) => {
        const target = findBySlug(articles, slug);
        const updated: StoredArticle = { ...target, status: 'draft', updated_at: new Date().toISOString() };
        return { articles: articles.map((a) => (a.slug === slug ? updated : a)), result: updated };
      });
      return { ...summarize(article), note: 'Set to draft. It leaves the public site after the rebuild (one to three minutes).' };
    }

    case 'delete_article': {
      const slug = requireString(args, 'slug', 100);
      const removed = await updateArticles(`content: delete "${slug}"`, (articles) => {
        const target = findBySlug(articles, slug);
        return { articles: articles.filter((a) => a.slug !== slug), result: target };
      });
      return { deleted: removed.slug, title: removed.title, note: 'Deleted. It leaves the public site after the rebuild (one to three minutes).' };
    }

    default:
      throw new ToolError(`Unknown tool "${name}".`);
  }
}

// ---------------------------------------------------------------------------
// HTTP and JSON-RPC handling
// ---------------------------------------------------------------------------

function isAllowedOrigin(origin: string): boolean {
  try {
    const host = new URL(origin).hostname.toLowerCase();
    return ['claude.ai', 'claude.com', 'anthropic.com', 'voiceflow360.com'].some((d) => host === d || host.endsWith(`.${d}`));
  } catch {
    return false;
  }
}

function isAuthorized(header: string | undefined): boolean {
  const expected = process.env.MCP_API_KEY || '';
  const match = /^Bearer\s+(.+)$/i.exec(header || '');
  if (!expected || !match) return false;
  const given = Buffer.from(match[1].trim());
  const wanted = Buffer.from(expected);
  return given.length === wanted.length && timingSafeEqual(given, wanted);
}

function rpcError(id: unknown, code: number, message: string) {
  return { jsonrpc: '2.0', id: id ?? null, error: { code, message } };
}

// Vercel passes Node-style request and response objects with JSON helpers.
export default async function handler(req: any, res: any): Promise<void> {
  const origin = req.headers.origin as string | undefined;
  if (origin && !isAllowedOrigin(origin)) {
    res.status(403).json(rpcError(null, -32600, 'Origin not allowed.'));
    return;
  }

  if (req.method !== 'POST') {
    // No server-sent event stream and no sessions are offered.
    res.setHeader('Allow', 'POST');
    res.status(405).json(rpcError(null, -32600, 'Use POST with a JSON-RPC message.'));
    return;
  }

  if (!process.env.MCP_API_KEY) {
    res.status(503).json(rpcError(null, -32603, 'The connector is not configured: MCP_API_KEY is not set on the server.'));
    return;
  }
  if (!isAuthorized(req.headers.authorization as string | undefined)) {
    res.setHeader('WWW-Authenticate', 'Bearer');
    res.status(401).json(rpcError(null, -32001, 'Missing or wrong API key. Send "Authorization: Bearer <key>".'));
    return;
  }

  const requestedVersion = req.headers['mcp-protocol-version'] as string | undefined;
  if (requestedVersion && !SUPPORTED_PROTOCOL_VERSIONS.includes(requestedVersion)) {
    res.status(400).json(rpcError(null, -32600, `Unsupported MCP-Protocol-Version "${requestedVersion}".`));
    return;
  }

  let message: any = req.body;
  if (typeof message === 'string') {
    try {
      message = JSON.parse(message);
    } catch {
      res.status(400).json(rpcError(null, -32700, 'The request body is not valid JSON.'));
      return;
    }
  }
  if (!message || typeof message !== 'object' || Array.isArray(message) || message.jsonrpc !== '2.0') {
    res.status(400).json(rpcError(null, -32600, 'Send a single JSON-RPC 2.0 message.'));
    return;
  }

  // Notifications and client responses carry no "method + id" pair: accept them with no body.
  const isRequest = typeof message.method === 'string' && message.id !== undefined && message.id !== null;
  if (!isRequest) {
    res.status(202).end();
    return;
  }

  const { id, method, params } = message;
  res.setHeader('Cache-Control', 'no-store');

  switch (method) {
    case 'initialize': {
      const clientVersion = params?.protocolVersion;
      const protocolVersion = SUPPORTED_PROTOCOL_VERSIONS.includes(clientVersion) ? clientVersion : SUPPORTED_PROTOCOL_VERSIONS[0];
      res.status(200).json({
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion,
          capabilities: { tools: { listChanged: false } },
          serverInfo: SERVER_INFO,
          instructions:
            'Publishes editorial articles to voiceflow360.com. Each save is a commit and a site rebuild, so make one save_article call per finished article rather than many small edits. Published articles are public: confirm with the user before publishing, unpublishing or deleting.',
        },
      });
      return;
    }

    case 'ping':
      res.status(200).json({ jsonrpc: '2.0', id, result: {} });
      return;

    case 'tools/list':
      res.status(200).json({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
      return;

    case 'tools/call': {
      const name = params?.name;
      const args = params?.arguments && typeof params.arguments === 'object' ? params.arguments : {};
      if (typeof name !== 'string' || !TOOLS.some((t) => t.name === name)) {
        res.status(200).json(rpcError(id, -32602, `Unknown tool "${String(name)}".`));
        return;
      }
      try {
        const result = await callTool(name, args as Record<string, unknown>);
        res.status(200).json({
          jsonrpc: '2.0',
          id,
          result: { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }], isError: false },
        });
      } catch (err) {
        // Tool failures are reported inside the result so the model can read and correct them.
        const text = err instanceof ToolError ? err.message : 'The server hit an unexpected error. Nothing was changed.';
        if (!(err instanceof ToolError)) console.error('[mcp] tool error', name, err);
        res.status(200).json({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text }], isError: true } });
      }
      return;
    }

    default:
      res.status(200).json(rpcError(id, -32601, `Method "${method}" is not supported.`));
  }
}
