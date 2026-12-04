# Phase 03 | Growing Galaxy starter 迁移与验收

## 上游与范围

- 项目生产基线：`main` e4a84d744f14b8a0bfd242f6701dc1559293d39c，树与 `v0.1.0` 一致。开发分支：`phase03/growing-galaxy`，保留祖先历史和 v0.1.0 标签。
- 主题上游：[starter 70282f77446d773ff856bdced2cb800b17f67dce](https://github.com/OwenCedaric/GrowingGalaxy/tree/70282f77446d773ff856bdced2cb800b17f67dce)。导入该快照的页面、组件、布局和样式，不使用其 Pages workflow，也不引入 main 的 Cloudflare、Vectorize、MCP 或付费后端。
- 架构：Astro SSG + React islands + Tailwind + Motion/GSAP；使用 Markdown/MDX、静态 Pagefind Extended、RSS 与分组 Sitemap。
- 同一站点域名配置，采用中性名称/作者、空社交资料、原创图形与演示内容。版权、内容和资产的区别详见 [清单](THIRD-PARTY.md)。用户尚未批准公开发表预览内容。

## 保留与改动

| 模块 | 保留的能力 | 变更及限制 |
| --- | --- | --- |
| 首页、主题、过渡 | 谐波 SVG、玻璃感背景、鼠标辉光、字体动效、Astro 页面过渡与深浅模式 | 中性站点身份；SVG 在页面切换后清理，也响应 reduced motion |
| Blog | 列表、分页、MDX/Markdown、数学公式、目录、前后篇、原始文档路由 | `published` 默认 false；`/posts/` 继续可用，`/posts/hello/` 仍返回原文且 canonical 指到 `/blog/hello/`，避免索引重复 |
| Gallery | 目录、Stage、Wall、片条、全屏灯箱 | 本地原创 SVG 代替未核清照片；增移动翻页按钮、键盘交互和焦点恢复 |
| Traces | 7 条直链、年份/地点选择、画布、地点参考坐标、详情和返回记忆 | 路网与路线为示意；不联网取地图，不是可导航地图。不是原作者出行记录 |
| Projects / Elsewhere | 项目卡片与链接、外联页面 | 使用站点迁移示例、空社交状态 |
| 搜索 | Pagefind 中文及英文正文、结果摘要高亮 | 移除在 GitHub Pages 不存在的 MCP AI 搜索入口；生成的索引只存在于 dist，涵盖标明索引的 Blog 正文和 About，非全站联邦搜索 |
| RSS / Sitemap | 动态生成 RSS、静态分组 Sitemap、robots 和发现链接 | 生产域名、过滤旧入口/搜索页，图库 sitemap 标准化绝对图像 URL |
| 运行流程 | 保留 GitHub Pages、发布开关、健康 JSON、日常巡检、404、可回滚 Git 历史 | pnpm 11.25.0 + Node 24.22.3；在构建阶段检查路由/资产，发布后检查新模块；旧版独立巡检契约不变 |

## 升级和测试

上游依赖解析出已知问题后，将 Astro 由 7.4.1 固定为 7.4.14，覆盖受影响的 KaTeX、postcss-selector-parser、fast-xml-parser 间接版本，去掉已不使用的 Leaflet 相关依赖；pnpm 只允许 esbuild 的安装脚本运行。重建后 `pnpm audit --prod` 零条已知公告，不等于经过全面安全审计。Vite 的产物大小提示、Astro 的代码提示非阻塞。

已在云端真实执行：锁定依赖安装、Astro 类型检查、静态构建、5 项自动测试、20 项静态路由及产物探针；用本地 HTTP 模拟 GitHub Pages 验证 404 响应并验证旧版通过原巡检。Chromium 桌面验证背景更新、换色保持、文章直达刷新/公式、英文正文命中、Gallery 双模式与键盘灯箱退出/焦点返回、足迹筛选/详情刷新/回跳、项目卡片。320/390 px 共 18 个页面宽度断言未观察到横向溢出，390 px 验证中文全文命中与详情跳转、展墙/灯箱与足迹下拉。手机宽度是 Chromium 视口验证，非实体手机或 Safari 测试。体积仅是本地构建，不代表线上体验指标。

## 上线和回滚

1. 先确认原型、版权清单和允许公开的示例条目（或替换后再验收），记录生产 `main` SHA、当前 Pages 部署记录及发布开关。正式内容等待所有者批准。
2. 将开发分支代码提交用于 PR，要求 Actions 的类型、构建及静态探针通过。分支和 PR 不满足 Pages 发布条件，即使开关为 true 也不能发布。
3. 获得所有者对最终提交的明确批准后，建议 **Squash merge** 归一为一笔发布变更，保留已有 main 历史。保持 Pages Source 为 GitHub Actions；不改巡检任务。main + 非 PR + `BLOG_PUBLISH_ENABLED=true` 才上传 Pages 产物与部署。待匿名 HTTPS 回归通过后，再记录提交和 run，并按需打发布标签。
4. 出现回归：先区分 Actions 错误与实际用户访问问题。用新提交 revert 该次 squash 发布变更（若是 merge commit 须以父 1 revert），不强制推送；验证源树复原和生产启动后，再对首页、原文章、健康 JSON 和 404 复测，记录回滚 run。切换发布开关为 false 只禁止后续发布，不撤销已上线版本，不能当作回滚。未在生产实际执行本阶段回滚。
