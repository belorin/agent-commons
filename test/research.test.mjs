import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { once } from 'node:events';
import { research } from '../src/research/queue.mjs';
import { parseResult, quota } from '../src/research/providers.mjs';
import { publicIndex, publicServer } from '../src/research/public.mjs';

const result = { findings: ['가설'], limitations: '자료 누락', next: '후속 검증',
  sources: [{ url: 'https://example.org/a', title: '자료', supports: '주장', access: 'lead' }] };
const env = { COMMONS_OPERATOR: '1', EXAONE_API_KEY: 'fake-key' };
const run = ['run', 'exaone', '--own-free'];
const task = ['queue', 'exaone', 'prior', '질문'];
function setup(t, send) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'research-'));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  let now = 10000;
  return { home, advance: ms => now += ms, call: (args, opts) =>
    research(args, { home, env, clock: () => now, send, ...opts }) };
}

test('EXAONE transport, durable queue, throttle and human review stay isolated', async t => {
  const calls = [];
  const { home, call, advance } = setup(t, async (url, options) => {
    calls.push({ url, options });
    if (calls.length === 1) return new Response('fake-key', { status: 429,
      headers: { 'retry-after-ms': '2500', 'retry-after': '2', 'x-minute-rate-limit': '7' } });
    return Response.json({ choices: [{ finish_reason: 'stop', message: {
      reasoning_content: 'do-not-store', content: JSON.stringify({ ...result, action: 'wiki_write' }),
    } }] }, { headers: { 'x-day-rate-limit-remaining': '0' } });
  });
  const { id } = await call(task);
  await call([...task.slice(0, 3), '질문2']);
  assert.equal((await call(run)).status, 'queued');
  assert.equal((await call(['quota'])).exaone.limits.minute.limit, 7);
  advance(2499);
  assert.equal((await call(run)).status, 'waiting');
  advance(1);
  assert.equal((await call(run)).status, 'pending');
  assert.equal((await call(run)).status, 'waiting');
  assert.equal(calls.length, 2);
  const { url, options } = calls[0];
  assert.equal(url, 'https://api.exaone.ai/v1/chat/completions');
  assert.equal(options.redirect, 'error');
  assert.equal(options.headers.Authorization, 'Bearer fake-key');
  assert.equal(JSON.parse(options.body).model, 'k-exaone');
  assert.equal((await call(['show', id])).failures[0].reason, 'HTTP 429');
  assert.deepEqual((await call(['show', id])).result, result);
  assert.equal(await call(['review', id, 'checked', '근거 대조']), 'checked');
  assert.deepEqual(fs.readdirSync(home), ['inbox.json']);
  assert.doesNotMatch(fs.readFileSync(path.join(home, 'inbox.json'), 'utf8'), /fake-key|do-not-store|wiki_write/);
});

test('rate windows, HTTP date, retry cap and terminal errors', async t => {
  assert.equal(quota(new Headers({ 'x-minute-rate-limit-remaining': '0' }), 0, 1, 200).until, 60000);
  assert.equal(quota(new Headers({ 'retry-after': new Date(70000).toUTCString() }), 0, 1, 429).until, 70000);
  for (const code of [429, 401, 500, 200, 0]) {
    const { call, advance } = setup(t, async () => {
      if (!code) throw Error('secret');
      return new Response('secret', { status: code });
    });
    await call(task);
    if (code === 429) for (const ms of [60000, 120000]) {
      assert.equal((await call(run)).status, 'queued');
      advance(ms);
    }
    const failure = await call(run);
    assert.equal(failure.status, 'failed');
    assert.doesNotMatch(JSON.stringify(failure), /secret/);
    assert.equal(await call(run), 'empty');
  }
});

test('manual intake has no network or execution authority', async t => {
  const { call } = setup(t, () => assert.fail('unexpected request'));
  for (const task of ['prior', 'counter', 'crosscheck', 'data', 'explore'])
    assert.match(await call(['prompt', task, '연구']), /sources/);
  for (const p of ['adot', 'toktok', 'eeumcube']) {
    const item = await call(['import', p, 'counter', '반례'], { input: () => JSON.stringify(result) });
    assert.equal(item.status, 'pending');
    assert.equal(await call(['review', item.id, 'rejected', '원문 미확인']), 'rejected');
    await assert.rejects(call(['queue', p, 'data', '질문']));
  }
  for (const url of ['file:///etc/passwd', 'javascript:void(0)', 'https://key@example.org'])
    assert.throws(() => parseResult(JSON.stringify({ ...result, sources: [{ ...result.sources[0], url }] })));
});

