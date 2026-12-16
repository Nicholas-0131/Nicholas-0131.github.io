// Dictionary entries that do not have their own nodes in the Atlas.
export const basics = [
  {
    id: 'calculus',
    name: { zh: '微积分', en: 'Calculus', ja: '微分積分学' },
    description: {
      zh: '微分研究瞬时变化率，积分研究累积量。微积分基本定理把两者联系起来。',
      en: 'Differentiation studies instantaneous rates of change and integration studies accumulation. The fundamental theorem of calculus connects the two.',
      ja: '微分は瞬間の変化率を、積分は量の累積を扱う。両者を結ぶのが微分積分学の基本定理である。'
    },
    aliases: ['微积分学', '微積分', '微分積分', 'differential and integral calculus'],
    fields: ['analysis']
  },
  {
    id: 'function',
    name: { zh: '函数', en: 'Function', ja: '関数' },
    description: {
      zh: '函数给定义域中的每个输入指定唯一的输出。不同输入可以有相同的输出。',
      en: 'A function assigns exactly one output to each input in its domain. Different inputs can have the same output.',
      ja: '定義域の各要素に出力を一つずつ対応させる規則。異なる入力が同じ出力をもつこともある。'
    },
    aliases: ['映射', 'map', 'mapping', '写像'],
    fields: ['analysis', 'logic'],
    formula: 'f\\colon X\\to Y,\\qquad x\\mapsto f(x)'
  },
  {
    id: 'function-limit',
    name: { zh: '函数极限', en: 'Limit of a Function', ja: '関数の極限' },
    description: {
      zh: '当 x 从定义域内趋近 a 且不等于 a 时，若 f(x) 趋近同一个值 L，就称 L 为该极限。f 在 a 处可以没有定义。',
      en: 'If f(x) approaches the same value L as x approaches a through other points of the domain, L is the limit. The function need not be defined at a.',
      ja: '定義域内で x が a と異なる値をとりながら a に近づくとき、f(x) が一定の値 L に近づけば、L を極限という。a での関数値はなくてもよい。'
    },
    aliases: ['函数的极限', 'function limit'],
    fields: ['analysis'],
    formula: '\\lim_{x\\to a}f(x)=L'
  },
  {
    id: 'partial-derivative',
    name: { zh: '偏导数', en: 'Partial Derivative', ja: '偏導関数' },
    description: {
      zh: '对多元函数的一个变量求导时，保持其他变量不变，得到的就是偏导数。',
      en: 'A partial derivative measures how a function of several variables changes with one variable while all the others stay fixed.',
      ja: '多変数関数で、他の変数を固定して一つの変数だけについて微分したもの。'
    },
    aliases: ['偏导', '偏微分', '偏微分係数', 'partial differentiation'],
    fields: ['analysis', 'pde'],
    formula: '\\frac{\\partial f}{\\partial x}(x,y)=\\lim_{h\\to 0}\\frac{f(x+h,y)-f(x,y)}{h}'
  },
  {
    id: 'chain-rule',
    name: { zh: '链式法则', en: 'Chain Rule', ja: '合成関数の微分法' },
    description: {
      zh: '对一元复合函数求导，把外层函数在内层函数值处的导数乘以内层函数的导数，前提是这两个导数都存在。',
      en: 'For a composition of functions of one variable, multiply the derivative of the outer function at the inner value by the inner derivative, provided both exist.',
      ja: '一変数の合成関数では、内側の関数値での外側の微分係数に、内側の微分係数を掛ける。両方の微分係数が存在することを仮定する。'
    },
    aliases: ['复合函数求导法则', '链式求导', '連鎖律', 'チェーンルール'],
    fields: ['analysis'],
    formula: "(f\\circ g)'(x)=f'(g(x))\\,g'(x)"
  },
  {
    id: 'antiderivative',
    name: { zh: '原函数', en: 'Antiderivative', ja: '原始関数' },
    description: {
      zh: '若 F 在某区间上的导数为 f，F 就是 f 的一个原函数。该区间上的所有原函数只相差一个常数。',
      en: 'If the derivative of F equals f on an interval, F is an antiderivative of f there. Any two antiderivatives on that interval differ by a constant.',
      ja: 'ある区間で F の導関数が f なら、F を f の原始関数という。同じ区間で二つの原始関数の差は定数になる。'
    },
    aliases: ['不定积分', 'indefinite integral', 'primitive function', '不定積分'],
    fields: ['analysis'],
    formula: "F'(x)=f(x)\\quad\\Longrightarrow\\quad\\int f(x)\\,dx=F(x)+C"
  },
  {
    id: 'definite-integral',
    name: { zh: '定积分', en: 'Definite Integral', ja: '定積分' },
    description: {
      zh: '定积分给出函数在指定区间上的累积量。从左向右积分时，横轴上方的面积计正，下方的面积计负。',
      en: 'A definite integral measures accumulation over an interval. Integrating from left to right counts area above the horizontal axis positively and area below it negatively.',
      ja: '指定した区間での累積量を表す。左から右に積分すると、横軸より上の面積は正、下の面積は負として数える。'
    },
    aliases: ['区间积分'],
    fields: ['analysis'],
    formula: '\\int_0^1 x^2\\,dx=\\frac{1}{3}'
  },
  {
    id: 'gradient',
    name: { zh: '梯度', en: 'Gradient', ja: '勾配' },
    description: {
      zh: '在欧氏空间的直角坐标中，梯度由标量函数的各个一阶偏导数组成。函数可微且梯度非零时，梯度指向函数增长最快的方向。',
      en: 'In Cartesian coordinates, the gradient collects the first partial derivatives of a scalar function. Where the function is differentiable and the gradient is nonzero, it points in the direction of steepest increase.',
      ja: '直交座標でスカラー関数の一階偏導関数を並べたベクトル。関数が微分可能で勾配が零でない点では、関数の値が最も急に増える向きを指す。'
    },
    aliases: ['梯度向量', 'grad', 'gradient vector', '勾配ベクトル', '∇'],
    fields: ['analysis', 'pde', 'geometry'],
    formula: '\\nabla f=\\left(\\frac{\\partial f}{\\partial x_1},\\ldots,\\frac{\\partial f}{\\partial x_n}\\right)'
  },
  {
    id: 'laplacian',
    name: { zh: '拉普拉斯算子', en: 'Laplacian', ja: 'ラプラシアン' },
    description: {
      zh: '在欧氏空间的直角坐标中，拉普拉斯算子把函数对每个坐标的二阶纯偏导数相加。',
      en: 'In Cartesian coordinates, the Laplacian adds the second derivatives of a function with respect to each coordinate separately.',
      ja: '直交座標では、関数を各座標についてそれぞれ二回偏微分し、その結果を足し合わせる作用素。'
    },
    aliases: ['拉普拉斯算符', 'Laplace operator', 'ラプラス作用素', '∇²', 'Δ'],
    fields: ['analysis', 'pde'],
    formula: '\\Delta u=\\sum_{i=1}^n\\frac{\\partial^2 u}{\\partial x_i^2}'
  },
  {
    id: 'ordinary-differential-equation',
    name: { zh: '常微分方程', en: 'Ordinary Differential Equation', ja: '常微分方程式' },
    description: {
      zh: '未知函数只有一个自变量，方程中出现了它的导数。例如，某个量的变化率可以与它的当前值成正比。',
      en: 'An equation involving derivatives of an unknown function of one variable. For example, the rate of change of a quantity can be proportional to its current value.',
      ja: '一変数の未知関数の導関数を含む方程式。例えば、ある量の変化率がその時点の値に比例する場合に現れる。'
    },
    aliases: ['ODE', 'ODEs', 'ordinary differential equations'],
    fields: ['pde', 'analysis', 'dynamics'],
    formula: '\\frac{dy}{dt}=ky'
  },
  {
    id: 'partial-differential-equation',
    name: { zh: '偏微分方程', en: 'Partial Differential Equation', ja: '偏微分方程式' },
    description: {
      zh: '未知函数有多个自变量，方程中出现了它的偏导数。例如，一维热方程把温度随时间的变化率与温度对位置的二阶偏导数联系起来。',
      en: 'An equation involving partial derivatives of an unknown function of several variables. The one-dimensional heat equation relates the rate of change of temperature in time to its second derivative in space.',
      ja: '多変数の未知関数の偏導関数を含む方程式。例えば一次元の熱方程式は、温度の時間変化率と空間に関する二階偏導関数を結びつける。'
    },
    aliases: ['PDE', 'PDEs', 'partial differential equations'],
    fields: ['pde', 'analysis', 'physics'],
    formula: '\\frac{\\partial u}{\\partial t}=\\kappa\\frac{\\partial^2u}{\\partial x^2},\\qquad \\kappa>0'
  },
  {
    id: 'initial-condition',
    name: { zh: '初始条件', en: 'Initial Condition', ja: '初期条件' },
    description: {
      zh: '在初始时刻对未知函数或其导数施加的条件。例如，给出一根杆在开始时各点的温度。',
      en: 'A condition on a function or its derivatives at the starting time. One example is the initial temperature at each point of a rod.',
      ja: '初めの時刻に未知関数やその導関数に課す条件。例えば、棒の各点での初めの温度を指定する。'
    },
    aliases: ['初值条件', '初始值', 'initial data', 'initial conditions', '初期値'],
    fields: ['pde', 'dynamics'],
    formula: 'u(x,0)=f(x)'
  },
  {
    id: 'boundary-condition',
    name: { zh: '边界条件', en: 'Boundary Condition', ja: '境界条件' },
    description: {
      zh: '在区域边界上对未知函数或其导数施加的条件。例如，让杆的两端始终保持零度。',
      en: 'A condition on a function or its derivatives at the boundary of a domain. For instance, both ends of a rod may be held at zero degrees.',
      ja: '領域の境界で未知関数やその導関数に課す条件。例えば、棒の両端の温度を常に零度に保つ。'
    },
    aliases: ['边值条件', 'boundary conditions', 'boundary data'],
    fields: ['pde', 'physics'],
    formula: 'u(0,t)=u(L,t)=0'
  },
  {
    id: 'linear-algebra',
    name: { zh: '线性代数', en: 'Linear Algebra', ja: '線形代数学' },
    description: {
      zh: '研究向量空间和线性映射的学科。矩阵可以用来表示线性映射，也可以用来求解线性方程组。',
      en: 'The study of vector spaces and linear maps. Matrices can represent linear maps and help solve systems of linear equations.',
      ja: 'ベクトル空間と線形写像を研究する分野。行列を使って線形写像を表したり、連立一次方程式を解いたりする。'
    },
    aliases: ['线代', '線形代数'],
    fields: ['algebra', 'computation'],
    formula: 'A\\mathbf{x}=\\mathbf{b}'
  },
  {
    id: 'vector',
    name: { zh: '向量', en: 'Vector', ja: 'ベクトル' },
    description: {
      zh: '向量是向量空间的元素，可以相加，也可以乘以标量。平面上的位移就是一个例子。',
      en: 'A vector is an element of a vector space. Vectors can be added and multiplied by scalars. Displacement in the plane is one example.',
      ja: 'ベクトル空間の要素。足し算とスカラー倍ができる。平面上の変位がその一例である。'
    },
    aliases: ['矢量', 'vectors'],
    fields: ['algebra', 'geometry'],
    formula: '\\mathbf{v}=(v_1,v_2)\\in\\mathbb{R}^2'
  },
  {
    id: 'dot-product',
    name: { zh: '点积', en: 'Dot Product', ja: 'ベクトルの内積' },
    description: {
      zh: '把两个实向量的对应分量相乘再求和。两个非零向量的点积为零，当且仅当它们互相垂直。',
      en: 'Multiply corresponding components of two real vectors and add the products. Two nonzero vectors have zero dot product exactly when they are perpendicular.',
      ja: '二つの実ベクトルの対応する成分を掛けて足し合わせた値。零ベクトルでない二つのベクトルの内積が零になるのは、両者が直交するときに限る。'
    },
    aliases: ['数量积', '标量积', '欧氏内积', 'scalar product', 'Euclidean inner product', '内積', 'ドット積'],
    fields: ['algebra', 'geometry'],
    formula: '\\mathbf{u}\\cdot\\mathbf{v}=\\sum_{i=1}^n u_i v_i'
  },
  {
    id: 'determinant',
    name: { zh: '行列式', en: 'Determinant', ja: '行列式' },
    description: {
      zh: '由方阵计算得到的标量。实方阵的行列式绝对值给出对应线性变换的体积缩放倍数，行列式为零时矩阵不可逆。',
      en: 'A scalar computed from a square matrix. For a real matrix, its absolute value gives the volume scale factor of the linear map. A zero determinant means the matrix has no inverse.',
      ja: '正方行列から定まるスカラー。実正方行列では、行列式の絶対値は線形変換による体積の倍率を表す。行列式が零なら逆行列は存在しない。'
    },
    aliases: ['det', 'determinants'],
    fields: ['algebra', 'geometry'],
    formula: '\\begin{vmatrix}a&b\\\\c&d\\end{vmatrix}=ad-bc'
  },
  {
    id: 'eigenvector',
    name: { zh: '特征向量', en: 'Eigenvector', ja: '固有ベクトル' },
    description: {
      zh: '若一个非零向量经线性变换后变成自身的标量倍，它就是该变换的特征向量，这个倍数就是对应的特征值。',
      en: 'A nonzero vector is an eigenvector of a linear map if the map sends it to a scalar multiple of itself. The scalar is the corresponding eigenvalue.',
      ja: '線形変換で自分自身のスカラー倍に移る零でないベクトル。その倍率を対応する固有値という。'
    },
    aliases: ['本征向量', 'eigenvectors'],
    fields: ['algebra', 'computation'],
    formula: 'A\\mathbf{v}=\\lambda\\mathbf{v},\\qquad \\mathbf{v}\\ne\\mathbf{0}'
  },
  {
    id: 'circle',
    name: { zh: '圆', en: 'Circle', ja: '円' },
    description: {
      zh: '平面上与固定点距离等于给定正数的所有点组成圆。固定点叫圆心，这个距离叫半径。',
      en: 'A circle consists of all points in a plane at a fixed positive distance from a given point. That point is the center and the distance is the radius.',
      ja: '平面上で、定点からの距離が一定の正の値となる点の集まり。定点を中心、その距離を半径という。'
    },
    aliases: ['圆周', '圓', '円周', 'equation of a circle'],
    fields: ['geometry'],
    formula: '(x-a)^2+(y-b)^2=r^2,\\qquad r>0'
  },
  {
    id: 'convex-set',
    name: { zh: '凸集', en: 'Convex Set', ja: '凸集合' },
    description: {
      zh: '如果集合中任意两点之间的整条线段都在集合内，就称这个集合为凸集。实心圆盘是凸集，单独的圆周则不满足条件。',
      en: 'A set is convex if it contains the entire segment joining any two of its points. A filled disk is convex, whereas its boundary alone fails this test.',
      ja: '集合の任意の二点を結ぶ線分全体がその集合に含まれるとき、凸集合という。円板は凸集合だが、円周だけではこの条件を満たさない。'
    },
    aliases: ['凸集合', 'convex sets'],
    fields: ['convex-geometry', 'geometry'],
    formula: 'x,y\\in C,\\quad 0\\le t\\le 1\\quad\\Longrightarrow\\quad(1-t)x+ty\\in C'
  },
  {
    id: 'tangent-line',
    name: { zh: '切线', en: 'Tangent Line', ja: '接線' },
    description: {
      zh: '在可微函数的图像上，切线经过给定点，斜率等于函数在该点的导数。',
      en: 'For the graph of a differentiable function, the tangent line passes through the chosen point and has slope equal to the derivative there.',
      ja: '微分可能な関数のグラフ上で、指定した点を通り、その点での微分係数を傾きとする直線。'
    },
    aliases: ['切线方程', 'tangent to a curve'],
    fields: ['geometry', 'analysis'],
    formula: "y=f(a)+f'(a)(x-a)"
  },
  {
    id: 'trigonometric-function',
    name: { zh: '三角函数', en: 'Trigonometric Function', ja: '三角関数' },
    description: {
      zh: '三角函数把角与数值联系起来。在单位圆上，角 θ 对应点的横坐标是余弦，纵坐标是正弦。',
      en: 'Trigonometric functions assign values to angles. On the unit circle, the point at angle θ has horizontal coordinate cosine and vertical coordinate sine.',
      ja: '角度に数値を対応させる関数。単位円上で角 θ に対応する点の横座標が余弦、縦座標が正弦である。'
    },
    aliases: ['正弦', '余弦', '正切', 'sin', 'cos', 'tan', 'sine', 'cosine', 'tangent', 'trigonometric functions', '正接'],
    fields: ['analysis', 'geometry'],
    formula: '\\sin^2\\theta+\\cos^2\\theta=1,\\qquad \\tan\\theta=\\frac{\\sin\\theta}{\\cos\\theta}\\quad(\\cos\\theta\\ne0)'
  },
  {
    id: 'exponential-function',
    name: { zh: '指数函数', en: 'Exponential Function', ja: '指数関数' },
    description: {
      zh: '把变量放在指数上，底数固定为不等于 1 的正数。以自然常数 e 为底的指数函数的导数等于它自身。',
      en: 'An exponential function has a variable exponent and a fixed positive base other than 1. With base e, the function equals its own derivative.',
      ja: '1 とは異なる正の数を底とし、指数を変数とする関数。底が e のとき、導関数は元の関数に等しい。'
    },
    aliases: ['exp', '自然指数函数', 'natural exponential function'],
    fields: ['analysis'],
    formula: 'f(x)=a^x,\\quad a>0,\\ a\\ne1,\\qquad \\frac{d}{dx}e^x=e^x'
  },
  {
    id: 'logarithm',
    name: { zh: '对数', en: 'Logarithm', ja: '対数' },
    description: {
      zh: '若底数 a 的 y 次方等于 x，就称 y 为 x 以 a 为底的对数。实对数要求 x 和 a 都为正，且 a 不等于 1。',
      en: 'The logarithm of x to base a is the exponent y that gives x when a is raised to that power. For real logarithms, x and a must be positive and a must differ from 1.',
      ja: 'a を y 乗して x になるとき、y を a を底とする x の対数という。実数の範囲では x と a はともに正で、a は 1 と異なる。'
    },
    aliases: ['对数函数', '自然对数', 'log', 'ln', 'logarithmic function', 'natural logarithm', '対数関数', '自然対数'],
    fields: ['analysis'],
    formula: '\\log_a x=y\\iff a^y=x,\\qquad \\ln x=\\log_e x'
  },
  {
    id: 'complex-number',
    name: { zh: '复数', en: 'Complex Number', ja: '複素数' },
    description: {
      zh: '复数可写成 a + bi，其中 a 和 b 都是实数，分别称为实部和虚部。虚数单位 i 的平方等于 −1。',
      en: 'A complex number has the form a + bi, where the real numbers a and b are its real and imaginary parts. The imaginary unit i squares to −1.',
      ja: '実数 a と b を使って a + bi と書ける数。a を実部、b を虚部と呼ぶ。虚数単位 i の二乗は −1 に等しい。'
    },
    aliases: ['复数域', 'complex numbers', '複素数体', 'ℂ'],
    fields: ['algebra', 'analysis'],
    formula: 'z=a+bi,\\qquad a,b\\in\\mathbb{R},\\quad i^2=-1'
  }
]
