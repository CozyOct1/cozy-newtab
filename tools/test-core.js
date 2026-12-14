'use strict';

/* 核心纯逻辑测试：node --test tools/test-core.js */

const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../js/core.js');

test('resolveLang 归一化常见语言码', () => {
  assert.equal(core.resolveLang('zh-CN'), 'zh-CN');
  assert.equal(core.resolveLang('zh_CN'), 'zh-CN');
  assert.equal(core.resolveLang('ZH-cn'), 'zh-CN');
  assert.equal(core.resolveLang('zh'), 'zh-CN');
  assert.equal(core.resolveLang('zh-TW'), 'zh-TW');
  assert.equal(core.resolveLang('zh-HK'), 'zh-TW');
  assert.equal(core.resolveLang('zh-MO'), 'zh-TW');
  assert.equal(core.resolveLang('en-US'), 'en');
  assert.equal(core.resolveLang('ja-JP'), 'ja');
  assert.equal(core.resolveLang('fr-FR'), 'en');
  assert.equal(core.resolveLang(''), 'en');
});

test('isURL 识别网址与本地地址', () => {
  assert.equal(core.isURL('https://example.com'), 'https://example.com');
  assert.equal(core.isURL('HTTP://Example.com/a'), 'HTTP://Example.com/a');
  assert.equal(core.isURL('example.com'), 'https://example.com');
  assert.equal(core.isURL('example.com/path?q=1'), 'https://example.com/path?q=1');
  assert.equal(core.isURL('sub.domain.co.uk'), 'https://sub.domain.co.uk');
  assert.equal(core.isURL('example.com:8080'), 'https://example.com:8080');
  assert.equal(core.isURL('localhost:3100'), 'http://localhost:3100');
  assert.equal(core.isURL('127.0.0.1:8080'), 'http://127.0.0.1:8080');
});

test('isURL 不把技术词与版本号当域名', () => {
  assert.equal(core.isURL('node.js'), null);
  assert.equal(core.isURL('react.js'), null);
  assert.equal(core.isURL('readme.md'), null);
  assert.equal(core.isURL('photo.png'), null);
  assert.equal(core.isURL('v1.2.3'), null);
  assert.equal(core.isURL('1.5'), null);
  assert.equal(core.isURL('Chrome Web Store'), null);
  assert.equal(core.isURL('a.b'), null);
});

test('looksLikeDomain 只接受 label.label 形态', () => {
  assert.equal(core.looksLikeDomain('example.com'), true);
  assert.equal(core.looksLikeDomain('example.com/path'), true);
  assert.equal(core.looksLikeDomain('node.js'), false);
  assert.equal(core.looksLikeDomain('-bad.com'), false);
  assert.equal(core.looksLikeDomain('bad-.com'), false);
  assert.equal(core.looksLikeDomain('hello'), false);
});
