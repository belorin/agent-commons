import { body, field } from './providers.mjs';

const endpoint = 'https://playmcp.kakao.com/mcp';
const versions = ['2025-11-25', '2025-06-18', '2025-03-26'];

// Streamable HTTP may return JSON or an SSE stream which stays open after a reply.
async function reply(res, id) {
  if (!res.headers.get('content-type')?.startsWith('text/event-stream'))
    return JSON.parse(await body(res));
  let buffer = '', size = 0;
  for await (const text of res.body.pipeThrough(new TextDecoderStream())) {
    if ((size += text.length) > 256000) throw Error();
    const blocks = (buffer + text).split(/\r?\n\r?\n/);
    buffer = blocks.pop();
    for (const block of blocks) {
      const payload = block.split(/\r?\n/).filter(l => l.startsWith('data:')).map(l => l.slice(5)).join('\n');
      if (payload) {
        const data = JSON.parse(payload);
        if (data.id === id && !data.method) return data;
      }
    }
  }
  throw Error();
}

export async function play(name, raw, env, send) {
  if (!env.PLAYMCP_ACCESS_TOKEN) throw Error('PlayMCP OAuth access token required');
  if (name !== null && (!name || name !== env.PLAYMCP_FREE_READ_TOOL)) throw Error('Tool not approved');
  const headers = { Authorization: 'Bearer ' + env.PLAYMCP_ACCESS_TOKEN,
    Accept: 'application/json, text/event-stream', 'Content-Type': 'application/json' };
  async function rpc(id, method, params) {
    let response;
    try {
      response = await send(endpoint, { method: 'POST', headers: { ...headers }, redirect: 'error',
        signal: AbortSignal.timeout(30000), body: JSON.stringify({ jsonrpc: '2.0', id, method, params }) });
      if (!response.ok) throw Error();
      if (id === undefined) { await response.body?.cancel(); return; }
      if (id === 1 && response.headers.has('mcp-session-id'))
        headers['MCP-Session-Id'] = response.headers.get('mcp-session-id');
      const msg = await reply(response, id);
      if (msg.jsonrpc !== '2.0' || msg.id !== id || !msg.result || msg.error || msg.result.isError) throw Error();
      return msg.result;
    } catch {
      throw Error('PlayMCP ' + method + ' failed (' + (response?.status ?? 'network') + ')');
    }
  }
  const hello = await rpc(1, 'initialize', { protocolVersion: versions[0], capabilities: {},
    clientInfo: { name: 'agent-commons', version: '1.0' } });
  if (!versions.includes(hello.protocolVersion) || !hello.capabilities?.tools) throw Error('Unsupported MCP');
  headers['MCP-Protocol-Version'] = hello.protocolVersion;
  await rpc(undefined, 'notifications/initialized', {});
  const { tools, nextCursor } = await rpc(2, 'tools/list', {});
  const allowed = t => t.annotations?.readOnlyHint === true && !t.annotations.destructiveHint;
  if (name === null) return { more: !!nextCursor, tools: tools.map(t => ({
    name: t.name, readOnly: allowed(t), inputSchema: t.inputSchema,
  })) };
  if (tools.filter(t => t.name === name).length !== 1 || !allowed(tools.find(t => t.name === name)))
    throw Error('Require one explicitly read-only tool on first page');
  let args;
  try { args = JSON.parse(field(raw, 4096)); } catch { throw Error('Invalid arguments'); }
  if (!args || Array.isArray(args) || typeof args !== 'object') throw Error('Expected object');
  const data = await rpc(3, 'tools/call', { name, arguments: args });
  const texts = data.content.filter(c => c.type === 'text').map(c => field(c.text, 64000));
  if (!texts.length) throw Error('No text evidence');
  return { endpoint, arguments: args, texts };
}
