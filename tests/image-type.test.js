import assert from 'node:assert/strict';
import test from 'node:test';
import { detectType } from '../extension/lib/image-type.js';

const detect = (text) => detectType(Uint8Array.from(Buffer.from(text, 'latin1')));

test('detects binary formats', () => {
  assert.equal(detect('\x89PNG\r\n\x1a\n....'), 'png');
  assert.equal(detect('\xff\xd8\xff\xe0'), 'jpg');
  assert.equal(detect('GIF89a'), 'gif');
  assert.equal(detect('RIFF\x10\0\0\0WEBPVP8 '), 'webp');
  assert.equal(detect('BM......'), 'bmp');
  assert.equal(detect('\0\0\x01\0\x01\0'), 'ico');
});

test('detects AVIF by major or compatible brand', () => {
  assert.equal(detect('\0\0\0\x1cftypavif\0\0\0\0mif1miaf'), 'avif');
  assert.equal(detect('\0\0\0\x1cftypmif1\0\0\0\0avifmiaf'), 'avif');
  assert.equal(detect('\0\0\0\x18ftypisom\0\0\0\0mp42mp41'), null);
});

test('detects SVG only as the root element', () => {
  assert.equal(detect('<svg xmlns="x">'), 'svg');
  assert.equal(detect('\xef\xbb\xbf<?xml version="1.0"?>\n<!-- hi -->\n<!DOCTYPE svg PUBLIC "a" "b">\n<svg>'), 'svg');
  assert.equal(detect('<!doctype html><body><svg></svg>'), null);
});

test('rejects anything else', () => {
  assert.equal(detect(''), null);
  assert.equal(detect('RIFF\x10\0\0\0WAVE'), null);
  assert.equal(detect('{"error":true}'), null);
});
