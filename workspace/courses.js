// A step pairs the corresponding Atlas node with a question and a worked check.
export const courses = [
  {
    id:'calculus',
    title:['微积分起步','First steps in calculus','微積分の第一歩'],
    intro:['从数列的极限出发，用导数和积分研究一条直线下的面积。','Start with limits, then use derivatives and integrals to measure the area under a line.','数列の極限から始めて、微分と積分で直線の下の面積を調べます。'],
    steps:[
      ['limit',
        ['n 从几开始，1/n 会一直小于 0.01？','From which positive integer n onward is 1/n strictly below 0.01?','1/n がずっと 0.01 より小さくなるのは、自然数 n がいくつから？'],
        ['从 101 开始。n = 100 时刚好相等，之后分母越大，分数越小。','101. At 100 the two sides are equal. Increasing the denominator makes the fraction smaller.','101 からです。100 では等しく、それ以降は分母が大きいほど値が小さくなります。']],
      ['derivative',
        ['对 f(x) = x²，化简 [f(2+h) − f(2)] / h。h 趋于 0 时得到什么？','For f(x) = x², simplify [f(2+h) − f(2)] / h. What happens as h tends to zero?','f(x) = x² の差商 [f(2+h) − f(2)] / h を整理し、h を 0 に近づけましょう。'],
        ['h ≠ 0 时差商为 4+h，因此 x = 2 处的切线斜率是 4。','For nonzero h the quotient is 4+h, so the tangent at x = 2 has slope 4.','h ≠ 0 のとき差商は 4+h です。よって x = 2 での接線の傾きは 4 です。']],
      ['riemann-integral',
        ['在 [0, 1] 上，把 y = 2x 下方的区域等宽分成两段。取左端点和右端点作矩形，面积和各是多少？','Split [0, 1] in half. For y = 2x, what areas do the left and right endpoint rectangles give?','[0, 1] を二等分し、y = 2x の左端と右端の値を高さにした長方形の面積の和をそれぞれ求めましょう。'],
        ['左端为 (0+1)/2 = 0.5，右端为 (1+2)/2 = 1.5。三角形的实际面积是 1。','Left gives (0+1)/2 = 0.5 and right gives (1+2)/2 = 1.5. The triangle has area 1.','左端は (0+1)/2 = 0.5、右端は (1+2)/2 = 1.5。三角形の実際の面積は 1 です。']],
      ['ftc',
        ['用 x² 的导数验证刚才的面积。','Use the derivative of x² to verify the area.','x² の導関数を使って、先ほどの面積を確認しましょう。'],
        ['(x²)′ = 2x，所以 2x 在 [0, 1] 上的积分是 1² − 0² = 1。','Since (x²)′ = 2x, the integral of 2x from 0 to 1 is 1² − 0² = 1.','(x²)′ = 2x なので、2x の 0 から 1 までの積分は 1² − 0² = 1 です。']]
    ]
  },
  {
    id:'convex',
    title:['从凸包到挂谷','From hulls to Kakeya','凸包から掛谷問題へ'],
    intro:['从一个正方形开始，用投影理解为什么一根针能在每个方向放下。','Start with a square and use projections to test whether a needle fits in every direction.','正方形の射影から、どの向きにも針が入る条件を考えます。'],
    steps:[
      ['convex-hull',
        ['给正方形的四个顶点加上中心点，凸包会变吗？','Does adding the center to the four corners of a square change their convex hull?','正方形の四頂点に中心を加えると凸包は変わりますか？'],
        ['不变。中心是对角线的中点，已在原凸包内。','No. The center is the midpoint of a diagonal, already in the hull.','変わりません。中心は対角線の中点で、すでに凸包に含まれます。']],
      ['support-function',
        ['将正方形 [0, 1]² 投影到横轴上，最右端的坐标是多少？向左的支撑函数值呢？','Project the square [0, 1]² onto the horizontal axis. What is the rightmost coordinate? What is its support value to the left?','正方形 [0, 1]² の横軸への射影で、右端の座標と左向きの支持関数の値は？'],
        ['向右取 x 的最大值 1，向左取 −x 的最大值 0。','To the right, max x = 1. To the left, max (−x) = 0.','右向きには x の最大値 1、左向きには −x の最大値 0 です。']],
      ['width',
        ['把这个正方形向右平移 3 个单位，水平宽度会变吗？','Translate the square three units to the right. Does its horizontal width change?','正方形を右に 3 だけ動かすと横幅は変わりますか？'],
        ['两个方向的支撑函数值变成 4 和 −3，和仍为 1。','The support values become 4 and −3. Their sum is still 1.','支持関数の値は 4 と −3 に変わりますが、和は 1 のままです。']],
      ['convex-kakeya',
        ['在挑战中把正方形和等边三角形的最小宽度都设为 1。哪个面积更小？','Set the square and equilateral triangle to minimum width 1 in the challenge. Which uses less area?','チャレンジで正方形と正三角形の最小幅を 1 にします。どちらの面積が小さいですか？'],
        ['正方形面积为 1。等边三角形高为 1，底边长 2/√3，面积约 0.5774。','The square has area 1. The triangle has height 1 and base 2/√3, so its area is about 0.5774.','正方形の面積は 1。正三角形は高さ 1、底辺 2/√3 なので面積は約 0.5774 です。']]
    ]
  },
  {
    id:'equations',
    title:['热与波','Heat and waves','熱と波'],
    intro:['用同一条初始曲线比较扩散与振动。建议先了解二阶导数和正弦函数。','Compare diffusion and oscillation with the same initial curve. Familiarity with second derivatives and sines helps.','同じ初期波形で拡散と振動を比べます。二階導関数と正弦関数を先に復習しましょう。'],
    steps:[
      ['fourier-series',
        ['模拟器中的正弦波是 sin(3πx)。它在 (0, 1) 内有几个零点？','The simulator’s sine preset is sin(3πx). How many zeros lie inside (0, 1)?','シミュレーターの正弦波 sin(3πx) は (0, 1) 内にいくつ零点がありますか？'],
        ['两个，分别是 1/3 和 2/3。两端也为零，符合固定端点条件。','Two, at 1/3 and 2/3. Both endpoints are also zero, as required by the fixed ends.','1/3 と 2/3 の二つです。両端も 0 なので固定端の条件を満たします。']],
      ['heat-equation',
        ['选择正弦波，增大热扩散率。同一时刻的振幅怎么变？','Select the sine preset and raise the diffusivity. What happens to the amplitude at a fixed positive time?','正弦波を選び、熱拡散率を上げます。同じ正の時刻で振幅はどう変わりますか？'],
        ['振幅变小。连续模型中，该模态的振幅是 exp(−9π²αt)。','It decreases. In the continuous model the amplitude is exp(−9π²αt).','小さくなります。連続モデルでこのモードの振幅は exp(−9π²αt) です。']],
      ['wave-equation',
        ['改用波动方程，初速度为零。正弦波的振幅也会一直衰减吗？','Switch to the wave equation with zero initial velocity. Does the sine profile keep shrinking?','初速度 0 の波動方程式に切り替えます。正弦波は減衰し続けますか？'],
        ['不会。波形乘上 cos(3πct)，周期性地变平、翻转、复原。','No. The profile is multiplied by cos(3πct), periodically flattening, inverting and returning.','いいえ。波形は cos(3πct) 倍になり、平らになって反転し、元に戻る動きを繰り返します。']],
      ['dalembert-wave',
        ['改用中央单峰，波速设为 0.5。两列行波的中心何时第一次到达边界？','Choose a centered peak and speed 0.5. When do the centers of the two traveling waves first reach the boundaries?','中央に山が一つある波形を選び、速さを 0.5 にします。左右の波の中心が初めて両端に達するのはいつですか？'],
        ['距离都是 0.5，所以 t = 1。固定端的反射会使波形翻转。','Each travels 0.5, so t = 1. Reflection at a fixed end inverts the pulse.','どちらも距離は 0.5 なので t = 1 です。固定端での反射で波形は反転します。']]
    ]
  },
  {
    id:'geometry',
    title:['球面上的几何','Geometry on a sphere','球面の幾何'],
    intro:['把地球想象成单位球面，研究局部坐标、方向和最短路线。','Imagine Earth as a unit sphere and explore local coordinates, directions and shortest routes.','地球を単位球面と考えて、局所座標や方向、最短経路を調べます。'],
    steps:[
      ['manifold',
        ['在北极附近，用三维坐标中的 x 和 y 能确定球面上的点吗？','Near the north pole, do the x and y coordinates determine a point on the sphere?','北極付近では x と y から球面上の点が決まりますか？'],
        ['可以。在北半球内部，z = √(1 − x² − y²)。若同时考虑南北半球，通常会有两个解。','Yes. In the open northern hemisphere z = √(1 − x² − y²). Allowing both hemispheres usually gives two solutions.','はい。北半球の内部では z = √(1 − x² − y²) です。南半球も含めると一般に二つの解があります。']],
      ['tangent-space',
        ['球面上经过北极的光滑曲线，在北极的速度向量有什么共同点？','What do the velocity vectors of smooth curves on the sphere have in common at the north pole?','北極を通る球面上の滑らかな曲線の速度ベクトルには、北極でどんな共通点がありますか？'],
        ['对 x²+y²+z² = 1 求导，在 (0,0,1) 得 z′ = 0，速度都平行于 xy 平面。','Differentiate x²+y²+z² = 1. At (0,0,1) we get z′ = 0, so each velocity is parallel to the xy-plane.','x²+y²+z² = 1 を微分すると (0,0,1) で z′ = 0 です。速度はすべて xy 平面に平行です。']],
      ['geodesic',
        ['沿经线从北极走到赤道，路程有多长？','How far is it from the north pole to the equator along a meridian?','経線に沿って北極から赤道まで進む距離は？'],
        ['这是大圆的四分之一，单位球面上长为 π/2。','It is a quarter of a great circle, a distance of π/2 on the unit sphere.','大円の 4 分の 1 なので、単位球面では π/2 です。']],
      ['curvature',
        ['球面半径从 1 变为 2，高斯曲率变为原来的几倍？','If the radius doubles from 1 to 2, what happens to the Gaussian curvature?','球面の半径を 1 から 2 にすると、ガウス曲率は何倍になりますか？'],
        ['两个主曲率的绝对值都减半，乘积从 1 降到 1/4。','Both principal curvatures halve in magnitude. Their product falls from 1 to 1/4.','二つの主曲率の絶対値が半分になり、積は 1 から 1/4 になります。']]
    ]
  },
  {
    id:'probability',
    title:['从抛硬币到统计','From coins to statistics','コイン投げから統計へ'],
    intro:['用独立的公平硬币实验理解平均值和随机波动。','Explore averages and fluctuations with independent tosses of a fair coin.','公平なコインを独立に投げて、平均とばらつきを考えます。'],
    steps:[
      ['random-variable',
        ['抛两次硬币，X 记录正面次数。哪些结果使 X = 1？','Toss twice and let X count heads. Which outcomes give X = 1?','2 回投げて表の回数を X とします。X = 1 となるのはどの場合ですか？'],
        ['正反、反正。四种等可能结果中有两种符合，概率为 1/2。','Heads–tails and tails–heads. Two of four equally likely outcomes give probability 1/2.','表裏と裏表です。同様に確からしい 4 通りのうち 2 通りなので確率は 1/2 です。']],
      ['expectation',
        ['这两次投掷的正面次数，期望是多少？','What is the expected number of heads in those two tosses?','2 回投げたときの表の回数の期待値は？'],
        ['0、1、2 的概率分别是 1/4、1/2、1/4。加权平均为 1。','The probabilities of 0, 1 and 2 are 1/4, 1/2 and 1/4. Their weighted mean is 1.','0、1、2 の確率は順に 1/4、1/2、1/4。加重平均は 1 です。']],
      ['variance',
        ['X 与均值的偏差平方可以取哪些值？方差是多少？','What values can the squared deviation from the mean take? What is the variance?','X の平均からの偏差の二乗が取る値と、分散を求めましょう。'],
        ['偏差平方为 0 或 1，各有一半概率，所以方差为 1/2。','The squared deviation is 0 or 1, each with probability 1/2. The variance is 1/2.','偏差の二乗は 0 か 1 で、確率はそれぞれ 1/2 です。分散は 1/2 です。']],
      ['clt',
        ['把总投掷次数从 100 增到 400，正面比例的标准差会怎样变化？','Increase the number of tosses from 100 to 400. What happens to the standard deviation of the proportion of heads?','投げる回数を 100 回から 400 回に増やすと、表の割合の標準偏差はどうなりますか？'],
        ['正面比例的标准差是 1/(2√n)，所以从 0.05 降到 0.025。','The standard deviation is 1/(2√n), so it falls from 0.05 to 0.025.','標準偏差は 1/(2√n) なので、0.05 から 0.025 に下がります。']]
    ]
  }
]
