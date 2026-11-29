'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const window = {};
global.window = window;
require('../assets/data/archive.js');
require('../assets/js/archive-search.js');

const archive = window.SF_ARCHIVE;
const search = window.SF_ARCHIVE_SEARCH;
const root = path.join(__dirname, '..');

test('archive ships the complete extracted localization table', () => {
  assert.equal(archive.source, 'ee-localization');
  assert.equal(archive.updated, '2026-11-29');
  assert.equal(archive.count, 25281);
  assert.equal(archive.entries.length, 25281);
  assert.equal(new Set(archive.entries.map((entry) => entry.key)).size, 25281);
  for (const entry of archive.entries) {
    assert.equal(typeof entry.key, 'string');
    assert.equal(typeof entry.en, 'string');
    assert.equal(typeof entry.zh, 'string');
    assert.ok(entry.key.startsWith('/'));
  }
});

test('archive search resolves an English source to Chinese', () => {
  const result = search.search(archive.entries, 'OPEN DOOR', 'en-zh', 20);
  assert.ok(result.total > 0);
  const match = result.results.find((item) => item.entry.key === '/Game/Activate');
  assert.ok(match);
  assert.equal(match.entry.en, '<USE> OPEN DOOR');
  assert.equal(match.entry.zh, '<USE> 打开门');
  assert.equal(match.targetKey, 'zh');
});

test('archive search resolves a Chinese source to English', () => {
  const result = search.search(archive.entries, '打开门', 'zh-en', 20);
  assert.ok(result.total > 0);
  const match = result.results.find((item) => item.entry.key === '/Game/Activate');
  assert.ok(match);
  assert.equal(match.targetKey, 'en');
});

test('archive search supports fuzzy subsequence matching', () => {
  const result = search.search(archive.entries, 'opn door', 'en-zh', 20);
  assert.ok(result.total > 0);
  assert.ok(result.results.some((item) => item.entry.key === '/Game/Activate'));
});

test('archive README screenshot is present', () => {
  const image = path.join(root, 'assets', 'img', 'readme-archive.png');
  assert.ok(fs.existsSync(image));
  assert.ok(fs.statSync(image).size > 1000);
});
