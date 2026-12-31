// Codex owns the OAuth credentials. No turn/start, model, token export or global MCP config.
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { field } from './providers.mjs';

const server = 'playmcp_research';
const executable = process.platform === 'win32' ? 'codex.exe' : 'codex';
const flags = [
  '-c', 'mcp_oauth_credentials_store="keyring"',
  '-c', 'mcp_servers.playmcp_research.url="https://playmcp.kakao.com/mcp"',
  '-c', 'mcp_servers.playmcp_research.default_tools_approval_mode="prompt"',
];

export function login() {
  return new Promise((resolve, reject) => {
    const proc = spawn(executable, ['mcp', 'login', server, ...flags], { stdio: 'inherit' });
    proc.on('error', reject);
    proc.on('exit', code => code === 0 ? resolve('PlayMCP OAuth ready') : reject(Error('OAuth login failed')));
  });
}

export async function queryCodex(tool, raw, env, start = spawn) {
  let args;
  if (tool !== null) {
    if (!tool || tool !== env.PLAYMCP_FREE_READ_TOOL) throw Error('Tool not approved');
    try { args = JSON.parse(field(raw, 4096)); } catch { throw Error('Invalid arguments'); }
    if (!args || Array.isArray(args) || typeof args !== 'object') throw Error('Expected object');
  }
  const proc = start(executable, ['app-server', ...flags], {
    windowsHide: true, stdio: ['pipe', 'pipe', 'ignore'],
    env: { ...env, EXAONE_API_KEY: undefined, BMA_API_KEY: undefined, PLAYMCP_ACCESS_TOKEN: undefined },
  });
  const stop = () => proc.kill();
  const timeout = setTimeout(stop, 60000);
  proc.on('error', () => proc.stdout.destroy());
  proc.stdin.on('error', stop);
  const send = (id, method, params) => proc.stdin.write(JSON.stringify({ id, method, params }) + '\n');
  try {
    send(1, 'initialize', { clientInfo: { name: 'agent_commons_research', title: 'Agent Commons Research', version: '1.0.0' },
      capabilities: { experimentalApi: true } });
    let expected = 1;
    for await (const line of createInterface({ input: proc.stdout })) {
      let msg;
      try { msg = JSON.parse(line); } catch { throw Error('Invalid Codex response'); }
      if (msg.id == null) continue;
      if (msg.method || msg.error || msg.id !== expected || !msg.result)
        throw Error('Codex declined or could not complete PlayMCP step ' + expected);
      expected++;
      if (msg.id === 1) {
        send(undefined, 'initialized', {});
        send(2, 'mcpServerStatus/list', { serverName: server, detail: 'toolsAndAuthOnly' });
      } else if (msg.id === 2) {
        const info = msg.result.data.find(x => x.name === server);
        if (info?.authStatus !== 'oAuth' || !info.serverCapabilities?.tools)
          throw Error('Run research play-login first');
        const tools = Object.values(info.tools).map(t => ({
          name: t.name, title: t.title, description: t.description, inputSchema: t.inputSchema,
          readOnly: t.annotations?.readOnlyHint === true && !t.annotations.destructiveHint,
        }));
        if (tool === null) return { tools, more: !!msg.result.nextCursor };
        const matches = tools.filter(t => t.name === tool);
        if (matches.length !== 1 || !matches[0].readOnly) throw Error('Require one explicitly read-only tool');
        send(3, 'thread/start', { ephemeral: true, sandbox: 'read-only', cwd: process.cwd() });
      } else if (msg.id === 3) {
        send(4, 'mcpServer/tool/call', { threadId: msg.result.thread.id, server, tool, arguments: args });
      } else {
        if (msg.result.isError) throw Error('PlayMCP tool failed');
        const texts = msg.result.content.filter(c => c.type === 'text').map(c => field(c.text, 64000));
        if (!texts.length) throw Error('No text evidence');
        return { endpoint: 'https://playmcp.kakao.com/mcp', arguments: args, texts };
      }
    }
    throw Error('PlayMCP unavailable. Check Codex CLI and research play-login.');
  } finally {
    clearTimeout(timeout);
    proc.stdin.end();
    stop();
  }
}
