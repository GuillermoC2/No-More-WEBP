import assert from 'node:assert/strict';
import test from 'node:test';
import { buildFilename } from '../extension/lib/filename.js';

const name = (url, contentDisposition, ext = 'png') => buildFilename({ url, contentDisposition, ext });

test('replaces the extension and ignores the query', () => {
  assert.equal(name('https://a.com/img/cat.webp?w=200#x'), 'cat.png');
  assert.equal(name('https://a.com/cat.jpg.webp', null, 'jpg'), 'cat.jpg');
  assert.equal(name('https://a.com/v1.2'), 'v1.2.png');
});

test('finds the real name behind image proxies', () => {
  assert.equal(name('https://a.com/_next/image?url=%2Fmedia%2Fcat.webp%3Fv%3D1&w=640'), 'cat.png');
});

test('falls back to "image" when there is no name', () => {
  for (const url of ['https://a.com/', 'data:image/webp;base64,AAAA', 'blob:https://a.com/1-2', 'x', 'https://a.com/.webp']) {
    assert.equal(name(url), 'image.png');
  }
});

test('prefers Content-Disposition', () => {
  assert.equal(name('https://a.com/get?id=1', 'inline; filename="my cat.webp"'), 'my cat.png');
  assert.equal(name('https://a.com/get', "attachment; filename=x.webp; filename*=UTF-8''ni%C3%B1o.webp"), 'niño.png');
});

test('produces names valid on Windows', () => {
  assert.equal(name('https://a.com/ni%C3%B1o%20feliz.webp'), 'niño feliz.png');
  assert.equal(name('https://a.com/a%3Ab%3F.webp'), 'a_b_.png');
  assert.equal(name('https://a.com/CON.webp'), '_CON.png');
  assert.equal(name('https://a.com/100%.webp'), '100_.png');
  assert.equal(name('https://a.com/x', 'inline; filename="../../evil.webp"'), '_.._evil.png');
  assert.equal(name(`https://a.com/${'a'.repeat(500)}.webp`).length, 124);
});
