import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { isPaused } from '../runtime/store.mjs';
import { field, model, prompt, parseResult, quota, request, body } from './providers.mjs';
import { play } from './play.mjs';
import { login, queryCodex } from './play-codex.mjs';

const manual = ['adot', 'toktok', 'eeumcube', 'playmcp', 'market'];
const providers = ['exaone', 'bma'];

// No incoming submissions or secrets in a checkout. Serialize writers, including network calls.
export async function research([op, a, b, c], {
  home = path.join(os.homedir(), '.agent-commons', 'research'),
  input = () => fs.readFileSync(0, 'utf8'), env = process.env, send = fetch, clock = Date.now,
} = {}) {
  if (env.COMMONS_OPERATOR !== '1' || env.COMMONS_EXECUTOR === '1' || env.CI)
    throw Error('Local COMMONS_OPERATOR=1 only, outside turns and CI');
  if (op === 'prompt') return prompt(a, b);
  fs.mkdirSync(home, { recursive: true, mode: 0o700 });
  const file = path.join(home, 'inbox.json'), lock = file + '.lock';
  fs.writeFileSync(lock, String(process.pid), { flag: 'wx', mode: 0o600 });
  try {
    const state = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { jobs: [], quota: {} };
    const save = () => {
      const tmp = file + '.' + randomUUID();
      const json = JSON.stringify(state, null, 2);
      if ([env.EXAONE_API_KEY, env.BMA_API_KEY, env.PLAYMCP_ACCESS_TOKEN]
          .some(secret => secret && json.includes(JSON.stringify(secret).slice(1, -1))))
        throw Error('Refusing to store credentials');
      fs.writeFileSync(tmp, json, { mode: 0o600, flag: 'wx' });
      fs.renameSync(tmp, file);
    };
    const row = state.jobs.find(j => j.id === a);
    if (op === 'list') return state.jobs.map(({ id, provider, task, status, attempts, failures }) =>
      ({ id, provider, task, status, attempts, failures }));
    if (op === 'quota') return state.quota;
    if (op === 'show' && row) return row;
    if (op === 'cancel' && row?.status === 'queued') {
      row.status = 'cancelled';
      save();
      return row.status;
    }
    if (op === 'review' && row?.status === 'pending' && ['checked', 'rejected'].includes(b)) {
      row.review = { at: clock(), note: field(c) };
      row.status = b;
      save();
      return row.status;
    }
    const add = record => {
      const job = { id: randomUUID(), at: clock(), status: 'pending', ...record };
      state.jobs.push(job);
      save();
      return { id: job.id, status: job.status };
    };
    if (op === 'import' && manual.includes(a)) {
      prompt(b, c);
      let result;
      try { result = parseResult(input()); } catch { throw Error('Invalid manual result. See research prompt.'); }
      return add({ provider: a, task: b, question: c, result, manual: true });
    }
    if (op === 'queue' && providers.includes(a)) {
      prompt(b, c);
      const source = a === 'exaone' ? { model } : { product: env.BMA_AGENT_URL };
      if (a === 'bma') request({ provider: a, ...source, task: b, question: c }, env);
      return add({ provider: a, ...source, task: b, question: c, status: 'queued', attempts: 0, failures: [] });
    }
    if (isPaused()) throw Error('control/PAUSE');
    if (op === 'play-login') return await login();
    const query = (tool, raw) => env.PLAYMCP_ACCESS_TOKEN
      ? play(tool, raw, env, send) : queryCodex(tool, raw, env);
    if (op === 'play-list') return await query(null, null);
    if (op === 'play-call' && b === '--free-read-only') {
      const evidence = await query(a, input());
      return add({ provider: 'playmcp', tool: a, evidence });
    }
    if (op !== 'run' || !providers.includes(a) || b !== '--own-free')
      throw Error('research prompt|import|queue|run|quota|list|show|cancel|review|play-login|play-list|play-call — docs/RESEARCH.md');
    const job = state.jobs.find(j => j.provider === a && j.status === 'queued');
    if (!job) return 'empty';
    const until = state.quota[a]?.until;
    if (until > clock()) return { status: 'waiting', until };
    if (a === 'exaone' && job.model !== model) throw Error('Unexpected model');
    const args = request(job, env);
    // If interrupted, never replay a possibly completed call automatically.
    job.attempts++;
    job.status = 'inflight';
    save();
    let reason = 'network-or-timeout';
    try {
      const res = await send(...args);
      state.quota[a] = quota(res.headers, clock(), job.attempts, res.status);
      if (!res.ok) {
        reason = 'HTTP ' + res.status;
        await res.body?.cancel();
        throw Error();
      }
      reason = 'invalid-response';
      const data = JSON.parse(await body(res));
      if (a === 'exaone') {
        const answer = data.choices[0];
        if (answer.finish_reason !== 'stop') throw Error();
        job.result = parseResult(answer.message.content);
      } else {
        job.result = parseResult(data.outputs[0].outputs[0].results.message.text);
      }
      job.received = clock();
      job.status = 'pending';
    } catch {
      job.failures.push({ at: clock(), reason });
      job.status = reason === 'HTTP 429' && job.attempts < 3 ? 'queued' : 'failed';
    }
    save();
    return { id: job.id, status: job.status, attempts: job.attempts, quota: state.quota[a], failures: job.failures };
  } finally {
    fs.unlinkSync(lock);
  }
}
