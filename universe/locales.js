const strings = {
  title:'Atlas Mathematica|数学宇宙|数学宇宙',
  search:'Search|搜索|検索', filter:'Filters|筛选|絞り込み', settings:'Settings|设置|設定',
  explore:'Explore|探索模式|探索する', exit:'Exit exploration|退出探索|探索を終了',
  skip:'Skip intro|跳过开场|イントロをスキップ', close:'Close|关闭|閉じる',
  reset:'Reset view|恢复全景|全景に戻す', plus:'Zoom in|放大|拡大', minus:'Zoom out|缩小|縮小',
  history:'Timeline|时间轴|年表', play:'Play history|播放历史|歴史を再生',pause:'Pause|暂停|一時停止',
  speed:'Speed|速度|速度', resume:'Resume|继续|再開',year:'Year|年份|年代', bce:'BCE|公元前|紀元前',
  era:'Period|历史时期|時代', era0:'Antiquity|古代|古代',era1:'Middle Ages|中世纪|中世',
  era2:'Scientific Revolution|科学革命|科学革命',era3:'Early modern analysis|近代|近世',era4:'Modern era|现代|近代',era5:'Contemporary|当代|現代',
  type:'Node type|节点类型|種類',discipline:'Discipline|学科|分野',relation:'Relationship|数学关系|関係',
  mathematician:'Mathematician|数学家|数学者',theorem:'Theorem|定理|定理',concept:'Concept|概念|概念',problem:'Problem|问题|問題',
  conjecture:'Conjecture|猜想|予想',book:'Book|著作|著作',research:'My research|个人研究|私の研究',
  status:'Status|状态|状態',solved:'Solved|已解决|解決済み',established:'Proved|已证明|証明済み',partial:'Partial results|部分解决|部分的に解決',open:'Open|未解决|未解決',
  path:'Find a path|查找连接路径|経路を探す',noPath:'No path in this view|当前视图中没有路径|この表示に経路はありません',
  pathNote:'Follows links in either direction. Arrows show the recorded direction.|路径可双向经过关系，箭头表示原始方向。|関係を双方向にたどり、矢印は元の向きを示します。',
  empty:'No matching stars|没有匹配的星体|該当する星がありません', all:'All|全部|すべて', clear:'Clear filters|清除筛选|絞り込み解除',
  query:'Name, term or discipline…|姓名、术语或学科…|人名・用語・分野…',
  from:'Starting star|起点|出発点',to:'Destination|终点|到着点',
  random:'Surprise me|随机探索|ランダムに探す', routes:'Mathematical journeys|数学之旅|数学の旅',
  next:'Next|下一站|次へ', end:'End journey|结束旅程|旅を終える',
  about:'Connections|邻近节点|関連する星', sources:'References|参考资料|参考文献',
  project:'View research|查看研究页面|研究ページへ', focus:'Fly to star|飞向星体|この星へ移動',
  labs:'Interactive mathematics|交互演示|数学実験', sound:'Sound effects|音效|効果音',
  direct:'Start at my homepage next time|下次直接进入个人主页|次回はホームページから開始',
  lite:'Lightweight rendering|轻量模式|軽量モード', help:'Controls|操作指南|操作方法',
  guide:'Drag to orbit. Click a star for details or double-click to fly. Pinch or use Ctrl + wheel to zoom. In Explore, the wheel zooms. Home resets the view. Esc closes a panel or exits Explore. Space enters the homepage.|拖动旋转，点击星体查看详情，双击飞向目标。双指或 Ctrl 加滚轮缩放。探索模式下直接滚轮缩放。Home 恢复全景，Esc 关闭面板或退出探索，空格进入主页。|ドラッグで回転、星をクリックで詳細、ダブルクリックで移動。ピンチまたは Ctrl とホイールで拡大縮小。探索中はホイールのみで操作。Home で全景、Esc で閉じる、スペースでホームページへ。',
  hint:'Drag to orbit · Scroll to zoom · Click a star|拖动旋转 · 滚轮缩放 · 点击星体|ドラッグで回転 · スクロールで拡大縮小 · 星を選択',
  mobileHint:'Drag to orbit · Pinch to zoom|拖动旋转 · 双指缩放|ドラッグで回転 · ピンチで拡大縮小',
  scaleNote:'Dates are approximate. People appear around their period of activity. Entries describe present knowledge.|年代为约数，人物按活跃期出现。条目正文反映当前知识。|年代は概算で、人物は活動期に現れます。本文は現在の知見です。',
  APPROX:'c. |约 |約 ',
  GENERALIZES:'Generalizes|推广|一般化',SPECIAL_CASE_OF:'Special case of|是其特殊情形|特殊な場合',
  PREREQUISITE_OF:'Foundation for|理论基础|基礎',IMPLIES:'Implies|推出|導出',
  APPLIED_TO:'Applied to|应用于|応用',PROVED_BY:'Proved by|证明者|証明者',
  INTRODUCED_BY:'Introduced by|提出者|提唱者', CONTRIBUTED_TO:'Contributed to|贡献于|貢献',
  HISTORICAL_INFLUENCE:'Historical influence|历史影响|歴史的影響',RELATED_TO:'Related to|相关|関連',BELONGS_TO:'Field|学科归属|所属分野'
}
export const tr=(lang,key)=>strings[key]?.split('|')[{en:0,zh:1,ja:2}[lang]]??key
export const types=['mathematician','theorem','concept','conjecture','problem','discipline','book','research']
export const relations=Object.keys(strings).filter(k=>k.includes('_')||k==='GENERALIZES'||k==='IMPLIES')
export const era=y=>[500,1500,1700,1850,1950].filter(n=>y>=n).length
export const yearText=(lang,y)=>y>0?String(y):lang==='en'?-y+' BCE':tr(lang,'bce')+(-y)

