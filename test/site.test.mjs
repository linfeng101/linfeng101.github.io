import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
const read = (p) => readFile(new URL('../dist/' + p, import.meta.url), 'utf8');
test('homepage navigation, language, viewport and article link', async () => {
  const html = await read('index.html');
  for (const snippet of ['lang="zh-CN"','name="viewport"','href="/posts/"','href="/about/"','href="/posts/hello/"','id="main"']) assert.ok(html.includes(snippet), snippet);
});
test('article is static and has independent metadata', async () => {
  const html = await read('posts/hello/index.html');
  for (const snippet of ['第一次构建','这一版验证什么','https://linfeng101.github.io/posts/hello/','<article>','<time']) assert.ok(html.includes(snippet), snippet);
  assert.ok((await read('posts/index.html')).includes('href="/posts/hello/"'));
});
test('about, 404, health marker and static assets', async () => {
  assert.ok((await read('about/index.html')).includes('<h1>关于</h1>'));
  assert.ok((await read('404.html')).includes('找不到页面'));
  assert.deepEqual(JSON.parse(await read('health.json')), {status:'ok',service:'personal-blog'});
  const html = await read('index.html');
  for (const m of html.matchAll(/href="\/(_astro\/[^"]+\.css)"/g)) assert.ok((await stat(new URL('../dist/' + m[1], import.meta.url))).isFile());
});