test('fail closed on missing role, credentials, competing writers or free confirmation', async t => {
  const { call, home } = setup(t, () => assert.fail());
  for (const e of [{}, { ...env, CI: '1' }, { ...env, COMMONS_EXECUTOR: '1' }])
    await assert.rejects(call(task, { env: e }));
  await call(task);
  await assert.rejects(call(run.slice(0, 2)));
  await assert.rejects(call(run, { env: { COMMONS_OPERATOR: '1' } }), /API_KEY/);
  fs.writeFileSync(path.join(home, 'inbox.json.lock'), 'held');
  await assert.rejects(call(run), /EEXIST/);
});

test('BMA Agent API uses only the selected product URL and key', async t => {
  const opt = { env: { ...env, BMA_API_KEY: 'bma-key', BMA_AGENT_URL: 'https://sample.be-myagent.ai/agent/v1/run' } };
  const { call } = setup(t, async (url, options) => {
    assert.equal(url, opt.env.BMA_AGENT_URL);
    assert.equal(options.headers['x-api-key'], 'bma-key');
    assert.ok(JSON.parse(options.body).input_value);
    return Response.json({ outputs: [{ outputs: [{ results: { message: { text: JSON.stringify(result) } } }] }] });
  });
  const bma = ['queue', 'bma', 'data', '질문'];
  await assert.rejects(call(bma, { env: { ...opt.env, BMA_AGENT_URL: 'https://bad.example/agent/v1/run' } }));
  await call(bma, opt);
  assert.equal((await call(['run', 'bma', '--own-free'], opt)).status, 'pending');
});

test('PlayMCP handshake, session, SSE and dual approval', async t => {
  const opts = { env: { ...env, PLAYMCP_ACCESS_TOKEN: 'play-secret-token', PLAYMCP_FREE_READ_TOOL: 'lookup' },
    input: () => '{"q":"공연"}' };
  let readOnly = false, count = 0;
  const { call } = setup(t, async (url, { body, headers }) => {
    assert.equal(url, 'https://playmcp.kakao.com/mcp');
    assert.equal(headers.Authorization, 'Bearer play-secret-token');
    const { id, method } = JSON.parse(body);
    const rpc = result => ({ jsonrpc: '2.0', id, result });
    if (id === 1) return Response.json(rpc({ protocolVersion: '2025-06-18', capabilities: { tools: {} } }),
      { headers: { 'mcp-session-id': 'abc' } });
    assert.equal(headers['MCP-Session-Id'], 'abc');
    if (method === 'notifications/initialized') return new Response(null, { status: 202 });
    if (id === 2) return Response.json(rpc({ tools: [{ name: 'lookup', annotations: { readOnlyHint: readOnly } }] }));
    count++;
    return new Response('data: ' + JSON.stringify(rpc({ content: [{ type: 'text', text: '자료' }] })) + '\n\n',
      { headers: { 'content-type': 'text/event-stream' } });
  });
  const command = ['play-call', 'lookup', '--free-read-only'];
  await assert.rejects(call(command, opts), /read-only/);
  readOnly = true;
  await assert.rejects(call(['play-call', 'write', '--free-read-only'], opts), /approved/);
  const j = await call(command, opts);
  assert.deepEqual((await call(['show', j.id])).evidence.texts, ['자료']);
  assert.equal(count, 1);
});

