import assert from 'node:assert/strict';
import { test } from 'node:test';
import { onRequest } from '../../functions/audio/[file].ts';

function audio(range?: string, options: { method?: string; validator?: string; omitLength?: boolean } = {}) {
  const headers = new Headers();
  if (range) headers.set('Range', range);
  if (options.validator) headers.set('If-Range', options.validator);
  const request = new Request('https://example.org/audio/test.mp3', { method: options.method, headers });
  const asset = new Headers({ 'Content-Type': 'audio/mpeg', ETag: '"v1"' });
  if (!options.omitLength) asset.set('Content-Length', '10');
  return onRequest({
    request,
    next: async () => new Response(request.method === 'HEAD' ? null : '0123456789', { headers: asset }),
  });
}

test('audio advertises seeking and streams an initial open range', async () => {
  const head = await audio(undefined, { method: 'HEAD' });
  assert.equal(head.headers.get('Accept-Ranges'), 'bytes');
  assert.equal(head.body, null);
  const first = await audio('bytes=0-');
  assert.equal(first.status, 206);
  assert.equal(first.headers.get('Content-Range'), 'bytes 0-9/10');
  assert.equal(await first.text(), '0123456789');
});

test('audio serves inclusive, open-ended, clamped and suffix ranges', async () => {
  for (const [range, interval, body] of [
    ['0-1', '0-1', '01'], ['3-5', '3-5', '345'], ['7-', '7-9', '789'],
    ['8-50', '8-9', '89'], ['-4', '6-9', '6789'], ['-12', '0-9', '0123456789'],
  ]) {
    const part = await audio('bytes=' + range, { validator: '"v1"', omitLength: range === '3-5' });
    assert.equal(part.status, 206);
    assert.equal(part.headers.get('Content-Range'), 'bytes ' + interval + '/10');
    assert.equal(part.headers.get('Content-Length'), String(body.length));
    assert.equal(part.headers.get('Content-Type'), 'audio/mpeg');
    assert.equal(await part.text(), body);
  }
});

test('unsatisfiable audio ranges report the actual file length', async () => {
  for (const range of ['bytes=10-', 'bytes=-0', 'bytes=9-1']) {
    const res = await audio(range);
    assert.equal(res.status, 416);
    assert.equal(res.headers.get('Content-Range'), 'bytes */10');
    assert.equal(res.body, null);
  }
});

test('a normal, malformed, multipart or stale request gets the whole song', async () => {
  for (const res of await Promise.all([
    audio(), audio('bytes=-'), audio('bytes=0-1,5-6'), audio('bytes=3-', { validator: '"old"' }),
  ])) {
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('Content-Range'), null);
    assert.equal(await res.text(), '0123456789');
  }
});

test('a missing audio file keeps the site 404', async () => {
  const missing = new Response('No signal', { status: 404 });
  const request = new Request('https://example.org/audio/missing.mp3', { headers: { Range: 'bytes=0-' } });
  assert.equal(await onRequest({ request, next: async () => missing }), missing);
});
