import test from 'node:test';
import assert from 'node:assert/strict';
import { step } from '../scripts/peer.mjs';

const answer = n => ({ rewrite: '응답 문장 고유값 ' + n, evidence: '계산', alternative: '대안', check: '검증', loss: '손실' });
const opinion = (quote, role = '자료검증') => ({
  scores: { evidence: 2, scope: 1, test: 0, meaning: 1 },
  reasons: { evidence: '검산', scope: '범위', test: '누락', meaning: '일부 보존' },
  quote, strength: '과정 명시', limit: '미검증', probe: '조사', role, roleReason: '검산 후 추가 대조',
});
function group(n) {
  const s = { people: [] };
  for (let i = 1; i <= n; i++) step(s, 'submit', 'speaker' + i, JSON.stringify(answer(i)));
  return s;
}

test('P01: minimum size, frozen roster and no duplicate attribution', () => {
  const s = group(2);
  assert.throws(() => step(s, 'seal'));
  assert.throws(() => step(s, 'submit', 'speaker1', JSON.stringify(answer(3))));
  assert.throws(() => step(s, 'submit', 'speaker3', JSON.stringify(answer(1))));
  assert.throws(() => step(s, 'submit', 'speaker3', JSON.stringify({ ...answer(3), model: 'X' })));
  step(s, 'submit', 'speaker3', JSON.stringify(answer(3)));
  step(s, 'seal');
  assert.throws(() => step(s, 'submit', 'speaker4', JSON.stringify(answer(4))));
  assert.throws(() => step(s, 'seal'));
});

test('P01: two distinct reviewers per paper, no self review or identities in outgoing packets', () => {
  for (let n = 3; n <= 8; n++) {
    const s = group(n);
    step(s, 'seal');
    for (const p of s.people) {
      assert.equal(new Set([...p.targets, p.id]).size, 3);
      assert.equal(s.people.filter(r => r.targets.includes(p.id)).length, 2);
      const packet = step(s, 'packet', p.label);
      assert.ok(!packet.includes(p.answer.rewrite));
      assert.doesNotMatch(packet, /speaker/);
      for (const other of s.people) assert.ok(!packet.includes(other.id));
    }
  }
});

test('P01: grounded reviews, withheld judgments, disagreement and reply provenance', () => {
  const s = group(4);
  step(s, 'seal');
  const disputed = s.people[0];
  let disagree = true;
  for (const p of s.people) {
    assert.throws(() => step(s, 'feedback', p.label));
    const packet = JSON.parse(step(s, 'packet', p.label).split('\n').at(-1));
    const reviews = { A: opinion(packet.A.rewrite), B: opinion(packet.B.rewrite) };
    if (disagree && p.targets.includes(disputed.id)) {
      reviews[p.targets.indexOf(disputed.id) ? 'B' : 'A'].role = '종합편집';
      disagree = false;
    }
    assert.throws(() => step(s, 'review', p.label, JSON.stringify({ ...reviews, A: opinion('근거에 없는 문장') })));
    assert.throws(() => step(s, 'review', p.label, JSON.stringify({ ...reviews, A: { ...reviews.A, scores: {} } })));
    step(s, 'review', p.label, JSON.stringify(reviews));
    assert.throws(() => step(s, 'review', p.label, JSON.stringify(reviews)));
  }
  for (const p of s.people) {
    assert.throws(() => step(s, 'report'));
    assert.doesNotMatch(step(s, 'feedback', p.label), /speaker|scores|roleReason|종합편집|자료검증/);
    const r = { decision: '부분수용', reason: '재검산', revision: p.answer.rewrite };
    step(s, 'reply', p.label, JSON.stringify({ A: r, B: r }));
  }
  const report = step(JSON.parse(JSON.stringify(s)), 'report');
  assert.equal(report[0].provisional, '유보');
  assert.equal(report[1].provisional, '자료검증');
  for (const r of report) {
    assert.deepEqual(r.scores.test, [0, 0]);
    for (const { assessment, authorReply } of r.reviewerFeedback)
      assert.equal(assessment.quote, authorReply.revision);
  }
});
