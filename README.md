# 个人博客

Astro 静态博客，当前内容是部署演示。发布与恢复见 [运维手册](docs/OPERATIONS.md)。

## 本地使用

使用 .nvmrc 的 Node 版本。安装仅在项目目录生成 node_modules，不要求全局安装。运行：

```sh
npm ci
npm run check
npm run dev
```

使用终端显示的本地地址。npm run check 先生成 dist，再校验重点路由和元数据。在本地开发机可另用测试依赖运行浏览器验收脚本；它不是应用依赖。

文章：在 src/content/posts 放英文短文件名的 Markdown，填写 title、description、date、published。published 缺省为 false；它只控制站点生成，不会让公开仓库的源码私有。真实未公开草稿必须放在仓库外。已批准的公开内容才可以推送到公开仓库。