test('public MCP uses only the two fixed publications and rejects private paths, origins and writes', async t => {
  const urls = [];
  const index = await publicIndex(async (url, options) => {
    urls.push(url);
    assert.equal(options.redirect, 'error');
    return url.endsWith('.json') ? Response.json({ scope: 'published_only', version: 1, documents: [
      { published: true, id: 'ok', title: '공개', private: 'secret', github_url: 'secret' },
      { published: false, id: 'no', title: 'secret' },
    ] }) : new Response('<a href="w-ag_0001--%ED%95%9C.html">공개</a><a href="w-ag_0001--%2F.html">secret</a>');
  });
  assert.deepEqual(urls, ['https://belorin.github.io/ai/index.json', 'https://belorin.github.io/agent-commons/commons/works.html']);
  assert.doesNotMatch(JSON.stringify(index), /secret/);
  const server = publicServer(index).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const url = 'http://127.0.0.1:' + server.address().port + '/mcp';
  const post = (method, params, headers = {}) => fetch(url, { method: 'POST', headers: {
    'content-type': 'application/json', ...headers }, body: JSON.stringify({ jsonrpc: '2.0', method, params,
    id: method.startsWith('notifications/') ? undefined : 1 }) });
  assert.equal((await fetch(url)).status, 405);
  assert.equal((await post('initialize', {}, { origin: 'https://evil.example' })).status, 403);
  assert.equal((await post('initialize', { protocolVersion: '2025-06-18' })).status, 200);
  assert.equal((await post('notifications/initialized')).status, 202);
  assert.equal((await (await post('tools/list')).json()).result.tools.length, 2);
  for (const name of ['wiki_search', 'commons_search']) {
    const { result } = await (await post('tools/call', { name, arguments: { query: '공개' } })).json();
    assert.equal(JSON.parse(result.content[0].text).length, 1);
  }
  for (const name of ['wiki_write', 'research', '__proto__', 'private'])
    assert.equal((await post('tools/call', { name, arguments: { query: 'x' } })).status, 400);
  assert.equal((await post('tools/call', { name: 'wiki_search', arguments: { query: 'x', path: '../../' } })).status, 400);
  assert.equal(urls.length, 2);
});

test('operator can withdraw queued questions and secrets cannot enter the inbox', async t => {
  const { call } = setup(t, () => assert.fail());
  const { id } = await call(task);
  assert.equal(await call(['cancel', id]), 'cancelled');
  assert.equal(await call(run), 'empty');
  await assert.rejects(call(['queue', 'exaone', 'prior', 'fake-key']), /credentials/);
  assert.equal((await call(['list'])).length, 1);
});

test('Codex keyring path: listed read-only tools only, no model turns or exposure of API keys', async () => {
  const { queryCodex } = await import('../src/research/play-codex.mjs');
  const { PassThrough } = await import('node:stream');
  const { EventEmitter } = await import('node:events');
  const methods = [];
  let readOnlyHint = true;
  const start = (_exe, flags, options) => {
    assert.ok(flags.includes('mcp_oauth_credentials_store="keyring"'));
    assert.equal(options.env.EXAONE_API_KEY, undefined);
    const proc = Object.assign(new EventEmitter(), {
      stdin: new PassThrough(), stdout: new PassThrough(), kill() { this.stdout.end(); },
    });
    proc.stdin.on('data', chunk => {
      const { method, id, params } = JSON.parse(chunk);
      methods.push(method);
      if (!id) return;
      const tool = { name: 'lookup', annotations: { readOnlyHint, destructiveHint: false } };
      const server = { name: 'playmcp_research', authStatus: 'oAuth', serverCapabilities: { tools: {} }, tools: { lookup: tool } };
      if (id === 3) assert.equal(params.ephemeral, true);
      if (id === 4) assert.deepEqual(params.arguments, { query: '공연장' });
      const result = [{}, { data: [server] }, { thread: { id: 'ephemeral' } },
        { content: [{ type: 'text', text: 'unverified' }] }][id - 1];
      proc.stdout.write(JSON.stringify({ id, result }) + '\n');
    });
    return proc;
  };
  const opts = { ...env, PLAYMCP_FREE_READ_TOOL: 'lookup' };
  const raw = '{"query":"공연장"}\r\n';
  await assert.rejects(queryCodex('other', raw, opts, start), /approved/);
  assert.equal(methods.length, 0);
  const evidence = await queryCodex('lookup', raw, opts, start);
  assert.deepEqual(evidence.texts, ['unverified']);
  assert.deepEqual(methods, ['initialize', 'initialized', 'mcpServerStatus/list', 'thread/start', 'mcpServer/tool/call']);
  methods.length = 0;
  readOnlyHint = false;
  await assert.rejects(queryCodex('lookup', raw, opts, start), /read-only/);
  assert.ok(!methods.includes('thread/start'));
  assert.equal((await queryCodex(null, null, opts, start)).tools[0].readOnly, false);
});
