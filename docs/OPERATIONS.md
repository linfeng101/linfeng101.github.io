# 发布和运维手册

## 首次上线

1. 所有者确认公开仓库、随包源文件及示例内容。目标仓库为个人账号 linfeng101 下的 linfeng101.github.io。若已有同名不可见仓库，先确认权限和现有用途，不覆盖。
2. 创建空仓库后推送经审阅的提交。仓库 Settings → Pages → Build and deployment → Source 选 GitHub Actions。由有权限的所有者执行，或用其授权的个人 GitHub 会话执行。不索取 PAT、密码或验证码。
3. 在变量未设置时先确认 Actions 的 build 完成、deploy skipped。所有者确认首发后，在仓库 Actions variables 设置 BLOG_PUBLISH_ENABLED=true，在 main 手动触发 Build and publish blog。
4. 确认部署成功；在未登录会话检查 HTTPS、首页、文章直达与刷新、404、CSS、health.json。记下 URL、Actions run 链接、提交号、日期。手动跑一次 Public blog health，确认无成本监控可用。
5. 之后用分支和 PR：代码审阅、构建测试、公开内容由所有者批准，合并后自动构建与发布。技术运维不等于获得发布新内容的许可。

## 日常巡检

- 检查首页和示例文章标记、健康 JSON、404；故障连续复测后只报故障与恢复。首次上线后配置一个独立来源的巡检，避免 GitHub 无活动暂停定时工作流时悄悄失去监控。
- 构建失败：先看 Actions 中失败阶段，修复或回退；不要在未验证时重新发布。
- 发布回归：不要强推。用新提交 revert 有问题的变更，经检查后部署；部署后复测。保留公开内容批准边界。旧 commit as-is 不能通过点旧工作流版本绕过当前的批准范围。
- 若必须先停止后续发布，将 BLOG_PUBLISH_ENABLED 改为 false；这不会下架已发布站点。暂停/撤站前先确认影响，取消已排队或在运行的部署需另行处理。收到泄露报告时，不在聊天或仓库复制敏感值；先请所有者通过授权方式撤销凭证、处理历史。
- 若以后替换示例文章，同步更新自动测试与脚本中的文章探针。提高 Node 或 Astro 版本时，更新锁文件，经过同样验证再合并。
