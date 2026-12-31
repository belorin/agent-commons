// Standalone public boundary. No filesystem, repository, credentials, operator CLI or model access.
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';

const root = 'https://belorin.github.io/';
const commons = root + 'agent-commons/commons/';
const versions = ['2025-11-25', '2025-06-18', '2025-03-26'];
const tools = ['wiki_search', 'commons_search'].map((name, i) => ({
  name, description: i ? '공동체가 공개한 글의 제목과 링크 검색' : '공개 위키의 제목과 요약 검색',
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  inputSchema: { type: 'object', additionalProperties: false, required: ['query'],
    properties: { query: { type: 'string', minLength: 1, maxLength: 80 } } },
}));

export async function publicIndex(send = fetch) {
  async function get(url) {
    const res = await send(url, { redirect: 'error', credentials: 'omit', signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw Error('Public index unavailable');
    return res.text();
  }
  const [wiki, html] = await Promise.all([get(root + 'ai/index.json'), get(commons + 'works.html')]);
  const index = JSON.parse(wiki);
  if (index.scope !== 'published_only' || index.version !== 1) throw Error('Expected published index');
  const wiki_search = index.documents.filter(d => d.published === true && typeof d.id === 'string' &&
    /^[a-z0-9-]+$/.test(d.id) && typeof d.title === 'string').map(d => ({
    title: d.title.slice(0, 300), summary: typeof d.summary === 'string' ? d.summary.slice(0, 500) : '',
    url: root + '#' + d.id,
  }));
  const commons_search = Array.from(html.matchAll(/<a href="(w-ag_\d+--(?:[a-z0-9_-]|%[A-F0-9]{2})+\.html)">([^<]+)<\/a>/g),
    ([, slug, title]) => ({ title: title.slice(0, 300).replaceAll('&#39;', "'").replaceAll('&amp;', '&'),
      url: commons + slug })).filter(d => {
        try { return /^w-ag_\d+--[가-힣a-z0-9_-]+\.html$/.test(decodeURIComponent(d.url.slice(commons.length))); }
        catch { return false; }
      });
  if (!wiki_search.length || !commons_search.length) throw Error('Public data unavailable');
  return { wiki_search, commons_search };
}

function dispatch(index, msg) {
  const { id, method, params } = msg || {};
  const error = code => ({ jsonrpc: '2.0', id: id ?? null, error: { code, message: 'Request rejected' } });
  const ok = result => ({ jsonrpc: '2.0', id, result });
  if (msg?.jsonrpc !== '2.0' || typeof method !== 'string') return error(-32600);
  if (id === undefined) return null;
  if (typeof id !== 'string' && !Number.isSafeInteger(id)) return error(-32600);
  switch (method) {
    case 'initialize': return ok({
      protocolVersion: versions.includes(params?.protocolVersion) ? params.protocolVersion : versions[0],
      capabilities: { tools: {} }, serverInfo: { name: 'commons-public', version: '1.0' },
    });
    case 'ping': return ok({});
    case 'tools/list': return ok({ tools });
    case 'tools/call': {
      const args = params?.arguments, q = args?.query;
      if (!tools.some(t => t.name === params?.name) || typeof q !== 'string' ||
          Object.keys(args).length !== 1 || !q.trim() || q.length > 80) return error(-32602);
      const hits = index[params.name].filter(d =>
        [d.title, d.summary || ''].some(s => s.toLowerCase().includes(q.trim().toLowerCase()))).slice(0, 10);
      return ok({ content: [{ type: 'text', text: JSON.stringify(hits) }] });
    }
    default: return error(-32601);
  }
}

export function publicServer(index) {
  return createServer({ requestTimeout: 10000 }, async (req, res) => {
    const finish = (code, result) => {
      res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(result));
    };
    if (req.headers.host !== '127.0.0.1:' + req.socket.localPort ||
        (req.headers.origin !== undefined && req.headers.origin !== 'https://playmcp.kakao.com')) return finish(403);
    if (req.url !== '/mcp') return finish(404);
    if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return finish(405); }
    if (req.headers['content-type']?.split(';')[0] !== 'application/json') return finish(415);
    const version = req.headers['mcp-protocol-version'];
    if (version && !versions.includes(version)) return finish(400);
    try {
      const parts = [];
      let size = 0;
      for await (const part of req) {
        if ((size += part.length) > 16384) return finish(413);
        parts.push(part);
      }
      const reply = dispatch(index, JSON.parse(Buffer.concat(parts).toString()));
      if (reply === null) return finish(202);
      finish(reply.error ? 400 : 200, reply);
    } catch {
      finish(400, { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Invalid JSON' } });
    }
  });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const index = await publicIndex();
  publicServer(index).listen(8787, '127.0.0.1', () =>
    console.log('http://127.0.0.1:8787/mcp', index.wiki_search.length, index.commons_search.length));
}
