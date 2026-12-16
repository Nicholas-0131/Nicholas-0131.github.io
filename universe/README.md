# Atlas Mathematica 数学宇宙

## 预览与访问

网站保持静态文件结构。使用任意支持 ES 模块的 HTTP 服务器，或在网站根目录运行以下命令。自带工具使用 Node.js 22.7+，无需 npm 安装。

```sh
node universe/tools/serve.mjs
node universe/tools/validate.mjs
```

在另一个终端运行校验。预览服务只监听 [本机 4173 端口](http://127.0.0.1:4173/)，可传入其他端口号。按 Ctrl+C 停止。静态部署时请带上整个 universe 文件夹，包括 JSON 与许可文件，同时保留根目录的 atlas-links.js、atlas-links.css。ES 模块需要正确的 JavaScript MIME 类型。直接打开 file URL 时仅保留入口和原主页。

- 滚轮向下、向上滑动、空格或点击底部入口可进入主页。主页导航的 ✧ 可返回。直接链接 `index.html?lang=zh#homepage` 可跳过星图，`#universe` 可覆盖直达偏好。
- 星图右上角的 CV 链接保留当前语言。首次进入星图时，左下角的「✧ 我的研究」在开场后高亮 3 秒，复用 `atlas.seen` 记录。点击可查看五项研究和工作台。直接链接 `index.html?lang=zh#star=frontier` 也可定位到该节点。将 `frontier` 换成其他节点的 `id` 即可分享对应星点。跳转到星点会退出时间轴并清除之前的筛选。
- 进入主页时星点先向几何学靠拢，随后在 1.36 秒内过渡至球面测地线图。可在插图上拖动或用方向键旋转。左右按钮切换六个模型，图名链接到研究页，星形图标返回对应星点。深色为首次访问的默认主题，手动选择的浅色偏好会保留。
- 图注下方的自动轮播默认关闭。打开后每 12 秒切换一图，与自转开关分开控制。图形离开视区或标签页隐藏时暂停计时，手动切换或旋转会关闭轮播。
- 主导航「工作台」通往公开数学工具。`#star=convex-kakeya` 等星点可直接参加几何挑战，热方程和波动方程星点可进入 PDE 模拟器。「研究」子菜单保留研究方向、当前项目和凸 Kakeya 研究介绍。
- 笔记页按主题筛选并保留原有时间顺序。例如 `blog.html?lang=zh&topic=geometry` 只展示几何相关内容。添加文章时在列表的 article 元素设置 `data-topics`，从 `geometry`、`analysis`、`pde` 中选取适用值并用空格分隔。
- 点击恒星或标签打开资料。双击、点搜索结果或点资料中的相邻节点可飞行。拖动可旋转并中止飞行，Ctrl 加滚轮或双指缩放。探索模式中普通滚轮也用于缩放。Esc 逐层退出，Home 复原。
- 按 / 或点击放大镜可搜索，也可从空搜索框下的列表进入演示、个人研究、路径和六条路线。使用 Tab 和回车操作按钮，焦点在星图时方向键可旋转，+ 和 - 可缩放。
- 筛选会约束搜索与邻接列表。路径在符合条件的边上双向遍历，优先找具体关系，必要时再允许学科归属。箭头保留原方向。跨越一条关系不表示已证明推论。
- 时钟按钮展开时间轴。人物按代表性活跃期、著作按成书或出版年代，概念和分支按发展时期，定理按相关结果的代表年代定位。历史猜想从提出时出现，解决年份之后显示已解决及证明关系。资料正文保留今天的叙述。年代多为约数，不能据此断定发现优先权。
- 设置可开关音效、轻量模式、下次直达。沿用原站 lang 和 theme，新增本地键仅为 atlas.seen、atlas.sound、atlas.lite、atlas.direct。无追踪代码。星体大小用于显示层次，不代表人物排名。

## 文件与运行机制

| 文件 | 用途 |
| --- | --- |
| ../index.html、entry.js | 独立全屏入口、原站锚点、键盘与转场。数据或渲染失败时仍可进入主页 |
| figures.js、figures.css、points.svg | 交互插图、图注与主页背景。图号按 models 数组顺序生成，后两列分别对应研究页锚点与星点 id |
| ../atlas-links.js、../atlas-links.css | 研究、工作台、笔记与星点之间的双向链接。增加文章时同步更新 notes 的文件名、三语标题与节点数组，文章页引用这两个文件 |
| atlas.css、atlas.js、icons.js、locales.js | 响应式界面、筛选、音效、历史、路线和三语控件。复用原站 site:language 事件 |
| graph.js | 数据清单、关系索引、搜索、筛选、路径和演示清单 |
| engine/layout.js | 确定性空间位置、局部避让、相机、透视投影 |
| engine/stars.js、nebula.js | Three.js 批量点云和程序化星云。独立 Worker 在首次加载时生成多尺度纹理 |
| engine/renderer.js | 与点云同视角的三维节点和连线在 Canvas 上绘制，处理标签、命中、手势与离屏暂停 |
| visualizations/labs.js | 按需载入的十个数学实验。曲面使用参数化网格与深度排序 |
| vendor/ | Three.js r180 的 ES 模块裁剪包、KaTeX 0.16.25 与本地 WOFF2 字体，随附上游许可 |
| tools/ | 本地静态服务器与数据校验器，生产访问不依赖 Node |

移动端默认轻量渲染。常规背景为 36,000 个三维点，轻量模式绘制 12,000 个，视野只包含其中一部分。无 WebGL 2 时用 Canvas 星空，保留透视计算与节点操作。减少动态效果时跳过开场和飞行插值。原站的 Google Fonts 与研究页 MathJax 仍按原方式联网。星图、KaTeX 脚本及公式字体由本站提供。

## 增补内容

每个数据文件都是 UTF-8 JSON 数组。先决定一个稳定、唯一的小写英文 ID，用连字符连接。向已有数组添加记录即可，新增文件时才需在 graph.js 的 catalogs 或 networks 注册。

1. 新数学家放进 [mathematicians.json](data/mathematicians.json)，可参照 riemann。填写生卒期或可考活动期 life、活跃年 year、多语姓名、别名、代表工作、来源。涉及当代成果优先核查作者论文、研究机构及国际数学联盟资料。
2. 新定理放进 [theorems.json](data/theorems.json)，参照 stokes。陈述要包含假设，status 使用 established。formula 写无美元符号的 LaTeX，在 JSON 中反斜杠要写两次。演示的入口另在 graph.js 的 demos 与 visualizations/labs.js 中注册。
3. 概念放进 [concepts.json](data/concepts.json)。猜想及问题放进 [conjectures.json](data/conjectures.json)，按版本分别填写 open、partial 或 solved。已解决时 year 表示提出年代，solvedYear 表示解决年，补充证明者和文献。证明记录出现时间不能早于解决年。定理库也可像费马大定理一样使用 solved。
4. 在 [disciplines.json](data/disciplines.json) 增加分支时填写父学科 fields。只有独立星系才填写十六进制 color 和中心 center，前两项是从屏幕中心向右、向上的相对偏移，第三项是深度。
5. 著作及个人项目在 [library.json](data/library.json)，类型分别为 book 和 research。研究来源写研究页相对地址与已存在的锚点，三语正文需以站主提供的内容为准。凸 S-Kakeya 条件为逐角度存在平移，不要求连续选择。
6. 在 [relations.json](data/relations.json) 写跨主题边。其余按内容分在 contributions、bridges、people-relations、concept-relations、theorem-relations。每条边用 source、target、type 和三语 description，特定事件可加 year。用两端条目列出的文献核对关系，需要时在条目补充专门来源。fields 中每个学科会自动产生 BELONGS_TO，不要重复手填。
7. 在 [journeys.json](data/journeys.json) 填三语 name 和顺序数组 steps。相邻两站须有真实的直接关系，可逆向浏览。运行校验后，在浏览器三种语言下查看新条目、公式、时间切片、跳转和窄屏排版。

公共字段包括 id、type、name、description、fields、year、importance、sources。name、description 都要有 en、zh、ja。aliases 为可选字符串数组。公元前年份用负数，不使用 0 年。fields 的第一项决定主要位置，其他项允许跨学科检索。importance 为 1 至 10 的显示取舍值。sources 可用原始论文或机构链接、教材作者与书名、站内研究锚点。搜寻相邻节点时，详情中 → 表示当前条目为源，← 表示当前条目为目标。

| 关系 | 从 source 指向 target |
| --- | --- |
| GENERALIZES、SPECIAL_CASE_OF | 一般结论到特例、特例到一般结论 |
| PREREQUISITE_OF、IMPLIES、APPLIED_TO | 基础到依赖它的结果、前提到推论、工具到应用对象 |
| PROVED_BY、INTRODUCED_BY | 成果到证明者、对象到提出者 |
| CONTRIBUTED_TO、HISTORICAL_INFLUENCE | 作者到贡献对象、历史影响的来源到接受者 |
| RELATED_TO、BELONGS_TO | 有解释的联系、节点到学科 |

## 来源、校验与边界

节点中的 sources 是索引。人物主要参考 [MacTutor](https://mathshistory.st-andrews.ac.uk/Biographies/) 和原始论文。核心数学条目参考 Lee、Rudin、Evans、Schneider 等教材和大学讲义。可对照 [广义 Stokes 讲义](https://math.jhu.edu/~brown/courses/s19/Lectures/Lecture25.pdf)、[Clay 的庞加莱猜想页面](https://www.claymath.org/millennium/poincare-conjecture/)、[王虹和 Zahl 的三维结果](https://arxiv.org/abs/2502.17655)及[全维预印本发布说明](https://github.com/openai/math/blob/main/history.md)。预印本主张与已经确立的低维结论在描述中分开记录。后续需随文献进展复核。

首版有 434 个节点、523 条具备独立说明的关系、750 条由 fields 产生的学科归属、251 个公式和 6 条路线。校验器检查结构、引用、三语、状态与时间约束，并用 KaTeX 严格解析公式。它还验证路线、部分检索与 Stokes 方向。不会联网检测每个链接，无法代替逐条文献考证、翻译审定或数学证明。

十个实验使用具体实例。例如 Gauss–Bonnet 取单位球冠，Stokes 取向上的抛物面和一形式 x dy，凸挂谷用高为一的等边三角形，中心极限定理比较重复抛硬币的标准化均值和正态密度。数值近似和图示不代表一般定理的证明。

