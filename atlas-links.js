(() => {
  "use strict";

  // Use the same Chinese, English and Japanese labels as universe/data.
  // Only this small subset is needed on reading pages, even when opened offline.
  const topics = {
    "s-kakeya": ["凸 S-Kakeya 问题", "Convex S-Kakeya Problem", "凸 S-掛谷問題"],
    "sphere-poisson": ["球面上的泊松方程", "Poisson Equation on the Sphere", "球面上のポアソン方程式"],
    "differential-geometry": ["微分几何", "Differential Geometry", "微分幾何学"],
    "hodge-theory": ["霍奇理论", "Hodge Theory", "ホッジ理論"],
    "pde": ["微分方程", "Differential Equations", "微分方程式"],
    "sobolev-space": ["索伯列夫空间", "Sobolev Space", "ソボレフ空間"],
    "sobolev-embedding": ["索伯列夫嵌入定理", "Sobolev Embedding Theorem", "ソボレフ埋め込み定理"],
    "convex-geometry": ["凸几何", "Convex Geometry", "凸幾何学"],
    "convex-kakeya": ["平面凸挂谷问题", "Planar Convex Kakeya Problem", "平面の凸掛谷問題"],
    "kakeya-set": ["挂谷集", "Kakeya Set", "掛谷集合"],
    "convex-body": ["凸体", "Convex Body", "凸体"],
    "support-function": ["支撑函数", "Support Function", "支持関数"],
    "curvature": ["曲率", "Curvature", "曲率"],
    "harmonic-function": ["调和函数", "Harmonic Function", "調和関数"],
    "poisson-equation": ["泊松方程", "Poisson Equation", "ポアソン方程式"],
    "laplace-beltrami": ["拉普拉斯–贝尔特拉米算子", "Laplace–Beltrami Operator", "ラプラス・ベルトラミ作用素"],
    "eigenvalue": ["特征值", "Eigenvalue", "固有値"],
    "spectral": ["谱定理", "Spectral Theorem", "スペクトル定理"],
    "wave-equation": ["波动方程", "Wave Equation", "波動方程式"],
    "dalembert-wave": ["达朗贝尔公式", "d’Alembert’s Formula", "ダランベールの公式"],
    "distribution": ["广义函数", "Distribution", "超関数（分布）"],
    "heat-kernel": ["热核表示公式", "Heat Kernel Representation", "熱核による表示公式"],
    "heat-equation": ["热方程", "Heat Equation", "熱方程式"],
    "mean-harmonic": ["调和函数平均值定理", "Mean Value Property of Harmonic Functions", "調和関数の平均値定理"],
    "non-euclidean-geometry": ["非欧几何", "Non-Euclidean Geometry", "非ユークリッド幾何学"],
    "geodesic": ["测地线", "Geodesic", "測地線"],
    "ricci-curvature": ["里奇曲率", "Ricci Curvature", "リッチ曲率"],
    "convolution": ["卷积", "Convolution", "畳み込み"],
  };

  // Each association powers both the inline links and the corresponding star.
  // Research anchors match research.html. Document names match posts/ exactly.
  const interests = [
    ["geometry", ["微分几何与几何分析", "Differential geometry and geometric analysis", "微分幾何と幾何解析"],
      ["differential-geometry", "hodge-theory"]],
    ["analysis", ["椭圆型偏微分方程", "Elliptic PDEs", "楕円型偏微分方程式"],
      ["pde", "sobolev-space"]],
    ["convex-geometry", ["凸几何与 Kakeya 型问题", "Convex geometry and Kakeya problems", "凸幾何と掛谷型問題"],
      ["convex-geometry", "kakeya-set"]]
  ];
  const projects = [
    ["convex-kakeya", ["凸 S-Kakeya 集合", "Convex S-Kakeya sets", "凸 S-掛谷集合"],
      ["s-kakeya", "convex-kakeya", "support-function"]],
    ["minimal-surfaces", ["极小曲面与几何分析", "Minimal surfaces and geometric analysis", "極小曲面と幾何解析"],
      ["curvature", "harmonic-function", "differential-geometry"]],
    ["nonlinear-elliptic", ["非线性椭圆方程", "Nonlinear elliptic equations", "非線形楕円型方程式"],
      ["pde", "sobolev-embedding"]],
    ["sphere-poisson", topics["sphere-poisson"],
      ["sphere-poisson", "poisson-equation", "laplace-beltrami"]],
    ["spectral-geometry", ["谱几何", "Spectral geometry", "スペクトル幾何学"],
      ["laplace-beltrami", "eigenvalue", "spectral"]]
  ];
  const workspace = ["kakeya.html", ["凸 Kakeya 研究", "Convex Kakeya research", "凸掛谷研究"],
    ["s-kakeya", "convex-body", "support-function"]];
  const notes = [
    ["Gidas-Spruck.pdf", ["Gidas–Spruck · 非线性椭圆方程的正解", "Gidas–Spruck · Positive solutions of nonlinear elliptic equations", "Gidas–Spruck · 非線形楕円型方程式の正値解"],
      ["pde", "ricci-curvature"]],
    ["2026-1-16-Evens-1.html", ["Evans 01 · 特征线与基本解", "Evans 01 · Characteristics and fundamental solutions", "Evans 01 · 特性曲線と基本解"],
      ["dalembert-wave", "distribution"]],
    ["2026-1-17-Evens-2.html", ["Evans 02 · 泊松方程与热核", "Evans 02 · Poisson’s equation and the heat kernel", "Evans 02 · ポアソン方程式と熱核"],
      ["poisson-equation", "mean-harmonic", "heat-kernel"]],
    ["2026-1-18-Evens-3.html", ["Evans 03 · 热方程与极大值原理", "Evans 03 · Heat flow and maximum principles", "Evans 03 · 熱方程式と最大値原理"],
      ["heat-equation", "convolution"]],
    ["2026-1-21-Evens-4.html", ["Evans 04 · 能量方法与球面平均", "Evans 04 · Energy methods and spherical means", "Evans 04 · エネルギー法と球面平均"],
      ["heat-equation", "wave-equation"]],
    ["2026-1-22-Evens-5.html", ["Evans 05 · 波的传播与 Hölder 空间", "Evans 05 · Wave propagation and Hölder spaces", "Evans 05 · 波の伝播とヘルダー空間"],
      ["wave-equation", "sobolev-space"]],
    ["Geometric Properties of the Hyperbolic Plane.pdf", ["双曲平面的一些几何性质", "Geometry of the hyperbolic plane", "双曲平面の幾何学的性質"],
      ["non-euclidean-geometry", "geodesic", "curvature"]],
    ["2026-01-01-first-post.html", ["第一篇博客", "First blog post", "最初のブログ記事"],
      ["differential-geometry", "pde"]]
  ];

  const view = ["在数学宇宙中查看", "View in the atlas", "数学宇宙で見る"];
  const references = ["我的研究与笔记", "My research and notes", "私の研究とノート"];
  const projectList = ["我的研究项目", "My research projects", "私の研究プロジェクト"];
  const languages = ["zh", "en", "ja"];
  const language = value => languages.includes(value) ? value : "en";
  const caption = text => '<span class="atlas-caption">' + text + '</span>';

  function forStar(id, lang) {
    lang = language(lang);
    const i = languages.indexOf(lang);
    const links = [];
    function add(href, title, pdf = false) {
      const extra = pdf ? ' target="_blank" rel="noopener"' : '';
      links.push('<a href="' + href + '"' + extra + '>' + title[i] + (pdf ? ' · PDF' : '') + '</a>');
    }
    const frontier = id === "frontier";
    // The two personal stars already have a direct “View project” action.
    if (id !== "s-kakeya" && id !== "sphere-poisson") {
      for (const [anchor, title, ids] of frontier ? projects : [...interests, ...projects]) {
        if (frontier || ids.includes(id)) add("research.html?lang=" + lang + "#" + anchor, title);
      }
    }
    if (frontier || workspace[2].includes(id)) add(workspace[0] + "?lang=" + lang, workspace[1]);
    const lab = "workspace.html?lang=" + lang;
    if (frontier) add(lab, ["数学工作台", "Math workspace", "数学ワークスペース"]);
    if (["convex-kakeya", "s-kakeya", "convex-hull", "width"].includes(id)) {
      add(lab + "#kakeya", ["Kakeya 几何挑战", "Kakeya challenge", "掛谷チャレンジ"]);
    }
    if (["heat-equation", "wave-equation", "heat-kernel", "dalembert-wave"].includes(id)) {
      add(lab + "#pde", ["PDE 模拟器", "PDE simulator", "偏微分方程式シミュレーター"]);
    }
    for (const [file, title, ids] of notes) {
      if (!ids.includes(id)) continue;
      const pdf = file.endsWith(".pdf");
      add("posts/" + encodeURIComponent(file) + (pdf ? "" : "?lang=" + lang), title, pdf);
    }
    if (!links.length) return "";
    return '<div class="atlas-crosslinks">' + caption((frontier ? projectList : references)[i]) + links.join("") + '</div>';
  }
  window.AtlasLinks = { forStar };

  function init() {
    const rows = [];
    function attach(container, ids, prefix = "") {
      if (!container || !ids) return;
      const row = document.createElement("div");
      row.className = "atlas-crosslinks";
      container.append(row);
      rows.push({ row, ids, prefix });
    }
    for (const [anchor, , ids] of [...interests, ...projects]) {
      attach(document.querySelector("#" + anchor + " :is(.project-body, .r-body)"), ids);
    }
    attach(document.querySelector(".workspace-hero"), workspace[2]);
    const fileName = path => decodeURIComponent(path.split("/").pop());
    const idsForNote = path => notes.find(([file]) => file === fileName(path))?.[2];
    attach(document.querySelector(".article-header"), idsForNote(location.pathname), "../");
    if (location.pathname.endsWith("/blog.html")) {
      for (const item of document.querySelectorAll(".post-list article > .post-item")) {
        attach(item.parentElement, idsForNote(item.pathname));
      }
    }
    if (!rows.length) return;

    function render() {
      const lang = language(document.documentElement.lang);
      const i = languages.indexOf(lang);
      for (const { row, ids, prefix } of rows) {
        const base = prefix + "index.html?lang=" + lang + "#star=";
        row.innerHTML = caption(view[i]) + ids.map(id =>
          '<a class="atlas-topic" href="' + base + id + '">' + topics[id][i] + '</a>'
        ).join("");
      }
    }
    render();
    document.addEventListener("site:language", render);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
