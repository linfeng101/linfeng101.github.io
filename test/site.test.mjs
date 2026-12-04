import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
const dist = new URL('../dist/', import.meta.url);
const read = path => readFile(new URL(path, dist), 'utf8');
const site = 'https://linfeng101.github.io';
const page = path => path === '/' ? 'index.html' : `${path.slice(1)}index.html`;

test('all feature routes are static, accessible as direct URLs and have local assets', async () => {
  for (const route of ['/', '/blog/', '/blog/hello/', '/blog/2026/observatory-preview/', '/about/', '/gallery/', '/gallery/2025/exhibition-preview/', '/traces/', '/traces/2026/san-francisco-05/', '/projects/', '/search/', '/elsewhere/']) {
    const html = await read(page(route));
    assert.match(html, /lang="zh-CN"/);
    assert.match(html, /name="viewport"/);
    assert.match(html, /id="main"/);
    assert.match(html, /OwenCedaric/);
    assert.doesNotMatch(html, /galaxy\.ceda\.is|images\.(?:pexels|unsplash)\.com|\/mcp\/search|hello@ceda\.is/);
    for (const match of html.matchAll(/(?:src|href)="\/(?:_astro|demo-gallery)\/([^"#?]+)"/g)) {
      await access(new URL(match[0].split('"')[1].slice(1), dist));
    }
  }
});
test('v0.1.0 compatibility routes preserve the old article and service marker', async () => {
  const hello = await read(page('/posts/hello/'));
  assert.ok(hello.includes('第一次构建') && hello.includes('这一版验证什么'));
  assert.match(hello, /rel="canonical" href="https:\/\/linfeng101\.github\.io\/blog\/hello\//);
  assert.ok((await read(page('/posts/'))).includes('href="/posts/hello/"'));
  assert.ok((await read(page('/about/'))).includes('关于'));
  assert.ok((await read('404.html')).includes('找不到页面'));
  assert.deepEqual(JSON.parse(await read('health.json')), {status: 'ok', service: 'personal-blog'});
});
test('feeds, site map and search index use the approved domain and canonical paths', async () => {
  const rss = await read('rss.xml');
  const sitemap = await read('sitemap.xml');
  const blogs = await read('sitemap-blog-0.xml');
  const gallery = await read('sitemap-gallery-0.xml');
  assert.ok(rss.includes(`${site}/blog/hello/`));
  assert.ok(sitemap.includes(`${site}/sitemap-blog-0.xml`));
  assert.ok(blogs.includes(`${site}/blog/hello/`));
  assert.ok(!blogs.includes('/posts/'));
  assert.ok(gallery.includes(`${site}/demo-gallery/`));
  await access(new URL('pagefind/pagefind.js', dist));
});

test('content discovery only advertises generated raw and website URLs', async () => {
  const manifests = (await read('llms.txt')) + '\n' + (await read('llms-full.txt'));
  assert.ok(manifests.includes('/raw/blog/2026/observatory-preview.mdx'));
  assert.doesNotMatch(manifests, /\/mcp(?:[\s/)])|\/raw\/traces\//);
  for (const [, href] of manifests.matchAll(/\]\((https:\/\/linfeng101\.github\.io\/[^(\s)]+)\)/g)) {
    const p = new URL(href).pathname.slice(1);
    await access(new URL(/\.[a-z]+$/i.test(p) ? p : p.replace(/\/$/, '') + '/index.html', dist));
  }
});
