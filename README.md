# Nicholas Shu — 三语个人学术网站源码

纯 HTML、CSS、JavaScript 静态网站，无构建步骤。

## 使用

首页包含全屏三维星图 **Atlas Mathematica**。请通过 HTTP 静态服务器预览，保留 `universe/` 目录结构。直接双击 `index.html` 可进入原主页，浏览器在 file 协议下会限制星图的模块及 JSON 加载。

本地可用 Node.js 22.7 或更高版本，在项目根目录运行 `node universe/tools/serve.mjs`，打开 [本地预览](http://127.0.0.1:4173/)。使用 `node universe/tools/validate.mjs` 检查数学数据。详见 [星图操作与维护说明](universe/README.md)。

页眉语言选择器支持中文、English、日本語。选择会保存到浏览器，站内链接同时携带 `lang` 参数，例如：

- `index.html?lang=ja`：日语首页
- `cv.html?lang=ja`：日语履历书
- `cv.html?lang=en`：英文简历

## 公开数学工作台

运行 `node universe/tools/serve.mjs` 后打开 [中文工作台](http://127.0.0.1:4173/workspace.html?lang=zh)。五个工具均可免登录使用。站点按原结构部署，保留 `workspace.html`、整个 `workspace/`、`universe/data/` 和 `universe/vendor/`（含字体及许可证）。浏览器直接打开本地 HTML 时会限制模块加载。

| 入口 | 用法 |
| --- | --- |
| `workspace.html#kakeya` | 拖动顶点或用方向键调整凸多边形。通过最小宽度检验单位线段的逐方向覆盖，独立于角度滑块的采样。 |
| `workspace.html#formula` | 编辑一条 KaTeX 支持的数学表达式，复制代码或导出透明背景的 SVG、PNG。导出时按需加载 `workspace/formula-fonts/` 中的字形轮廓。中日文等额外字符使用系统字体。 |
| `workspace.html#dictionary` | 搜索三语名称和别名，按学科筛选，复制名称或 LaTeX。复用星图数据，并由 `workspace/basics.js` 补充基础词。链接末尾可加词条 ID，例如 `#dictionary/geodesic`。 |
| `workspace.html#pde` | 手绘初值或选择预设，比较一维热方程和波动方程。区间两端固定为零，波动方程初速度为零。 |
| `workspace.html#paths` | 五条路线各含四道练习。内容在 `workspace/courses.js`，各站用星图节点 ID 对应术语。可直接进入 `#paths/convex` 或 `#paths/equations` 等路线。 |

学习进度保存在当前浏览器的 `workspace.lessons.v1`。公式草稿和实验参数仅在当前页面存续，切换语言和工具时会保留。私人研究区沿用外部登录入口，公开工具不读取研究记录或附件。`kakeya.html` 保留项目定义、挑战入口和折叠的私人研究链接。

正式域名上的两项操作会自动发送结果。访客手动调整出可行的凸多边形后，发送顶点坐标供服务端重新计算面积。标记练习完成时发送练习编号，取消标记只修改本机进度。页面会显示上传范围和状态。公式原文、词典查询、模拟器手绘曲线和浏览器标识均不在上传内容中。本机预览不发送记录，网络失败时仍能继续使用工具。

[站主结果页](https://nicholas-math-results.youngflute8193.chatgpt.site/) 与研究资料分开部署，使用 ChatGPT 登录并由服务端校验账号。只展示近 30 天的有效图形与练习完成次数，读取和写入时清理过期记录。统计以操作为单位，同一人可产生多条记录。匿名写入只做来源、格式、几何条件和请求频率校验，不能据此辨别真实身份或用于正式排名。

用 `node workspace/validate.mjs` 检查词条和练习的三语完整性、星图引用、公式、字形映射与页面导航。星图数据校验仍使用 `node universe/tools/validate.mjs`。

## 文件

- `index.html`：首页
- `about.html`：个人介绍
- `research.html`：研究介绍
- `blog.html`、`posts/*.html`：博客列表和文章；日语版包含数学文章正文，保留原有公式
- `contact.html`：联系页
- `cv.html`：中文、英文、日文 HTML 简历
- `cv-source.tex`：按用户提供内容更新的英文 LaTeX 简历源代码；可用 XeLaTeX 编译，字体为 TeX Gyre Termes
- `cv-sources/zh/main.tex`、`cv-sources/en/main.tex`、`cv-sources/ja/main.tex`：同步新增奖项后的三语 LaTeX 源码；对应的中、英、日 CV 压缩包也已更新
- `style.css`、`script.js`：全站样式与交互
- `image/`、`favicon.jpg`、`posts/*.pdf`：原有图片与阅读材料

## 简历内容

HTML 简历已按提供的 LaTeX 内容更新，包括科研开始时间为 2026 年 9 月、丘成桐数学夏令营年份为 2023、个人主页链接为 https://nicholasshu.com。
新增荣誉：2026 年中国科学技术大学 Robogame 比赛第一名、2025 年 CMC 数学竞赛省二等奖、2025 年学校九章杯三等奖；已同步三语 HTML 和 LaTeX 源码。
“下载简历”按钮保留在姓名右侧，点击后选择中文、英文或日文 PDF。

2026-11-08：已同步更新三语 HTML、LaTeX 源码及中英日 PDF：发表情况移入列表，删除 2023 年以前的奖项，教育背景移除高中并补充数学与物理课程，网站显示为 My Website:nicholasshu.com，新增计划参加 2026 年 11 月 20–22 日深圳 Riemann200 会议。PDF 使用 XeLaTeX 编译；中文使用 Windows 字体集，日文使用 Yu Mincho / Yu Gothic，西文使用 TeX Gyre Termes。学术论文 PDF 未改动。

## 维护

各页使用 `data-lang="zh"`、`data-lang="en"`、`data-lang="ja"` 分别保存三语内容，页面标题通过 `data-title-*` 设置。
简历专用样式与 HTML 放在同一文件中，避免旧共享 CSS 缓存导致排版失效。更新共享样式或脚本时，同时更新各 HTML 引用中的版本参数。

Google Fonts 与 MathJax 使用原有在线加载方式；首次显示字体和公式需要网络连接。

## 2026-10 英文博客与视觉更新

- 五篇 Evans 阅读笔记已补齐英文正文、例题、公式和推导说明，第一篇博客也补齐英文内容。博客列表使用具体主题标题，并标识 PDF 阅读材料。保留原有 `Evens` 文件名以兼容旧链接，展示名称统一为 Evans。
- 英文正文是整理补写版：修正了热核指数、非齐次项、球面平均半径等明显笔误，并补充 Harnack 不等式的非负条件、热方程最大值原理的时间方向和唯一性所需条件。中日文原正文与原 PDF 未做全面数学校订或重新翻译。
- 相关公式交叉参考：[Stanford 热方程讲义](https://web.stanford.edu/class/math220b/handouts/heateqn.pdf)、[高维波动方程讲义](https://web.stanford.edu/class/math220a/handouts/waveequation3.pdf)。主要内容仍依据站内原始读书笔记整理。
- 首页改用暖白／深绿视觉、SVG 动态几何图形、鼠标视差和滚动入场。动画可暂停，系统启用“减少动态效果”时自动降级；无 JavaScript 时正文仍可见。
- 文章增加可折叠目录与阅读进度；目录随中文、英文、日文切换重建。移动菜单支持 Escape 关闭。
- 所有页面的共享资源版本更新为 `20261022-refresh1`。仍为纯静态网站，无构建依赖。
