# 20 · Eclipse 光刻收藏卡

打开 [index.html](index.html)，把光从卡片左上扫向右下，观察太阳、山脊和铭文之间的相对位移。点击卡面翻到背面，切换 Copper、Titanium、Verdigris 三种表面，再点 Show front。编号、金属和版次是这件虚构数字作品的设计设定。

触屏拖动卡片可以改变角度，轻点翻面。键盘聚焦卡片后，用方向键调整，Enter 或空格翻面，Esc 回到起始角度。开启系统的减少动态效果选项后，卡片正对读者，翻面和配色仍可直接切换。

## 怎样让卡片倾斜和金属反光跟随同一个指针？

- [3D Card Effect](https://ui.aceternity.com/components/3d-card-effect) 的公开示例把透视容器、卡体和浮起的元素分开。页面提供的 React 代码以容器中心为参考，鼠标偏移控制两个旋转轴。子项有各自的深度和旋转参数。这里把这种层级用于一件可以正反查看的物品。
- [Card Spotlight](https://ui.aceternity.com/components/card-spotlight) 的公开实现从鼠标位置减去当前区域左上角，用局部坐标定位径向渐变遮罩。这里让同一输入控制金属高光和卡片外的环境光。背景光范围更大，亮度更低，避免盖住铭文。
- 另读了 Motion 的 [useTransform](https://github.com/motiondivision/motion/blob/main/packages/framer-motion/src/value/use-transform.ts) 和 [useSpring](https://github.com/motiondivision/motion/blob/main/packages/framer-motion/src/value/use-spring.ts)。前者展示一个输入如何映射成多项输出，后者将信号交给弹簧跟随。这两个链接是 Motion 库源码。本站小样使用原生浏览器接口与无回弹的指数跟随。
- 官方提供 [Aceternity 许可说明](https://ui.aceternity.com/licence) 和 [使用条款](https://ui.aceternity.com/terms)。若要引入它的组件，请先核对对应条款。本目录只保留原创代码与程序生成图案，没有打包第三方组件、示例图片或付费模板。

## 把视觉层次落实到代码

1. [style.css](style.css) 中的 `#stage` 固定不动，透视距离为 1150 像素。`.lens` 接收观察角度，`.rotor` 单独处理 780 毫秒的翻面。两种动作可以同时进行，反复点击能从中间姿态折返。正反面距中心各 1.3 像素，文字放在 5 像素处。裁切只发生在各自表面，否则外层的三维空间会被压平。
2. [app.js](app.js) 的 `atmosphere()` 绘制星点、日冕和刻度。`relief()` 把四层山脊轮廓逐步压向基线，形成蚀刻线。`reverse()` 旋转带周期起伏的曲线，叠成背面花纹。固定随机种子使切换材质时构图稳定。三块画布在加载和切换表面时绘制，指针移动时只调整现有层。
3. `follow()` 从固定输入平面读取位置，`aim()` 把两个坐标限制在负一到一。天空与山脊分别反向、正向移动约画面宽度的 1.5% 和 1.7%。两侧预留 3% 出血以免露边。`tick()` 用 `1 − exp(−时间差 / 92毫秒)` 计算每帧跟随比例，接近目标后停止请求动画帧。
4. 按住后移动超过 7 像素就归为拖动，松手不会误翻。离开、失焦和指针取消时，跟随目标回到静止姿态。切换系统动效偏好会立即中断尚未完成的跟随。若触屏用户要滚动整页，可从卡片外开始滑动。

## 迁移与复用提示词

适合展示金属铭牌、唱片封套、限量版包装和徽章。先固定标题、选项与关键信息，再给主体添加一处高光与两三层深度。触摸区域过大时，建议用单独的检视模式，避免阻断长页滚动。

请读取 20 Eclipse 的 README.md、style.css 和 app.js。为当前产品制作可键盘操作的双面物品展示。以固定区域取坐标，让观察角度、反光和前景细节共享输入，分开管理翻面和倾斜，处理拖动误触、快速反向、焦点离开与减少动态效果。采用本项目的视觉资产与品牌。
