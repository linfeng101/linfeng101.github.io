# 博客开发、验收与发布规范

## 起点与权限

- 首个迁移候选为 `phase03/growing-galaxy` 上的 Growing Galaxy starter 版本，`package.json` 标记 `0.2.0`。候选版本号不代表已打标签或发布。迁移前的生产基线是 `main` 的 `e4a84d744f14b8a0bfd242f6701dc1559293d39c`，文件树与 `v0.1.0` 一致。实际发布前以 GitHub Pages 上最近一次成功部署及对应 SHA 为准。
- 可自主开发、排查、离线预览和做非破坏性测试。正式发布内容、生产变更、扩大权限、产生费用须站主明确批准。公开仓库的分支、提交历史和 PR 也可能公开；即使 `published: false`，也不要把未获准公开的原稿、私有资料、凭据或个人信息放进仓库。
- [迁移验收](PHASE03-GROWING-GALAXY.md)、[第三方素材与许可](THIRD-PARTY.md)、[运维手册](OPERATIONS.md)分别记录本次迁移范围、第三方材料和既有运维约定。

## 1. 开发与本地检查

使用 `.nvmrc` 指定的 Node.js `24.22.3` 和 `package.json` 指定的 pnpm `11.25.0`。CI 执行锁定安装，不使用 npm lockfile。新任务从已核对的基线分支开始，避免混入无关修改。

```sh
node --version
pnpm --version
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
pnpm test
bash scripts/smoke.sh --dist dist
git diff --check
```

- `pnpm run dev` 用于快速迭代；完成构建后用 `pnpm run preview` 验收静态产物及 Pagefind。`dist/` 和本地依赖不提交。
- 更新依赖时同步更新 `pnpm-lock.yaml`，再做一次锁定安装和全套检查。运行 `pnpm audit --prod`，记录实际公告和处置，不将零条公告等同于安全审计通过。
- 提交前核对变更和拟公开历史、内容、素材版权与署名；更新 [变更日志](CHANGELOG.md)。如某个检查无法执行，记录原因和影响，不把未执行写成通过。

## 2. PR 与人工验收

在分支或隔离预览中测试。公开分支或 PR 仅包含已同意公开的材料；预览可用不构成上线批准。PR 写清目的、影响、固定候选 SHA、测试记录以及回滚方案；更新候选后重新跑相关检查。

| 检查面 | 应看到的结果 |
| --- | --- |
| 兼容性 | `/`、`/posts/`、`/posts/hello/`、`/blog/hello/`、`/about/` 可直达；文章刷新仍显示正文。旧文章地址保持可访问。 |
| 阅读与导航 | 桌面、320 和 390 px 视口可操作，无横向溢出；检查键盘焦点、主题、公式和返回路径。视口模拟不等同于实体设备测试。 |
| 新模块 | 搜索页能命中中文「参数轨道」和英文 `heliotrope` 正文；图集模式、灯箱及键盘退出，足迹筛选、详情与回跳正常。 |
| 产物 | RSS 包含条目，Sitemap 分组可读，Pagefind 索引非空，健康 JSON 含服务标记。未存在的路径应返回 HTTP 404 并显示站点 404 页面；静态文件检查不能代替 HTTP 状态检查。 |
| 发布准备 | 记录候选 SHA、PR 和 Actions 链接、人工验收范围及未测项；固定当前生产 SHA 和最近成功部署以便回退。 |

## 3. CI 与正式发布

`Build and publish blog` 在针对 `main` 的 PR、`main` 或 `phase03/growing-galaxy` 的 push、手动触发时运行。其他开发分支的 push 不会单独触发；可通过目标为 `main` 的 PR 运行构建。构建使用固定 Node/pnpm 和冻结锁文件，依次运行 `check`、`build`、`test` 和 `--dist` 检查。

**上传 Pages 产物和部署同时满足三项门槛**：引用为 `refs/heads/main`、事件不是 `pull_request`、仓库变量 `BLOG_PUBLISH_ENABLED` 精确等于 `true`。部署还要等待构建成功，并在 `github-pages` 环境串行执行。分支 push、PR 和非 `main` 的手动执行不能部署；`main` 的 push 或手动执行在开关打开时会部署。此技术门槛不代替站主批准。

1. 确认站主明确批准将指定候选和其中内容部署到生产。评审候选更新后，重新确认新变更是否在批准范围内。开关已打开时，合入 `main` 即可触发发布；不可先合并再等批准。
2. 确保 Pages Source 是 GitHub Actions，核对生产 SHA 与发布开关。建议对迁移 PR 使用 squash merge，便于一次回退。没有明确批准时不改变 `main`、Pages 或发布开关。
3. 跟踪对应 Actions run，确认部署任务与匿名 HTTPS 冒烟通过。部署任务执行 `scripts/smoke.sh --migration`，会验证旧路由、新模块、RSS、Sitemap、Pagefind 及自定义 404。另在未登录浏览器确认文章直达刷新、样式及关键交互；记录生产 URL、run 链接、发布 SHA、验收时间和结果，通过后再按需打标签。

## 4. 回滚与日常健康

- 发布失败先区分工作流失败与线上实际故障，检查当前可见 SHA/版本和日志。需要恢复时，基于当前 `main` 建立回滚变更，用 `git revert <发布提交SHA>` 还原 squash 发布；如为合并提交，确认第一父提交为发布前基线后使用 `git revert -m 1 <合并提交SHA>`。按回滚目标版本的构建规范验证，不强推或覆写历史。
- 回滚仍是生产变更，需站主批准后合并并观察新部署。若 `main` 同时有后续变更，先检查回滚差异，不误删其它修复。按回滚目标复测匿名 HTTPS、首页、原文章直达、健康 JSON 与 404，并记录恢复 SHA 与 Actions run。
- `BLOG_PUBLISH_ENABLED=false` 禁止后续 Pages 发布，也会使该 GitHub 健康任务跳过；它既不会下架已上线版本，也不会取消已经排队的部署。暂停或恢复发布开关需先确认影响。
- `Public blog health` 每日计划在 02:23 UTC 运行，也支持手动执行；其任务仅在 `main` 且同一发布开关为 `true` 时运行。常规探针只检查首页、旧文章列表及直链、关于页、健康 JSON 和 HTTP 404，兼容迁移前后的版本。独立巡检保持运行；异常复测确认后报故障及恢复，周报记实际执行、发现、处理及建议。

## 5. GitHub 长期授权

- 首选 GitHub App 持久安装：在 GitHub 安装表单选择 **Only select repositories**，仅选择 `linfeng101/linfeng101.github.io`。不可使用 **All repositories**，不读取 App 所需但本项目不用的账号资料。新增账号级权限需要站主先知情同意。站主可以在 GitHub 的 **Settings → Applications → Installed GitHub Apps** 管理或撤销安装。
- 用一次真实开发分支写入、PR 创建、Actions 结果读取验证连接；能读公开仓库或 GitHub 显示用户为 admin，不等于当前连接有写权。若继续返回 403，记录失败而不是用账户级 CLI OAuth 绕过。可另选由站主管理、带有效期且仅限本仓库的授权；不要在对话、仓库或项目文档中存放凭证。
- GitHub 授权是技术权限，不包含合并、部署或改变生产配置的业务批准。后续只在当前授权范围内使用。不要为测试权限而修改 `main`。
