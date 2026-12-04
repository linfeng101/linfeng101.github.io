# 个人博客 · Growing Galaxy 迁移分支

这是个人数字空间的开发候选，名称、作者与社交链接尚未定稿。现有 v0.1.0 生产发布保持独立。上游版本、测试、发布与回滚见 [迁移记录](docs/PHASE03-GROWING-GALAXY.md)，许可和素材说明见 [第三方清单](docs/THIRD-PARTY.md)。日常分支、PR、人工验收、上线和回滚按 [开发发布规范](docs/DEVELOPMENT-RELEASE.md) 执行。

## 本地运行

安装 Node.js 24.22.3 与 pnpm 11.25.0 后：

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
pnpm test
bash scripts/smoke.sh --dist dist
pnpm run preview
```

测试全文检索请用生成后的预览（搜索「参数轨道」或 `heliotrope`）。`pnpm run dev` 可编辑 UI，但不自动生成 Pagefind 索引。正式托管为 GitHub Pages 的静态根目录，不依赖数据库或后端。

## 内容与配置

在 `src/config.ts` 管理站点、导航、站主及社交信息。文章位于 `src/content/blog`，兼容 Markdown 和 MDX，须填写 title、description、pubDate、category、depth；`published` 未设置时默认为 false。此开关仅控制构建；不要把未公开的真实草稿、资源或密钥提交到公开仓库。摄影展厅、足迹和项目分别位于 `src/content/photos`、`src/content/traces`、`src/content/projects`。
