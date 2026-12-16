# Nicholas Shu — 三语个人学术网站源码

个人主页由 GitHub Pages 直接发布。证明工坊的 AI 请求由独立托管的后台处理。

## 使用

首页包含全屏三维星图 **Atlas Mathematica**。请通过 HTTP 静态服务器预览，保留 `universe/` 目录结构。直接双击 `index.html` 可进入原主页，浏览器在 file 协议下会限制星图的模块及 JSON 加载。

本地可用 Node.js 22.7 或更高版本，在项目根目录运行 `node universe/tools/serve.mjs`，打开 [本地预览](http://127.0.0.1:4173/)。使用 `node universe/tools/validate.mjs` 检查数学数据。详见 [星图操作与维护说明](universe/README.md)。

页眉语言选择器支持中文、English、日本語。选择会保存到浏览器，站内链接同时携带 `lang` 参数，例如：

- `index.html?lang=ja`：日语首页
- `cv.html?lang=ja`：日语履历书
- `cv.html?lang=en`：英文简历

## 证明工坊 · ProofLab · 証明工房

[在线使用](https://prooflab.nicholasshu.com/?lang=zh) · [网页源码](prooflab/) · [AI 后台与测试](prooflab/server/hosted/README.md)

从个人主页点击 [证明工坊](https://prooflab.nicholasshu.com/?lang=zh)，在输入框写下命题并点「生成证明」。默认使用 DeepSeek Flash，访客无需登录、安装软件或选择模型。可点「阅读完整证明」查看全文，也可以点某一步查看理由和追问。打开内置示例和查看已保存项目不消耗额度。练习时请求 AI 提示会计入额度。

- 多问题默认展示完整解答，支持在目录中切换小问、暂停和复制。支持两层连续编号，最多 12 个小问。每问分别发送完整题干、当前小问和能放入上下文的前文解答。查看或切换已生成的答案不消耗请求。在此页面中再次提交相同题目和设置，会保留上一份分问解答中已完成的部分，刷新页面后不再保留。
- 假命题会尽量给出原命题的反例、一种修正方法和相应证明。若只有反例可用，会明确说明。对于已核对的流形边界和变上限积分题，页面可直接显示内置结果。遇到网络中断、超时或回答不完整，生成时会自动精简重试至多一次。每问和每次实际重试均占用在线额度。限额用完时停止发送。
- 生成时会向 DeepSeek 发送原始命题、条件、偏好和界面语言。识别出的常用数学写法会作为可选释义单独发送。没有匹配内置题型的命题也会发给模型。追问还会发送相关证明步骤和问题。请避免输入个人信息。生成证明图前会检查依赖结构及公式。若模型给出文字解答，或步骤无法组成合格的图，页面会保留可读回答，供阅读和复制。AI 草稿仍需核对数学推理。
- 证明和追问共享全站每天 100 次在线请求的额度，北京时间零点重置。每个地址每分钟最多 6 次。发往模型的请求即使取消或失败也预留一次。后台只为限流记录请求时间和当日地址摘要。证明库按浏览器和域名保存。如果之前使用[个人主页旧地址](https://nicholasshu.com/prooflab.html?lang=zh)或[原托管地址](https://nicholas-prooflab.youngflute8193.chatgpt.site/?lang=zh)，可以在那里导出 JSON，再在新域名导入。
- 如果在线服务暂不可用，程序会自动尝试内置推导，保留原题且不会自动重复扣费。选择「更多例题」可查看三语示例。内置推导只覆盖部分命题和写法。
- 维护站点时只在托管后台将 `DEEPSEEK_API_KEY` 设为密钥，改动后重新部署。可选的本机调试服务通过 `ProofLab.cmd` 启动，仅监听本机地址。它使用 Windows 账户单独加密保存的密钥，调试调用不经过公开服务配额。不要把密钥写入网页或源码。
- 拓扑流形示例「对于连通拓扑流形 M 和任意两点 p,q，证明存在同胚使得 f(p)=q」默认采用无边界约定，给出局部坐标球构造和轨道证明。支持中英文混写的自同胚简称，如 `autohomeo` 和 `self-homeo`。若明确允许边界，则以闭区间的端点和中点为反例。
- 零阶德拉姆上同调取实系数，不要求紧支撑。例如输入 `H^0_{dR}(Z)无穷维`，默认将 Z 解释成离散整数集。若 Z 是自定义流形，请写出条件，例如「设 Z 是有三个连通分支的光滑流形，求 H^0_{dR}(Z) 的维数」。未给分支数的一般流形会得到维数判据。
- 可以试试「设 A,B 是同阶可逆方阵。证明 AB 可逆，并求其逆矩阵。」「证明 (a+b)³=a³+3a²b+3ab²+b³」「证明 A∩(B∪C)=(A∩B)∪(A∩C)」。命题逻辑和集合运算最多使用四个字母，混用并集和交集请加括号。
- 对部分错误命题，程序会给出具体反例。题意或已知条件无法识别时，页面会保留输入，提供可参考的写法。限制证法、坐标或定理时，本地规则会暂停。在线生成会将限制一并发送给 DeepSeek。

- 打开示例时默认展示**证明图**，也可选**练习**。前者展示证明图，后者从已知条件和目标开始。点击节点查看详情。在手机上通过底部标签切换命题、画布和详情。
- 可选填的已知条件每行一条。用 `$...$` 输入行内数学。MathGuide 供自行练习，首段为命题，额外段落会另存为参考草稿。
- 从节点下缘圆点拖到目标创建依赖，也可在编辑框勾选共同前提。Shift 拖动画布可框选。快捷键包括 N 添加节点、H 提示、F 适应画布、Ctrl+Z 撤销和 Ctrl+Shift+Z 重做。结构检查会指出未连接或未完成的步骤，无法判定数学真伪。
- 六道示例的前四级提示为预写内容。练习时主动选择完整解答才加载对应的参考脚本。静态文件是公开学习材料，不适合作为保密考试题库。
- 节点旁的「手动 AI 辅助」是可选的外部工具导入功能。生成整图时导入新的项目，细化步骤时先预览局部变更。外部模型的数学结论和提示等级需自行核对。
- 证明库保存在当前浏览器的 IndexedDB 中。不同站点、端口和本地文件的存储可能互不相通。清理浏览数据或更换浏览器前，请分别导出需要的版本。JSON 备份和导出的 LaTeX 仅包含当前版本。完整 TeX 文档可用 XeLaTeX 编译，中文使用 Fandol，日文使用 Harano Aji。编译前请检查外部导入的公式和命令。

发布时一起保留 `prooflab.html`、`prooflab/` 下的 JS、CSS 和 `solutions/`、共享 `style.css`、`script.js` 以及 `universe/vendor/` 的 KaTeX 资源、字体与许可证。原有 HTML 页眉也需一并更新。样例题设在 `prooflab/examples.js`，各题参考证明在 `prooflab/solutions/`。每个节点的 `from` 数组列出共同所需的前提 ID，边始终从前提指向推论。不同证法可通过复制项目分别保存。

如需将网页和解题接口一起迁移至独立服务器，可使用[独立部署说明](prooflab/server/standalone/README.md)。生成的部署包不含密钥和运行数据。正式切换前须协调新旧服务的每日计数。

运行 `node --test prooflab/server/deepseek-test.mjs` 和 `node prooflab/ai-result-test.cjs` 检查接口与回复解析。测试使用模拟数据。运行 `node prooflab/sections-test.cjs` 和 `node prooflab/integral-test.cjs` 检查小问拆分与积分反例。运行 `node prooflab/validate.mjs` 检查数学数据、三语、自动推导、图和导出。可选的 `node prooflab/browser-test.cjs` 端到端测试需要 Playwright 和 Chromium。可通过 `CHROME` 指定浏览器路径，设置 `PROOFLAB_URL` 为本机的完整页面地址可同时测试 HTTP 访问。浏览器测试会拦截外部请求并检查本地文件和网站访问两种方式。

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
