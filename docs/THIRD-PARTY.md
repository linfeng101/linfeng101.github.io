# 上游版权、署名与替换清单

- 主题：OwenCedaric / Growing Galaxy，[starter 固定提交](https://github.com/OwenCedaric/GrowingGalaxy/tree/70282f77446d773ff856bdced2cb800b17f67dce)，Git 时间 2026-10-22。该树的英文、中文 README 都声明 MIT，未提供独立 LICENSE；依该明示的代码许可保留版权和标准 MIT 条款于 `LICENSE.upstream`，并在网站页脚链接到上游。未把模板文章、素材和站主资料视同 MIT。
- React Bits 风格的 UI 实现：上游含若干同名组件。移除未使用的 `src/components/reactbits/` 重复副本；留用动效随此个人站点分发，不独立分发或出售作组件包。保留 [React Bits 原许可](https://github.com/DavidHDev/react-bits/blob/b636185b1103487e969d9ad437e5d45ab5a1735f/LICENSE.md)（MIT + Commons Clause）于 licenses。未使用的 SVGRepo 草叶及纸飞机不随本分支分发。
- 文章：不迁入上游三篇示例及其图。当中一篇另标 CC BY-NC 4.0；其余正文也不按代码许可复用。沿用 v0.1.0 的部署演示文，增加一篇明确标为试用的 MDX。
- 照片和标识：不迁入 Pexels/Unsplash 热链、原站图标或来源未标明的缺省位图。以原创本地 SVG 样片及占位替代；展签注明「原创数字图形 · 非实拍」。
- 地图：不迁入来源和再分发条件未独立确认的 PBF、远程瓦片、地址查询和 Overpass 请求。保留足迹交互、地点参考坐标和详情路径；演示线网和路线均为本地算法生成，不是 OpenStreetMap 数据，也不代表真实出行。若之后启用真实地图，须另定数据来源、使用政策和地图库，落实其署名和再分发条款后再上线。
- 字体：本地构建从锁定的 Fontsource 包加载 Inter 与 Playfair Display，许可为 SIL OFL 1.1，原许可见本目录。字体版权文本会随静态打包保留；其他运行时依赖使用自身许可证，并非统一改为 MIT。Remix Icon 图标从锁定的 `@remixicon/react` 导入；参见 [Remix Icon 许可](https://github.com/Remix-Design/RemixIcon/blob/v4.9.0/License)。
- 数学排版及其随包字体：保留 KaTeX 0.19.0 及 [KaTeX 字体生成项目](https://github.com/KaTeX/katex-fonts/blob/master/LICENSE) 的 MIT 许可。
- 动画运行时 GSAP 3.15.0 为 GreenSock 软件，遵守 [GSAP 标准许可](https://gsap.com/standard-license)；用于本网站运行，不以独立工具或组件包分发。
