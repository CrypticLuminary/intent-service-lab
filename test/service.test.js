import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classify } from '../src/model.js';
import { createServer } from '../src/server.js';

test('classifies familiar phrases and returns unknown for unseen words', () => {
  assert.equal(classify('hello').intent, 'greeting');
  assert.equal(classify('thank you').intent, 'thanks');
  assert.equal(classify('goodbye').intent, 'goodbye');
  assert.equal(classify('zebra').intent, 'unknown');
});
test('HTTP health, prediction and validation', async t => {
  const server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const url = `http://127.0.0.1:${server.address().port}`;
  assert.equal((await fetch(url + '/health')).status, 200);
  const predict = await fetch(url + '/predict', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: 'hello' }) });
  assert.equal((await predict.json()).intent, 'greeting');
  for (const body of ['not json', JSON.stringify({ text: '' }), JSON.stringify({ text: 'x'.repeat(9000) })]) {
    const res = await fetch(url + '/predict', { method: 'POST', body });
    assert.ok([400, 413].includes(res.status));
  }
  assert.equal((await fetch(url + '/missing')).status, 404);
});

test('metrics track successful, unknown and invalid requests without storing input', async t => {
  const server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const url = `http://127.0.0.1:${server.address().port}`;
  for (const text of ['hello', 'zebra']) {
    const response = await fetch(url + '/predict', { method: 'POST', body: JSON.stringify({ text }) });
    assert.equal(response.status, 200);
  }
  assert.equal((await fetch(url + '/predict', { method: 'POST', body: '{' })).status, 400);
  const response = await fetch(url + '/metrics');
  const data = await response.json();
  assert.equal(data.requests, 4);
  assert.equal(data.predictions, 2);
  assert.equal(data.unknown, 1);
  assert.equal(data.invalid, 1);
  assert.ok(data.predictionDurationMsTotal >= 0);
  assert.doesNotMatch(JSON.stringify(data), /hello|zebra/);
});


